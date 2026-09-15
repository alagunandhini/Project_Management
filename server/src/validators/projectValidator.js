const { body } = require("express-validator");

// Validate project form data
const projectValidator = [
    body("name")
        .trim()
        .notEmpty()
        .withMessage("Project name is required"),

    body("status")
        .optional()
        .isIn(["NOT_STARTED", "IN_PROGRESS", "COMPLETED"])
        .withMessage("Invalid project status"),

    body("start_date")
        .optional({ values: "falsy" })
        .isISO8601()
        .withMessage("Invalid start date"),

    body("end_date")
        .optional({ values: "falsy" })
        .isISO8601()
        .withMessage("Invalid end date")
];

module.exports = projectValidator;