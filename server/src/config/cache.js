const { createClient } = require("redis");

let client = null;

// Without REDIS_URL, the app simply works without a cache
if (process.env.REDIS_URL) {
    client = createClient({ url: process.env.REDIS_URL, disableOfflineQueue: true });
    client.on("error", (err) => console.error("Redis error:", err.message));
    client.connect()
        .then(() => console.log("Redis connected"))
        .catch((err) => console.error("Redis connection failed:", err.message));
}

// If Redis fails, carry on using the database
const safely = async (action) => {
    if (!client?.isReady) return null;
    try {
        return await action(client);
    } catch (err) {
        console.error("Cache error:", err.message);
        return null;
    }
};

module.exports = {
    get: (key) => safely(async (c) => JSON.parse(await c.get(key))),
    set: (key, value, seconds) =>
        safely((c) => c.set(key, JSON.stringify(value), { EX: seconds })),
    del: (key) => safely((c) => c.del(key))
};