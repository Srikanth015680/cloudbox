
import ObjectModel from "../models/Object.js";
import ApiError from "../utils/ApiError.js";

const objectAccessMiddleware = async (req, res, next) => {
    try {
        // Check authentication
        if (!req.user) {
            throw new ApiError(401, "Please log in first");
        }

        // Get object ID
        const objectId = req.params.objectId || req.params.id;

        if (!objectId) {
            throw new ApiError(400, "Object ID is required");
        }

        // Find file belonging to the authenticated user
        const object = await ObjectModel.findOne({
            _id: objectId,
            owner: req.user._id
        });

        if (!object) {
            throw new ApiError(
                404,
                "File not found or you do not have access to it"
            );
        }

        // Check file status
        if (object.status !== "ready") {
            throw new ApiError(400, "File is not ready to access");
        }

        // Attach file to request
        req.object = object;

        next();

    } catch (error) {
        next(error);
    }
};

export default objectAccessMiddleware;
