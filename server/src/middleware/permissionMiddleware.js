
import ApiError from "../utils/ApiError.js";

const checkPermission = (requiredPermission) => {
    return (req, res, next) => {
        try {
            // Check whether API key authentication happened
            if (!req.apiKey) {
                throw new ApiError(
                    401,
                    "API key authentication is required"
                );
            }

            // Get permissions from the API key
            const permissions = req.apiKey.permissions;

            // Check whether the required permission exists
            if (!permissions.includes(requiredPermission)) {
                throw new ApiError(
                    403,
                    "You do not have permission to perform this action"
                );
            }

            next();

        } catch (error) {
            next(error);
        }
    };
};

export default checkPermission;
