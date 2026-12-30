
import { Redis } from "@upstash/redis";
import { Ratelimit } from "@upstash/ratelimit";

const redis = Redis.fromEnv();

const piAuthLimiter = new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(10, "10 m"),
    prefix: "cpay:pi-auth",
    analytics: true
});

export async function checkPiAuthRateLimit(req) {
    const forwardedFor = req.headers["x-forwarded-for"];
    const realIp = req.headers["x-real-ip"];

    const ip =
        (typeof forwardedFor === "string"
            ? forwardedFor.split(",")[0].trim()
            : null) ||
        (typeof realIp === "string"
            ? realIp.trim()
            : null);

    if (!ip) {
        throw new Error("Client IP address is unavailable.");
    }

    return await piAuthLimiter.limit(ip);
}
