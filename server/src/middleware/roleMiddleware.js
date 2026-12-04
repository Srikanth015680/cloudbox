
import ApiError from "../utils/ApiError.js";
import { USER_ROLES } from "../config/constants.js";

const allowRoles = (...allowedRoles) => {
    return (req, res, next) => {
        try {
            // Check whether the user is logged in
            if (!req.user) {
                throw new ApiError(401, "Please log in first");
            }

            // Check whether the user's role is allowed
            if (!allowedRoles.includes(req.user.role)) {
                throw new ApiError(
                    403,
                    "You do not have permission to access this resource"
                );
            }

            next();

        } catch (error) {
            next(error);
        }
    };
};

// Allow only administrators
export const adminOnly = allowRoles(USER_ROLES.ADMIN);

// Allow developers and administrators
export const developerOnly = allowRoles(
    USER_ROLES.DEVELOPER,
    USER_ROLES.ADMIN
);

export default allowRoles;
