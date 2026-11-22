import rateLimit from "express-rate-limit";

export const checkUsernameLimiter = rateLimit({
    windowMs: 60 * 1000, // 1 minute window
    max: 30, // Limit each IP to 30 requests per minute
    standardHeaders: "draft-7", // Sends standard `RateLimit-*` headers
    legacyHeaders: false, // Disables deprecated `X-RateLimit-*` headers
    handler: (_req, res) => {
        return res.status(429).json({
            success: false,
            message: "Too many username checks. Please try again in a minute.",
            code: "RATE_LIMIT_EXCEEDED",
        });
    },
});