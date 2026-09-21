const { validationResult } = require("express-validator");

// Return validation errors if the request data is invalid
const validate = (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return res.status(400).json({
            message: "Please check the entered data",
            errors: errors.array()
        });
    }

    next();
};

module.exports = validate;