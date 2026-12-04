
import ApiError from "../utils/ApiError.js";
import { USER_ROLES } from "../config/constants.js";

const adminMiddleware = (req, res, next) => {
    try {
        // Check whether the user is logged in
        if (!req.user) {
            throw new ApiError(401, "Please log in first");
        }

        // Check whether the user is an administrator
        if (req.user.role !== USER_ROLES.ADMIN) {
            throw new ApiError(
                403,
                "Only administrators can access this resource"
            );
        }

        next();

    } catch (error) {
        next(error);
    }
};

export default adminMiddleware;
