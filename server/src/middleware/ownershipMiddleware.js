
import ApiError from "../utils/ApiError.js";

const ownershipMiddleware = (model, resourceName, paramName = "id") => {
    return async (req, res, next) => {
        try {
            // Check whether the user is logged in
            if (!req.user) {
                throw new ApiError(401, "Please log in first");
            }

            // Get the resource ID from the URL
            const resourceId = req.params[paramName];

            if (!resourceId) {
                throw new ApiError(400, `${resourceName} ID is required`);
            }

            // Find the resource in MongoDB
            const resource = await model.findById(resourceId);

            if (!resource) {
                throw new ApiError(404, `${resourceName} not found`);
            }

            // Check whether the logged-in user owns the resource
            if (resource.owner.toString() !== req.user._id.toString()) {
                throw new ApiError(
                    403,
                    `You do not have access to this ${resourceName}`
                );
            }

            // Attach the resource to the request
            req.resource = resource;

            next();

        } catch (error) {
            next(error);
        }
    };
};

export default ownershipMiddleware;
