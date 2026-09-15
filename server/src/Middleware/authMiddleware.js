const jwt = require("jsonwebtoken");

// Check whether the request has a valid JWT token
const authenticateToken = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                message: "Authentication required"
            });
        }

        // Get the token after "Bearer"
        const token = authHeader.split(" ")[1];

        // Verify that the token is valid
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Store the user ID so protected APIs can use it
        req.userId = decoded.userId;

        next();
    } catch (error) {
        return res.status(401).json({
            message: "Invalid or expired token"
        });
    }
};

module.exports = authenticateToken;