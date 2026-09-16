const express = require("express");

const authenticateToken = require("../Middleware/authMiddleware");
const { getDashboardStats } = require("../controllers/dashboardController");

const router = express.Router();

// Dashboard requires authentication
router.use(authenticateToken);

// Get dashboard statistics
router.get("/stats", getDashboardStats);

module.exports = router;