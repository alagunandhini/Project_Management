const pool = require("../config/database");

// Check whether a project belongs to the logged-in user
const checkProjectOwnership = async (projectId, userId) => {
    const result = await pool.query(
        `SELECT id
         FROM projects
         WHERE id = $1 AND user_id = $2`,
        [projectId, userId]
    );

    return result.rows.length > 0;
};


// Create a new task
const createTask = async (req, res) => {
    try {
        const {
            project_id,
            name,
            description,
            priority = "MEDIUM",
            status = "PENDING",
            due_date
        } = req.body;

        // Make sure the project belongs to the logged-in user
        const projectExists = await checkProjectOwnership(
            project_id,
            req.userId
        );

        if (!projectExists) {
            return res.status(404).json({
                message: "Project not found"
            });
        }

        const result = await pool.query(
            `INSERT INTO tasks
            (project_id, name, description, priority, status, due_date)
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING *`,
            [
                project_id,
                name,
                description || null,
                priority,
                status,
                due_date || null
            ]
        );

        res.status(201).json({
            message: "Task created successfully",
            task: result.rows[0]
        });
    } catch (error) {
        console.error("Create task error:", error.message);

        res.status(500).json({
            message: "Something went wrong"
        });
    }
};


// Get all tasks from the logged-in user's projects
const getTasks = async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT tasks.*
             FROM tasks
             INNER JOIN projects
                 ON tasks.project_id = projects.id
             WHERE projects.user_id = $1
             ORDER BY tasks.created_at DESC`,
            [req.userId]
        );

        res.status(200).json({
            tasks: result.rows
        });
    } catch (error) {
        console.error("Get tasks error:", error.message);

        res.status(500).json({
            message: "Something went wrong"
        });
    }
};


// Get one task belonging to the logged-in user's project
const getTaskById = async (req, res) => {
    try {
        const { id } = req.params;

        const result = await pool.query(
            `SELECT tasks.*
             FROM tasks
             INNER JOIN projects
                 ON tasks.project_id = projects.id
             WHERE tasks.id = $1 AND projects.user_id = $2`,
            [id, req.userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        res.status(200).json({
            task: result.rows[0]
        });
    } catch (error) {
        console.error("Get task error:", error.message);

        res.status(500).json({
            message: "Something went wrong"
        });
    }
};


// Update a task belonging to the logged-in user's project
const updateTask = async (req, res) => {
    try {
        const { id } = req.params;
        const {
            project_id,
            name,
            description,
            priority,
            status,
            due_date
        } = req.body;

        // Check that the new project also belongs to the user
        const projectExists = await checkProjectOwnership(
            project_id,
            req.userId
        );

        if (!projectExists) {
            return res.status(404).json({
                message: "Project not found"
            });
        }

        const result = await pool.query(
            `UPDATE tasks
             SET project_id = $1,
                 name = $2,
                 description = $3,
                 priority = $4,
                 status = $5,
                 due_date = $6
             WHERE id = $7
               AND project_id IN (
                   SELECT id
                   FROM projects
                   WHERE user_id = $8
               )
             RETURNING *`,
            [
                project_id,
                name,
                description || null,
                priority,
                status,
                due_date || null,
                id,
                req.userId
            ]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        res.status(200).json({
            message: "Task updated successfully",
            task: result.rows[0]
        });
    } catch (error) {
        console.error("Update task error:", error.message);

        res.status(500).json({
            message: "Something went wrong"
        });
    }
};


// Delete a task belonging to the logged-in user's project
const deleteTask = async (req, res) => {
    try {
        const { id } = req.params;

        const result = await pool.query(
            `DELETE FROM tasks
             WHERE id = $1
               AND project_id IN (
                   SELECT id
                   FROM projects
                   WHERE user_id = $2
               )
             RETURNING id`,
            [id, req.userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        res.status(200).json({
            message: "Task deleted successfully"
        });
    } catch (error) {
        console.error("Delete task error:", error.message);

        res.status(500).json({
            message: "Something went wrong"
        });
    }
};


module.exports = {
    createTask,
    getTasks,
    getTaskById,
    updateTask,
    deleteTask
};