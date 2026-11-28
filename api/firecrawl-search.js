
export default async function handler(req, res) {
    if (req.method !== "POST") {
        return res.status(405).json({
            success: false,
            error: "Method not allowed"
        });
    }

    try {
        const apiKey = process.env.FIRECRAWL_API_KEY;

        if (!apiKey) {
            return res.status(500).json({
                success: false,
                error: "Firecrawl API key is not configured"
            });
        }

        const { query } = req.body || {};

        if (
            typeof query !== "string" ||
            !query.trim() ||
            query.length > 500
        ) {
            return res.status(400).json({
                success: false,
                error: "Enter a valid research query (maximum 500 characters)"
            });
        }

        const response = await fetch(
            "https://api.firecrawl.dev/v2/search",
            {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${apiKey}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    query: query.trim(),
                    limit: 5
                })
            }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
            return res.status(response.status || 502).json({
                success: false,
                error: result.error || "Firecrawl research failed"
            });
        }

        return res.status(200).json({
            success: true,
            query: query.trim(),
            results: result.data?.web || []
        });

    } catch (error) {
        console.error("Firecrawl error:", error);

        return res.status(500).json({
            success: false,
            error: "Unable to complete web research"
        });
    }
}
