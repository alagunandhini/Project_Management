const request = require("supertest");
const jwt = require("jsonwebtoken");

jest.mock("../src/config/database", () => ({ query: jest.fn() }));
jest.mock("../src/config/cache", () => ({ get: jest.fn(), set: jest.fn(), del: jest.fn() }));
const mockCreate = jest.fn();
jest.mock("@anthropic-ai/sdk", () => jest.fn(() => ({ messages: { create: mockCreate } })));

const pool = require("../src/config/database");
const cache = require("../src/config/cache");

process.env.JWT_SECRET = "test-secret";
const app = require("../src/app");
const auth = { Authorization: `Bearer ${jwt.sign({ userId: 1 }, "test-secret")}` };

beforeEach(() => jest.clearAllMocks());

test("chat runs the tool the AI asks for and adds up the tokens", async () => {
    pool.query.mockResolvedValue({ rows: [{ total: "0", completed: "0" }] });
    const usage = { input_tokens: 100, output_tokens: 10 };
    mockCreate
        .mockResolvedValueOnce({
            stop_reason: "tool_use",
            usage,
            content: [{ type: "tool_use", id: "t1", name: "get_tasks", input: { priority: "HIGH" } }]
        })
        .mockResolvedValueOnce({
            stop_reason: "end_turn",
            usage,
            content: [{ type: "text", text: "No high priority tasks." }]
        });

    const res = await request(app).post("/api/chat").set(auth).send({ message: "High priority?" });

    expect(res.status).toBe(200);
    expect(res.body.answer).toBe("No high priority tasks.");
    expect(res.body.usage.totalTokens).toBe(220);
    expect(pool.query.mock.calls[1][1]).toEqual([1, "HIGH"]);
});

test("dashboard uses cached data without querying the database", async () => {
    cache.get.mockResolvedValueOnce({ total_projects: 3 });

    const res = await request(app).get("/api/dashboard/stats").set(auth);

    expect(res.body.total_projects).toBe(3);
    expect(pool.query).not.toHaveBeenCalled();
});

test("creating a project clears the cached dashboard", async () => {
    pool.query.mockResolvedValueOnce({ rows: [{ id: 1 }] });

    await request(app).post("/api/projects").set(auth).send({ name: "New" });

    expect(cache.del).toHaveBeenCalledWith("dashboard:1");
});