require("dotenv").config();
const Anthropic = require("@anthropic-ai/sdk");

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

client.messages
  .create({
    model: process.env.CLAUDE_MODEL || "claude-sonnet-5-5",
    max_tokens: 50,
    messages: [{ role: "user", content: "Say hello" }],
  })
  .then((r) => console.log("WORKS:", r.content[0].text))
  .catch((e) => console.log("FAILED:", e.status, e.message));