const express = require("express");
const authLimiter = require("../Middleware/rateLimiter");
const {
    register,
    login,
    logout
} = require("../controllers/authController");
const {  registerValidator,  loginValidator
} = require("../validators/authValidator");

const validate = require("../Middleware/validate");

const router = express.Router();

// Register a new user
// Limit repeated registration attempts
router.post(
    "/register",
    authLimiter,
    registerValidator,
    validate,
    register
);

// Login an existing user
// Limit repeated login attempts
router.post(
    "/login",
    authLimiter,
    loginValidator,
    validate,
    login
);


// Logout the current user
router.post("/logout", logout);

module.exports = router;