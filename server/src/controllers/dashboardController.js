const pool = require("../config/database");

// Get dashboard statistics for the logged-in user
const getDashboardStats = async (req, res) => {
    try {
        const userId = req.userId;

        // Get project statistics
        const projectResult = await pool.query(
            `
            SELECT
                COUNT(*) AS total_projects,
                COUNT(*) FILTER (WHERE status = 'IN_PROGRESS') AS projects_in_progress
            FROM projects
            WHERE user_id = $1
            `,
            [userId]
        );

        // Get task statistics from the user's projects
        const taskResult = await pool.query(
            `
            SELECT
                COUNT(*) AS total_tasks,
                COUNT(*) FILTER (WHERE t.status = 'COMPLETED') AS completed_tasks,
                COUNT(*) FILTER (WHERE t.status = 'PENDING') AS pending_tasks
            FROM tasks t
            JOIN projects p ON t.project_id = p.id
            WHERE p.user_id = $1
            `,
            [userId]
        );

        res.status(200).json({
            total_projects: Number(projectResult.rows[0].total_projects),
            projects_in_progress: Number(
                projectResult.rows[0].projects_in_progress
            ),
            total_tasks: Number(taskResult.rows[0].total_tasks),
            completed_tasks: Number(taskResult.rows[0].completed_tasks),
            pending_tasks: Number(taskResult.rows[0].pending_tasks)
        });
    } catch (error) {
        console.error("Get dashboard stats error:", error.message);

        res.status(500).json({
            message: "Failed to get dashboard statistics"
        });
    }
};

module.exports = {
    getDashboardStats
};