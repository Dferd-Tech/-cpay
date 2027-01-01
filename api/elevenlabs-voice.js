
import { getAuthenticatedUser } from "../lib/requireAuth.js";
import { checkElevenLabsRateLimit } from "../lib/elevenLabsRateLimit.js";

export default async function handler(req, res) {
    res.setHeader("Cache-Control", "no-store");

    if (req.method !== "POST") {
        res.setHeader("Allow", "POST");

        return res.status(405).json({
            success: false,
            error: "Method not allowed"
        });
    }

    try {
        // 1. Verify the user's Supabase session.
        const user = await getAuthenticatedUser(req);

        if (!user) {
            return res.status(401).json({
                success: false,
                error: "Authentication required. Please sign in."
            });
        }

        // 2. Validate input.
        const { text } = req.body || {};

        if (
            typeof text !== "string" ||
            !text.trim() ||
            text.trim().length > 1000
        ) {
            return res.status(400).json({
                success: false,
                error: "Enter text between 1 and 1000 characters."
            });
        }

        // 3. Check API configuration.
        const apiKey = process.env.ELEVENLABS_API_KEY;

        if (!apiKey) {
            console.error("ElevenLabs configuration error: API key missing.");

            return res.status(503).json({
                success: false,
                error: "Voice service is not configured."
            });
        }

        const voiceId = process.env.ELEVENLABS_VOICE_ID;

        if (
            !voiceId ||
            !/^[a-zA-Z0-9_-]+$/.test(voiceId)
        ) {
            console.error("ElevenLabs configuration error: Invalid voice ID.");

            return res.status(503).json({
                success: false,
                error: "Voice service is not configured."
            });
        }

        // 4. Apply independent user and IP rate limits.
        let rateLimit;

        try {
            rateLimit = await checkElevenLabsRateLimit(
                req,
                user.id
            );
        } catch (error) {
            console.error(
                "ElevenLabs rate limiter unavailable:",
                error?.message
            );

            return res.status(503).json({
                success: false,
                error: "Voice service is temporarily unavailable."
            });
        }

        if (!rateLimit.success) {
            res.setHeader("RateLimit-Limit", "5");
            res.setHeader("RateLimit-Remaining", "0");

            return res.status(429).json({
                success: false,
                error: "Voice generation limit reached. Please try again later."
            });
        }

        // 5. Request audio with a 20-second timeout.
        const controller = new AbortController();

        const timeout = setTimeout(() => {
            controller.abort();
        }, 20000);

        let response;

        try {
            response = await fetch(
                `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}?output_format=mp3_44100_128`,
                {
                    method: "POST",
                    headers: {
                        "xi-api-key": apiKey,
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        text: text.trim(),
                        model_id: "eleven_multilingual_v2"
                    }),
                    signal: controller.signal
                }
            );
        } finally {
            clearTimeout(timeout);
        }

                if (!response.ok) {
            const providerBody = await response.text();

            let providerDetail = providerBody;

            try {
                const parsed = JSON.parse(providerBody);

                providerDetail =
                    parsed?.detail?.message ||
                    parsed?.detail?.status ||
                    parsed?.message ||
                    providerBody;
            } catch {
                // Keep the original response text.
            }

            console.error(
                "ElevenLabs provider error:",
                response.status,
                String(providerDetail).slice(0, 1000)
            );

            return res.status(502).json({
                success: false,
                error: "ElevenLabs could not generate audio. Please try again."
            });
        }

        // 6. Return generated audio.
        const audioBuffer = Buffer.from(
            await response.arrayBuffer()
        );

        if (!audioBuffer.length) {
            return res.status(502).json({
                success: false,
                error: "No audio was generated."
            });
        }

        res.setHeader("Content-Type", "audio/mpeg");
        res.setHeader("Content-Length", audioBuffer.length);

        return res.status(200).send(audioBuffer);

    } catch (error) {
        if (error?.name === "AbortError") {
            return res.status(504).json({
                success: false,
                error: "Voice generation timed out. Please try again."
            });
        }

        console.error(
            "ElevenLabs voice error:",
            error?.message
        );

        return res.status(500).json({
            success: false,
            error: "Unable to generate voice audio."
        });
    }
}
