const rateLimit = require("express-rate-limit");

// Limit repeated requests to authentication APIs
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 20,
    message: {
        message: "Too many authentication attempts. Please try again later."
    }
});

module.exports = authLimiter;