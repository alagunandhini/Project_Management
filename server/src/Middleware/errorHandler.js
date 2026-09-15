// Handle unexpected errors in one place
const errorHandler = (err, req, res, next) => {
    console.error("Server error:", err.message);

    res.status(500).json({
        message: "Internal server error"
    });
};



module.exports = errorHandler;