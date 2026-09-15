const express = require("express");

const authenticateToken = require("../Middleware/authMiddleware");
const validate = require("../Middleware/validate");
const projectValidator = require("../validators/projectValidator");

const {
    createProject,
    getProjects,
    getProjectById,
    updateProject,
    deleteProject
} = require("../controllers/projectController");

const router = express.Router();

// All project routes require login
router.use(authenticateToken);

// Create a project
router.post("/", projectValidator, validate, createProject);

// Get all projects
router.get("/", getProjects);

// Get one project
router.get("/:id", getProjectById);

// Update a project
router.put("/:id", projectValidator, validate, updateProject);

// Delete a project
router.delete("/:id", deleteProject);

module.exports = router;