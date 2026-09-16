const pool = require("../config/database");

// Create a new project
const createProject = async (req, res) => {
    try {
        const {
            name,
            description,
            status = "NOT_STARTED",
            start_date,
            end_date
        } = req.body;

        // Connect the project to the logged-in user
        const result = await pool.query(
            `INSERT INTO projects
            (user_id, name, description, status, start_date, end_date)
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING *`,
            [
                req.userId,
                name,
                description || null,
                status,
                start_date || null,
                end_date || null
            ]
        );

        res.status(201).json({
            message: "Project created successfully",
            project: result.rows[0]
        });
    } catch (error) {
        console.error("Create project error:", error.message);

        res.status(500).json({
            message: "Something went wrong"
        });
    }
};


// Get all projects belonging to the logged-in user
const getProjects = async (req, res) => {
    try {
        const userId = req.userId;

        const { search, status } = req.query;

        let query = `
            SELECT *
            FROM projects
            WHERE user_id = $1
        `;

        const params = [userId];
        let paramIndex = 2;

        // Search projects by name
        if (search) {
            query += ` AND name ILIKE $${paramIndex}`;
            params.push(`%${search}%`);
            paramIndex++;
        }

        // Filter projects by status
        if (status) {
            query += ` AND status = $${paramIndex}`;
            params.push(status);
            paramIndex++;
        }

        query += " ORDER BY created_at DESC";

        const result = await pool.query(query, params);

        res.status(200).json(result.rows);
    } catch (error) {
        console.error("Get projects error:", error.message);

        res.status(500).json({
            message: "Failed to get projects"
        });
    }
};

// Get one project belonging to the logged-in user
const getProjectById = async (req, res) => {
    try {
        const { id } = req.params;

        const result = await pool.query(
            `SELECT *
             FROM projects
             WHERE id = $1 AND user_id = $2`,
            [id, req.userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Project not found"
            });
        }

        res.status(200).json({
            project: result.rows[0]
        });
    } catch (error) {
        console.error("Get project error:", error.message);

        res.status(500).json({
            message: "Something went wrong"
        });
    }
};


// Update a project belonging to the logged-in user
const updateProject = async (req, res) => {
    try {
        const { id } = req.params;
        const {
            name,
            description,
            status,
            start_date,
            end_date
        } = req.body;

        const result = await pool.query(
            `UPDATE projects
             SET name = $1,
                 description = $2,
                 status = $3,
                 start_date = $4,
                 end_date = $5
             WHERE id = $6 AND user_id = $7
             RETURNING *`,
            [
                name,
                description || null,
                status,
                start_date || null,
                end_date || null,
                id,
                req.userId
            ]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Project not found"
            });
        }

        res.status(200).json({
            message: "Project updated successfully",
            project: result.rows[0]
        });
    } catch (error) {
        console.error("Update project error:", error.message);

        res.status(500).json({
            message: "Something went wrong"
        });
    }
};


// Delete a project belonging to the logged-in user
const deleteProject = async (req, res) => {
    try {
        const { id } = req.params;

        const result = await pool.query(
            `DELETE FROM projects
             WHERE id = $1 AND user_id = $2
             RETURNING id`,
            [id, req.userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Project not found"
            });
        }

        res.status(200).json({
            message: "Project deleted successfully"
        });
    } catch (error) {
        console.error("Delete project error:", error.message);

        res.status(500).json({
            message: "Something went wrong"
        });
    }
};


module.exports = {
    createProject,
    getProjects,
    getProjectById,
    updateProject,
    deleteProject
};