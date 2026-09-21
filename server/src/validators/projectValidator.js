const { body } = require("express-validator");

// Validate project data
const projectValidator = [
    body("name")
        .trim()
        .notEmpty()
        .withMessage("Project name is required")
        .isLength({ max: 150 })
        .withMessage("Project name cannot exceed 150 characters"),

    body("description")
        .optional()
        .trim(),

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
        .withMessage("Invalid end date"),

    // Make sure end date is not before start date
    body("end_date")
        .optional({ values: "falsy" })
        .custom((endDate, { req }) => {
            if (
                req.body.start_date &&
                new Date(endDate) < new Date(req.body.start_date)
            ) {
                throw new Error(
                    "End date cannot be before start date"
                );
            }

            return true;
        })
];

module.exports = projectValidator;