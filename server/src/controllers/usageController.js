const pool = require("../config/database");

// Pricing + budget come from .env so you can change them without editing code.
// Defaults: $2 per million input tokens, $10 per million output tokens, $5 budget.
const getCostConfig = () => ({
    inputPrice: Number(process.env.CLAUDE_INPUT_PRICE_PER_MTOK) || 2,
    outputPrice: Number(process.env.CLAUDE_OUTPUT_PRICE_PER_MTOK) || 10,
    budget: Number(process.env.API_BUDGET_USD) || 5
});

const round6 = (n) => Math.round(n * 1_000_000) / 1_000_000;

// Input cost, output cost and total cost, each rounded to 6 decimals.
// The total is the sum of the two rounded parts, so the numbers always add up.
const calcCosts = (inputTokens, outputTokens, config) => {
    const inputCost = round6(((inputTokens || 0) * config.inputPrice) / 1_000_000);
    const outputCost = round6(((outputTokens || 0) * config.outputPrice) / 1_000_000);

    return {
        inputCost,
        outputCost,
        totalCost: round6(inputCost + outputCost)
    };
};

// GET /api/chat/usage?days=7
// Token usage + estimated cost (input, output, total) for the logged-in user.
const getApiUsage = async (req, res, next) => {
    try {
        const userId = req.userId;

        if (!userId) {
            return res.status(401).json({
                message: "Unauthorized. Please log in again."
            });
        }

        const config = getCostConfig();

        // CSV download: GET /api/chat/usage?export=1 -> every request, oldest first
        if (req.query.export === "1") {
            const exportResult = await pool.query(
                `SELECT
                    to_char(created_at AT TIME ZONE 'Asia/Kolkata',
                            'YYYY-MM-DD HH24:MI:SS') AS timestamp,
                    model,
                    input_tokens,
                    output_tokens,
                    total_tokens
                 FROM api_usage
                 WHERE user_id = $1
                 ORDER BY created_at ASC, id ASC
                 LIMIT 10000`,
                [userId]
            );

            return res.status(200).json({
                rows: exportResult.rows.map((row) => {
                    const costs = calcCosts(
                        row.input_tokens,
                        row.output_tokens,
                        config
                    );

                    return {
                        timestamp: row.timestamp,
                        model: row.model,
                        inputTokens: row.input_tokens,
                        outputTokens: row.output_tokens,
                        totalTokens: row.total_tokens,
                        inputCost: costs.inputCost,
                        outputCost: costs.outputCost,
                        totalCost: costs.totalCost
                    };
                })
            });
        }

        // How many days of history for the chart (1 to 90, default 7)
        const days = Math.min(Math.max(parseInt(req.query.days, 10) || 7, 1), 90);

        // All-time totals
        const totalsResult = await pool.query(
            `SELECT
                COUNT(*)::int AS total_requests,
                COALESCE(SUM(input_tokens), 0)::bigint AS input_tokens,
                COALESCE(SUM(output_tokens), 0)::bigint AS output_tokens,
                COALESCE(SUM(total_tokens), 0)::bigint AS total_tokens
             FROM api_usage
             WHERE user_id = $1`,
            [userId]
        );

        // Today (India time)
        const todayResult = await pool.query(
            `SELECT
                COUNT(*)::int AS requests,
                COALESCE(SUM(input_tokens), 0)::bigint AS input_tokens,
                COALESCE(SUM(output_tokens), 0)::bigint AS output_tokens,
                COALESCE(SUM(total_tokens), 0)::bigint AS total_tokens
             FROM api_usage
             WHERE user_id = $1
               AND (created_at AT TIME ZONE 'Asia/Kolkata')::date =
                   (NOW() AT TIME ZONE 'Asia/Kolkata')::date`,
            [userId]
        );

        // Per-day breakdown for the chart (days with no usage are filled with 0)
        const dailyResult = await pool.query(
            `SELECT
                to_char(d.day, 'YYYY-MM-DD') AS date,
                COUNT(u.id)::int AS requests,
                COALESCE(SUM(u.input_tokens), 0)::bigint AS input_tokens,
                COALESCE(SUM(u.output_tokens), 0)::bigint AS output_tokens,
                COALESCE(SUM(u.total_tokens), 0)::bigint AS total_tokens
             FROM generate_series(
                    (NOW() AT TIME ZONE 'Asia/Kolkata')::date - ($2::int - 1),
                    (NOW() AT TIME ZONE 'Asia/Kolkata')::date,
                    INTERVAL '1 day'
                  ) AS d(day)
             LEFT JOIN api_usage u
                ON u.user_id = $1
               AND (u.created_at AT TIME ZONE 'Asia/Kolkata')::date = d.day::date
             GROUP BY d.day
             ORDER BY d.day ASC`,
            [userId, days]
        );

        // Most recent requests
        const recentResult = await pool.query(
            `SELECT
                endpoint,
                model,
                input_tokens,
                output_tokens,
                total_tokens,
                created_at
             FROM api_usage
             WHERE user_id = $1
             ORDER BY created_at DESC
             LIMIT 10`,
            [userId]
        );

        // pg returns bigint as string, so convert to numbers
        const totals = totalsResult.rows[0];
        const totalInput = Number(totals.input_tokens);
        const totalOutput = Number(totals.output_tokens);
        const totalTokens = Number(totals.total_tokens);
        const totalCosts = calcCosts(totalInput, totalOutput, config);

        const todayRow = todayResult.rows[0];
        const todayCosts = calcCosts(
            Number(todayRow.input_tokens),
            Number(todayRow.output_tokens),
            config
        );

        const remaining = Math.max(config.budget - totalCosts.totalCost, 0);
        const percentUsed = config.budget
            ? Math.min(Math.round((totalCosts.totalCost / config.budget) * 100), 100)
            : 0;

        return res.status(200).json({
            pricing: {
                inputPerMillion: config.inputPrice,
                outputPerMillion: config.outputPrice,
                currency: "USD"
            },
            budget: {
                total: config.budget,
                spent: totalCosts.totalCost,
                remaining: round6(remaining),
                percentUsed
            },
            totals: {
                totalRequests: totals.total_requests,
                inputTokens: totalInput,
                outputTokens: totalOutput,
                totalTokens,
                inputCost: totalCosts.inputCost,
                outputCost: totalCosts.outputCost,
                totalCost: totalCosts.totalCost,
                averageTokensPerRequest: totals.total_requests
                    ? Math.round(totalTokens / totals.total_requests)
                    : 0,
                averageCostPerRequest: totals.total_requests
                    ? round6(totalCosts.totalCost / totals.total_requests)
                    : 0
            },
            today: {
                requests: todayRow.requests,
                totalTokens: Number(todayRow.total_tokens),
                inputCost: todayCosts.inputCost,
                outputCost: todayCosts.outputCost,
                cost: todayCosts.totalCost
            },
            daily: dailyResult.rows.map((row) => {
                const input = Number(row.input_tokens);
                const output = Number(row.output_tokens);
                const costs = calcCosts(input, output, config);

                return {
                    date: row.date,
                    requests: row.requests,
                    inputTokens: input,
                    outputTokens: output,
                    totalTokens: Number(row.total_tokens),
                    inputCost: costs.inputCost,
                    outputCost: costs.outputCost,
                    cost: costs.totalCost
                };
            }),
            recent: recentResult.rows.map((row) => {
                const costs = calcCosts(
                    row.input_tokens,
                    row.output_tokens,
                    config
                );

                return {
                    endpoint: row.endpoint,
                    model: row.model,
                    inputTokens: row.input_tokens,
                    outputTokens: row.output_tokens,
                    totalTokens: row.total_tokens,
                    inputCost: costs.inputCost,
                    outputCost: costs.outputCost,
                    cost: costs.totalCost,
                    createdAt: row.created_at
                };
            })
        });
    } catch (error) {
        console.error("Usage error:", error.message);
        next(error);
    }
};

module.exports = { getApiUsage };