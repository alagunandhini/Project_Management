const pool = require("../config/database");

// Tools the AI can call to fetch only the data it needs
const tools = [
    {
        name: "get_progress",
        description: "Get total projects and task counts by status. Use for overall progress questions.",
        input_schema: { type: "object", properties: {} }
    },
    {
        name: "get_projects",
        description: "List the user's projects with status and dates.",
        input_schema: {
            type: "object",
            properties: {
                status: { type: "string", enum: ["NOT_STARTED", "IN_PROGRESS", "COMPLETED"] }
            }
        }
    },
    {
        name: "get_tasks",
        description: "List the user's tasks. Use filters to fetch only what the question needs.",
        input_schema: {
            type: "object",
            properties: {
                status: { type: "string", enum: ["PENDING", "IN_PROGRESS", "COMPLETED"] },
                priority: { type: "string", enum: ["LOW", "MEDIUM", "HIGH"] },
                project_name: { type: "string", description: "Full or partial project name" },
                due_before: { type: "string", description: "YYYY-MM-DD, tasks due on or before this date" }
            }
        }
    }
];

const getProgress = async (userId) => {
    const result = await pool.query(
        `SELECT
            (SELECT COUNT(*) FROM projects WHERE user_id = $1) AS projects,
            COUNT(t.id) AS total,
            COUNT(t.id) FILTER (WHERE t.status = 'COMPLETED') AS completed,
            COUNT(t.id) FILTER (WHERE t.status = 'PENDING') AS pending,
            COUNT(t.id) FILTER (WHERE t.status = 'IN_PROGRESS') AS in_progress
         FROM tasks t
         JOIN projects p ON t.project_id = p.id
         WHERE p.user_id = $1`,
        [userId]
    );
    const row = result.rows[0];
    const total = Number(row.total);
    const completed = Number(row.completed);

    return {
        totalProjects: Number(row.projects),
        totalTasks: total,
        completedTasks: completed,
        pendingTasks: Number(row.pending),
        inProgressTasks: Number(row.in_progress),
        completionPercentage: total ? Math.round((completed / total) * 100) : 0
    };
};

// userId comes from the login token, never from the AI
const runTool = async (name, input, userId) => {
    if (name === "get_progress") return getProgress(userId);

    const params = [userId];
    const filters = [];
    const addFilter = (sql, value) => {
        if (value) {
            params.push(value);
            filters.push(` AND ${sql} $${params.length}`);
        }
    };

    if (name === "get_projects") {
        addFilter("status =", input.status);
        const result = await pool.query(
            `SELECT name, description, status,
                    to_char(start_date, 'YYYY-MM-DD') AS start_date,
                    to_char(end_date, 'YYYY-MM-DD') AS end_date
             FROM projects
             WHERE user_id = $1${filters.join("")}
             ORDER BY created_at DESC`,
            params
        );
        return result.rows;
    }

    if (name === "get_tasks") {
        addFilter("t.status =", input.status);
        addFilter("t.priority =", input.priority);
        addFilter("p.name ILIKE", input.project_name && `%${input.project_name}%`);
        addFilter("t.due_date <=", input.due_before);
        const result = await pool.query(
            `SELECT t.name, t.description, t.priority, t.status,
                    to_char(t.due_date, 'YYYY-MM-DD') AS due_date,
                    p.name AS project_name
             FROM tasks t
             JOIN projects p ON t.project_id = p.id
             WHERE p.user_id = $1${filters.join("")}
             ORDER BY t.due_date ASC NULLS LAST`,
            params
        );
        return result.rows;
    }

    throw new Error(`Unknown tool: ${name}`);
};

module.exports = { tools, runTool, getProgress };