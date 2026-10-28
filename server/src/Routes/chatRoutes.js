const express = require("express");
const router = express.Router();

const authenticateToken = require("../Middleware/authMiddleware");
const { chatWithProjectAssistant } = require("../controllers/chatController");
const { getApiUsage } = require("../controllers/usageController");



// Only logged-in users can access the chatbot
router.post("/", authenticateToken, chatWithProjectAssistant);
router.get("/usage", authenticateToken, getApiUsage);

module.exports = router;