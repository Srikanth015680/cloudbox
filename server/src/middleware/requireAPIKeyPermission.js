
import ApiError from "../utils/ApiError.js";

const requireAPIKeyPermission = (permission) => {
    return (req, res, next) => {
        try {
            // JWT users do not need API-key permission checks
            if (!req.apiKey) {
                return next();
            }

            // Check whether the API key has the required permission
            if (!req.apiKey.permissions.includes(permission)) {
                throw new ApiError(
                    403,
                    `API key does not have permission: ${permission}`
                );
            }

            next();
        } catch (error) {
            next(error);
        }
    };
};

export default requireAPIKeyPermission;
