
import { Redis } from "@upstash/redis";
import { Ratelimit } from "@upstash/ratelimit";

const redis = Redis.fromEnv();

const userLimiter = new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(10, "10 m"),
    prefix: "cpay:firecrawl:user",
    analytics: true
});

const ipLimiter = new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(30, "10 m"),
    prefix: "cpay:firecrawl:ip",
    analytics: true
});

export async function checkFirecrawlRateLimit(req, userId) {
    if (!userId) {
        throw new Error("Authenticated user ID is required.");
    }

    const forwardedFor = req.headers?.["x-forwarded-for"];
    const realIp = req.headers?.["x-real-ip"];

    const clientIp =
        (typeof forwardedFor === "string"
            ? forwardedFor.split(",")[0].trim()
            : null) ||
        (typeof realIp === "string"
            ? realIp.trim()
            : null);

    // Only use a development fallback outside production.
    const ip =
        clientIp ||
        (
            process.env.NODE_ENV !== "production"
                ? req.socket?.remoteAddress ||
                  req.connection?.remoteAddress ||
                  "local-development"
                : null
        );

    if (!ip) {
        throw new Error("Client IP address is unavailable.");
    }

    const [userResult, ipResult] = await Promise.all([
        userLimiter.limit(userId),
        ipLimiter.limit(ip)
    ]);

    return {
        success: userResult.success && ipResult.success,
        remaining: Math.min(
            userResult.remaining,
            ipResult.remaining
        ),
        reset: Math.max(
            userResult.reset,
            ipResult.reset
        )
    };
}
