require("dotenv").config(); // Load variables from .env file

const app = require("./app");
const pool = require("./config/database"); // PostgreSQL connection

const PORT = process.env.PORT || 5000;

// Check database connection before starting the server
pool.connect()
    .then((client) => {
        console.log("PostgreSQL connected");
        client.release();

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    })
    .catch((error) => {
        console.error("Database connection failed:", error.message);
    });