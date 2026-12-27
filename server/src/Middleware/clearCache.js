const cache = require("../config/cache");

const clearDashboardCache = (req, res, next) => {
    if (req.method !== "GET") {
        res.on("finish", () => {
            if (req.userId && res.statusCode < 400) {
                cache.del(`dashboard:${req.userId}`);
            }
        });
    }
    next();
};

module.exports = clearDashboardCache;