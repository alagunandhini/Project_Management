const express = require("express");
const cors = require("cors");
const morgan = require("morgan");


const authRoutes = require("./Routes/authRoutes");
const authenticateToken = require("./Middleware/authMiddleware");
const projectRoutes = require("./Routes/projectRoutes");
const taskRoutes = require("./Routes/taskRoutes");

const app = express();

app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

app.get("/", (req, res) => {
    res.json({
        message: "Project Management API is running"
    });
});

// Authentication routes
app.use("/api/auth", authRoutes);
// Project routes
app.use("/api/projects", projectRoutes);
// Task routes
app.use("/api/tasks", taskRoutes);


module.exports = app;