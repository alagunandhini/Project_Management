const { body } = require("express-validator");

// Validate task data
const taskValidator = [
    body("project_id")
        .isInt({ min: 1 })
        .withMessage("Valid project ID is required"),

    body("name")
        .trim()
        .notEmpty()
        .withMessage("Task name is required")
        .isLength({ max: 150 })
        .withMessage("Task name cannot exceed 150 characters"),

    body("description")
        .optional()
        .trim(),

    body("priority")
        .optional()
        .isIn(["LOW", "MEDIUM", "HIGH"])
        .withMessage("Invalid task priority"),

    body("status")
        .optional()
        .isIn(["PENDING", "IN_PROGRESS", "COMPLETED"])
        .withMessage("Invalid task status"),

    body("due_date")
        .optional({ values: "falsy" })
        .isISO8601()
        .withMessage("Invalid due date")
];

module.exports = taskValidator;