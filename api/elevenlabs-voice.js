
export default async function handler(req, res) {
    if (req.method !== "POST") {
        return res.status(405).json({
            success: false,
            error: "Method not allowed"
        });
    }

    try {
        const apiKey = process.env.ELEVENLABS_API_KEY;

        if (!apiKey) {
            return res.status(503).json({
                success: false,
                error: "ElevenLabs API key is not configured"
            });
        }

        const { text } = req.body || {};

        if (
            typeof text !== "string" ||
            !text.trim() ||
            text.length > 1000
        ) {
            return res.status(400).json({
                success: false,
                error: "Enter text between 1 and 1000 characters"
            });
        }

        const voiceId =
            process.env.ELEVENLABS_VOICE_ID ||
            "JBFqnCBsd6RMkjVDRZzb";

        const response = await fetch(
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
                })
            }
        );

        if (!response.ok) {
            const errorDetails = await response.text();

            console.error(
                "ElevenLabs API error:",
                response.status,
                errorDetails
            );

            return res.status(response.status).json({
                success: false,
                error: "ElevenLabs could not generate audio. Check your API key, permissions, voice ID and available credits."
            });
        }

        const audioBuffer = Buffer.from(
            await response.arrayBuffer()
        );

        res.setHeader("Content-Type", "audio/mpeg");
        res.setHeader("Content-Length", audioBuffer.length);
        res.setHeader("Cache-Control", "no-store");

        return res.status(200).send(audioBuffer);

    } catch (error) {
        console.error("ElevenLabs voice error:", error);

        return res.status(500).json({
            success: false,
            error: "Unable to generate voice audio"
        });
    }
}
