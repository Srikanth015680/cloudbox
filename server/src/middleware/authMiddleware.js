
import jwt from "jsonwebtoken";

import env from "../config/env.js";
import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";

const authMiddleware = async (req, res, next) => {
    try {
        let token;

        const authorization = req.headers.authorization;

        if (authorization && authorization.startsWith("Bearer ")) {
            token = authorization.split(" ")[1];
        }

        if (!token && req.cookies) {
            token = req.cookies.accessToken;
        }

        if (!token) {
            throw new ApiError(401, "Please log in to access this resource");
        }

        let decoded;

        try {
            decoded = jwt.verify(token, env.JWT_ACCESS_SECRET);
        } catch (error) {
            if (error.name === "TokenExpiredError") {
                throw new ApiError(401, "Access token has expired");
            }

            if (error.name === "JsonWebTokenError") {
                throw new ApiError(401, "Invalid access token");
            }

            throw error;
        }

        const user = await User.findById(decoded.userId);

        if (!user) {
            throw new ApiError(401, "User account not found");
        }

        if (!user.isActive) {
            throw new ApiError(403, "Your account is inactive");
        }

        req.user = user;

        next();

    } catch (error) {
        next(error);
    }
};

export default authMiddleware;
