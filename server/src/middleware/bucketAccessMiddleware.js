
import Bucket from "../models/Bucket.js";
import ApiError from "../utils/ApiError.js";

const bucketAccessMiddleware = async (req, res, next) => {
    try {
        // Check authentication
        if (!req.user) {
            throw new ApiError(401, "Please log in first");
        }

        // Get bucket ID
        const bucketId = req.params.bucketId || req.params.id;

        if (!bucketId) {
            throw new ApiError(400, "Bucket ID is required");
        }

        // Find bucket belonging to the authenticated user
        const bucket = await Bucket.findOne({
            _id: bucketId,
            owner: req.user._id
        });

        if (!bucket) {
            throw new ApiError(
                404,
                "Bucket not found or you do not have access to it"
            );
        }

        // Check bucket status
        if (!bucket.isActive) {
            throw new ApiError(403, "This bucket is inactive");
        }

        // Attach bucket to request
        req.bucket = bucket;

        next();

    } catch (error) {
        next(error);
    }
};

export default bucketAccessMiddleware;
