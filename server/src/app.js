
const express = require("express");
const cors = require("cors");
const morgan = require("morgan");

const authRoutes = require("./Routes/authRoutes");
const authenticateToken = require("./Middleware/authMiddleware");
const projectRoutes = require("./Routes/projectRoutes");
const taskRoutes = require("./Routes/taskRoutes");
const dashboardRoutes = require("./Routes/dashboardRoutes");
const chatRoutes = require("./Routes/chatRoutes");
const errorHandler = require("./Middleware/errorHandler");

const app = express();
app.set("trust proxy", 1);
const clearDashboardCache = require("./Middleware/clearCache");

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
app.use("/api/projects", clearDashboardCache, projectRoutes);

// Task routes
app.use("/api/tasks", clearDashboardCache, taskRoutes);

// Dashboard routes
app.use("/api/dashboard", dashboardRoutes);

// AI Project Assistant chatbot
app.use("/api/chat", chatRoutes);

// Handle errors that reach the application level
app.use(errorHandler);


module.exports = app;
