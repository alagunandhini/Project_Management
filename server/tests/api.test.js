const request = require("supertest");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

// Use a fake database, so tests never touch real data
jest.mock("../src/config/database", () => ({ query: jest.fn() }));
const pool = require("../src/config/database");

process.env.JWT_SECRET = "test-secret";
const app = require("../src/app");

const token = jwt.sign({ userId: 1 }, "test-secret");

beforeEach(() => pool.query.mockReset());

test("register creates a new user", async () => {
    pool.query
        .mockResolvedValueOnce({ rows: [] }) // email not used yet
        .mockResolvedValueOnce({ rows: [{ id: 1, email: "a@test.com" }] });

    const res = await request(app)
        .post("/api/auth/register")
        .send({ full_name: "Asha", email: "a@test.com", password: "secret123" });

    expect(res.status).toBe(201);
});

test("register rejects a short password", async () => {
    const res = await request(app)
        .post("/api/auth/register")
        .send({ full_name: "Asha", email: "a@test.com", password: "123" });

    expect(res.status).toBe(400);
});

test("register rejects an email already in use", async () => {
    pool.query.mockResolvedValueOnce({ rows: [{ id: 1 }] });

    const res = await request(app)
        .post("/api/auth/register")
        .send({ full_name: "Asha", email: "a@test.com", password: "secret123" });

    expect(res.status).toBe(409);
});

test("login returns a token for the right password", async () => {
    const password_hash = await bcrypt.hash("secret123", 10);
    pool.query.mockResolvedValueOnce({ rows: [{ id: 1, password_hash }] });

    const res = await request(app)
        .post("/api/auth/login")
        .send({ email: "a@test.com", password: "secret123" });

    expect(res.status).toBe(200);
    expect(res.body.token).toBeDefined();
});

test("login rejects a wrong password", async () => {
    const password_hash = await bcrypt.hash("secret123", 10);
    pool.query.mockResolvedValueOnce({ rows: [{ id: 1, password_hash }] });

    const res = await request(app)
        .post("/api/auth/login")
        .send({ email: "a@test.com", password: "wrong-one" });

    expect(res.status).toBe(401);
});

test("projects cannot be read without logging in", async () => {
    const res = await request(app).get("/api/projects");

    expect(res.status).toBe(401);
});

test("a logged-in user gets only their own projects", async () => {
    pool.query.mockResolvedValueOnce({ rows: [] });

    const res = await request(app)
        .get("/api/projects")
        .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(pool.query.mock.calls[0][1]).toEqual([1]); // filtered by user id
});

test("a project needs a name", async () => {
    const res = await request(app)
        .post("/api/projects")
        .set("Authorization", `Bearer ${token}`)
        .send({ name: "" });

    expect(res.status).toBe(400);
});