
import fs from "fs";

import ObjectModel from "../models/Object.js";
import Transformation from "../models/Transformation.js";

import ApiError from "../utils/ApiError.js";
import validateStoragePath from "../utils/storagePath.js";

// Stream a file to the response
const streamFile = (filePath, res, errorMessage) => {
    const fileStream = fs.createReadStream(filePath);

    fileStream.on("error", (error) => {
        console.error(errorMessage, error.message);

        if (!res.headersSent) {
            res.status(500).json({
                success: false,
                message: errorMessage
            });
        } else {
            res.destroy();
        }
    });

    fileStream.pipe(res);
};

// Deliver a public file without login
export const deliverPublicObject = async (req, res) => {
    const object = await ObjectModel.findOne({
        _id: req.params.objectId,
        isPublic: true,
        status: "ready"
    });

    if (!object) {
        throw new ApiError(404, "Public file not found");
    }

    const storedFile = await validateStoragePath(object.storagePath);

    res.setHeader("Content-Type", object.mimeType);
    res.setHeader("Content-Length", storedFile.size);
    res.setHeader("Cache-Control", "public, max-age=3600");

    streamFile(
        storedFile.path,
        res,
        "Unable to deliver file"
    );
};

// Deliver a private file after ownership verification
export const deliverPrivateObject = async (req, res) => {
    const object = await ObjectModel.findOne({
        _id: req.params.objectId,
        owner: req.user._id,
        status: "ready"
    });

    if (!object) {
        throw new ApiError(404, "File not found");
    }

    const storedFile = await validateStoragePath(object.storagePath);

    res.setHeader("Content-Type", object.mimeType);
    res.setHeader("Content-Length", storedFile.size);
    res.setHeader("Cache-Control", "private, no-store");

    streamFile(
        storedFile.path,
        res,
        "Unable to deliver private file"
    );
};

// Deliver a transformed image after ownership verification
export const deliverTransformedImage = async (req, res) => {
    const transformation = await Transformation.findOne({
        _id: req.params.transformationId,
        object: req.params.objectId,
        user: req.user._id,
        status: "completed"
    });

    if (!transformation) {
        throw new ApiError(404, "Transformed image not found");
    }

    if (!transformation.outputPath) {
        throw new ApiError(404, "Transformed image file not found");
    }

    const storedFile = await validateStoragePath(
        transformation.outputPath
    );

    const mimeTypes = {
        jpeg: "image/jpeg",
        jpg: "image/jpeg",
        png: "image/png",
        webp: "image/webp",
        avif: "image/avif"
    };

    const format = transformation.outputFormat?.toLowerCase();
    const mimeType = mimeTypes[format];

    if (!mimeType) {
        throw new ApiError(400, "Unsupported image format");
    }

    res.setHeader("Content-Type", mimeType);
    res.setHeader("Content-Length", storedFile.size);
    res.setHeader("Cache-Control", "private, max-age=3600");

    streamFile(
        storedFile.path,
        res,
        "Unable to deliver transformed image"
    );
};
