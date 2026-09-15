const express = require("express");

const { register, login } = require("../controllers/authController");
const {  registerValidator,  loginValidator
} = require("../validators/authValidator");

const validate = require("../Middleware/validate");

const router = express.Router();

// Register a new user
router.post("/register", registerValidator, validate, register);

// Login an existing user
router.post("/login", loginValidator, validate, login);

module.exports = router;