const express = require("express");

const authenticateToken = require("../Middleware/authMiddleware");
const validate = require("../Middleware/validate");
const taskValidator = require("../validators/taskValidator");

const {
    createTask,
    getTasks,
    getTaskById,
    updateTask,
    deleteTask
} = require("../controllers/taskController");

const router = express.Router();

// All task routes require authentication
router.use(authenticateToken);

// Create a task
router.post("/", taskValidator, validate, createTask);

// Get all tasks
router.get("/", getTasks);

// Get one task
router.get("/:id", getTaskById);

// Update a task
router.put("/:id", taskValidator, validate, updateTask);

// Delete a task
router.delete("/:id", deleteTask);

module.exports = router;