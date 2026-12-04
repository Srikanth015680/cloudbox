
import authMiddleware from "./authMiddleware.js";
import apiKeyMiddleware from "./apiKeyMiddleware.js";

const apiAuthMiddleware = (req, res, next) => {
    if (req.headers["x-api-key"]) {
        return apiKeyMiddleware(req, res, next);
    }

    return authMiddleware(req, res, next);
};

export default apiAuthMiddleware;
