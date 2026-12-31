
import { getAuthenticatedUser } from "../lib/requireAuth.js";
import { checkFirecrawlRateLimit } from "../lib/firecrawlRateLimit.js";

export default async function handler(req, res) {
    res.setHeader("Cache-Control", "no-store");

    if (req.method !== "POST") {
        return res.status(405).json({
            success: false,
            error: "Method not allowed."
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

        // 2. Validate the research query.
        const { query } = req.body || {};

        if (
            typeof query !== "string" ||
            !query.trim() ||
            query.trim().length > 500
        ) {
            return res.status(400).json({
                success: false,
                error: "Enter a valid research query (maximum 500 characters)."
            });
        }

        // 3. Confirm Firecrawl configuration.
        const apiKey = process.env.FIRECRAWL_API_KEY;

if (!apiKey) {
    console.error("Firecrawl configuration error: API key is missing from runtime.");

    return res.status(503).json({               success: false,
                error: "Research service is temporarily unavailable."
            });
        }

        // 4. Enforce per-user and per-IP rate limits.
        let rateLimit;

        try {
            rateLimit = await checkFirecrawlRateLimit(req, user.id);
        } catch (error) {
            console.error(
    "Firecrawl rate limiter unavailable:",
    error?.name,
    error?.message
);

            return res.status(503).json({
                success: false,
                error: "Research service is temporarily unavailable."
            });
        }

        if (!rateLimit.success) {
            const retryAfter = Math.max(
                1,
                Math.ceil((rateLimit.reset - Date.now()) / 1000)
            );

            res.setHeader("Retry-After", String(retryAfter));

            return res.status(429).json({
                success: false,
                error: "Research limit reached. Please try again later."
            });
        }

        // 5. Send the authenticated request to Firecrawl.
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
                }),
                signal: AbortSignal.timeout(15000)
            }
        );

        // 6. Safely parse the upstream response.
        let result;

        try {
            result = await response.json();
        } catch {
            return res.status(502).json({
                success: false,
                error: "The research provider returned an invalid response."
            });
        }

        if (!response.ok || !result?.success) {
            console.error("Firecrawl provider request failed:", response.status);

            return res.status(502).json({
                success: false,
                error: "Firecrawl research failed. Please try again."
            });
        }

        // 7. Return validated research results.
        return res.status(200).json({
            success: true,
            query: query.trim(),
            results: Array.isArray(result.data?.web)
                ? result.data.web
                : []
        });

    } catch (error) {
        console.error("Firecrawl endpoint error:", error?.name);

        if (
            error?.name === "TimeoutError" ||
            error?.name === "AbortError"
        ) {
            return res.status(504).json({
                success: false,
                error: "The research request timed out. Please try again."
            });
        }

        return res.status(500).json({
            success: false,
            error: "Unable to complete web research."
        });
    }
}
