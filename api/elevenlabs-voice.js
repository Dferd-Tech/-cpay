
export default async function handler(req, res) {
    if (req.method !== "POST") {
        return res.status(405).json({
            success: false,
            error: "Method not allowed"
        });
    }

    const apiKey = process.env.ELEVENLABS_API_KEY;

    if (!apiKey) {
        return res.status(503).json({
            success: false,
            pending: true,
            error: "ElevenLabs API credentials are not configured."
        });
    }

    return res.status(501).json({
        success: false,
        pending: true,
        error: "Voice generation endpoint is awaiting voice configuration."
    });
}
