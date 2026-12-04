
import fs from "fs/promises";
import path from "path";
import sharp from "sharp";
import { v4 as uuidv4 } from "uuid";

import ObjectModel from "../models/Object.js";
import Transformation from "../models/Transformation.js";

import storagePaths from "../config/storage.js";
import ApiError from "../utils/ApiError.js";
import validateStoragePath from "../utils/storagePath.js";
import createActivity from "../utils/createActivity.js";
import createAuditLog from "../utils/createAuditLog.js";

// Supported output formats
const supportedFormats = ["jpeg", "png", "webp", "avif"];

// Get an image and check ownership
const getUserImage = async (objectId, userId) => {
    const object = await ObjectModel.findOne({
        _id: objectId,
        owner: userId,
        status: "ready",
        fileType: "image"
    });

    if (!object) {
        throw new ApiError(404, "Image not found");
    }

    return object;
};

// Validate image dimensions
const validateDimensions = (width, height) => {
    if (width !== undefined && (!Number.isInteger(width) || width < 1 || width > 5000)) {
        throw new ApiError(400, "Width must be between 1 and 5000");
    }

    if (height !== undefined && (!Number.isInteger(height) || height < 1 || height > 5000)) {
        throw new ApiError(400, "Height must be between 1 and 5000");
    }

    if (!width && !height) {
        throw new ApiError(400, "Width or height is required");
    }
};

// Create a transformation record
const createTransformation = async (object, userId, type, options) => {
    return Transformation.create({
        object: object._id,
        user: userId,
        type,
        options,
        status: "processing",
        startedAt: new Date()
    });
};

// Save the transformed image
const saveTransformedImage = async (
    object,
    transformation,
    imageBuffer,
    format
) => {
    const outputFolder = path.join(
        storagePaths.objects,
        object.bucket.toString(),
        "transformations"
    );

    await fs.mkdir(outputFolder, { recursive: true });

    const fileName = `${uuidv4()}.${format}`;
    const outputPath = path.join(outputFolder, fileName);

    await fs.writeFile(outputPath, imageBuffer, {
        flag: "wx"
    });

    const fileStats = await fs.stat(outputPath);

    transformation.outputPath = outputPath;
    transformation.outputFormat = format;
    transformation.outputSize = fileStats.size;
    transformation.status = "completed";
    transformation.completedAt = new Date();

    try {
        await transformation.save();
    } catch (error) {
        await fs.unlink(outputPath).catch(() => {});
        throw error;
    }

    // Record successful image transformation activity
    await createActivity({
        user: transformation.user,
        action: "image_transformed",
        description: `Transformed image: ${object.originalName} (${transformation.type})`,
        resourceId: object._id,
        resourceType: "object"
    });

    // Record successful image transformation audit
    await createAuditLog({
        user: transformation.user,
        action: "image_transformed",
        description: `Transformed image: ${object.originalName} (${transformation.type})`,
        details: {
            transformationId: transformation._id,
            objectId: object._id,
            bucketId: object.bucket,
            fileName: object.originalName,
            type: transformation.type,
            options: transformation.options,
            outputFormat: transformation.outputFormat,
            outputSize: transformation.outputSize
        }
    });

    return {
        id: transformation._id,
        type: transformation.type,
        format: transformation.outputFormat,
        size: transformation.outputSize,
        status: transformation.status,
        createdAt: transformation.createdAt
    };
};

// Resize an image
export const resizeImage = async (req, res) => {
    const { objectId } = req.params;
    const { width, height } = req.body;

    validateDimensions(width, height);

    const object = await getUserImage(objectId, req.user._id);

    const transformation = await createTransformation(
        object,
        req.user._id,
        "resize",
        { width, height }
    );

    try {
        const storedFile = await validateStoragePath(object.storagePath);

        const imageBuffer = await sharp(storedFile.path)
            .resize({
                width,
                height,
                fit: "inside",
                withoutEnlargement: true
            })
            .toBuffer();

        const result = await saveTransformedImage(
            object,
            transformation,
            imageBuffer,
            "webp"
        );

        res.status(200).json({
            success: true,
            message: "Image resized successfully",
            transformation: result
        });

    } catch (error) {
        transformation.status = "failed";
        transformation.errorMessage = error.message;
        await transformation.save();

        throw error;
    }
};

// Compress an image
export const compressImage = async (req, res) => {
    const { objectId } = req.params;
    const { quality = 75 } = req.body;

    if (!Number.isInteger(quality) || quality < 1 || quality > 100) {
        throw new ApiError(400, "Quality must be between 1 and 100");
    }

    const object = await getUserImage(objectId, req.user._id);

    const transformation = await createTransformation(
        object,
        req.user._id,
        "compress",
        { quality }
    );

    try {
        const storedFile = await validateStoragePath(object.storagePath);

        const imageBuffer = await sharp(storedFile.path)
            .webp({ quality })
            .toBuffer();

        const result = await saveTransformedImage(
            object,
            transformation,
            imageBuffer,
            "webp"
        );

        res.status(200).json({
            success: true,
            message: "Image compressed successfully",
            transformation: result
        });

    } catch (error) {
        transformation.status = "failed";
        transformation.errorMessage = error.message;
        await transformation.save();

        throw error;
    }
};

// Convert an image to another format
export const convertImage = async (req, res) => {
    const { objectId } = req.params;
    const { format = "webp", quality = 80 } = req.body;

    if (!supportedFormats.includes(format)) {
        throw new ApiError(
            400,
            "Supported formats are jpeg, png, webp and avif"
        );
    }

    if (!Number.isInteger(quality) || quality < 1 || quality > 100) {
        throw new ApiError(400, "Quality must be between 1 and 100");
    }

    const object = await getUserImage(objectId, req.user._id);

    const transformation = await createTransformation(
        object,
        req.user._id,
        "convert",
        { format, quality }
    );

    try {
        const storedFile = await validateStoragePath(object.storagePath);

        const imageBuffer = await sharp(storedFile.path)
            .toFormat(format, { quality })
            .toBuffer();

        const result = await saveTransformedImage(
            object,
            transformation,
            imageBuffer,
            format
        );

        res.status(200).json({
            success: true,
            message: "Image converted successfully",
            transformation: result
        });

    } catch (error) {
        transformation.status = "failed";
        transformation.errorMessage = error.message;
        await transformation.save();

        throw error;
    }
};

// Crop an image
export const cropImage = async (req, res) => {
    const { objectId } = req.params;
    const { width, height } = req.body;

    validateDimensions(width, height);

    if (!width || !height) {
        throw new ApiError(400, "Width and height are both required for cropping");
    }

    const object = await getUserImage(objectId, req.user._id);

    const transformation = await createTransformation(
        object,
        req.user._id,
        "crop",
        { width, height }
    );

    try {
        const storedFile = await validateStoragePath(object.storagePath);

        const imageBuffer = await sharp(storedFile.path)
            .resize(width, height, {
                fit: "cover",
                position: "centre"
            })
            .webp({ quality: 80 })
            .toBuffer();

        const result = await saveTransformedImage(
            object,
            transformation,
            imageBuffer,
            "webp"
        );

        res.status(200).json({
            success: true,
            message: "Image cropped successfully",
            transformation: result
        });

    } catch (error) {
        transformation.status = "failed";
        transformation.errorMessage = error.message;
        await transformation.save();

        throw error;
    }
};

// Generate a thumbnail
export const generateThumbnail = async (req, res) => {
    const { objectId } = req.params;
    const { width = 300, height = 300 } = req.body;

    validateDimensions(width, height);

    const object = await getUserImage(objectId, req.user._id);

    const transformation = await createTransformation(
        object,
        req.user._id,
        "thumbnail",
        { width, height }
    );

    try {
        const storedFile = await validateStoragePath(object.storagePath);

        const imageBuffer = await sharp(storedFile.path)
            .resize(width, height, {
                fit: "cover"
            })
            .webp({ quality: 75 })
            .toBuffer();

        const result = await saveTransformedImage(
            object,
            transformation,
            imageBuffer,
            "webp"
        );

        res.status(200).json({
            success: true,
            message: "Thumbnail generated successfully",
            transformation: result
        });

    } catch (error) {
        transformation.status = "failed";
        transformation.errorMessage = error.message;
        await transformation.save();

        throw error;
    }
};

// Get transformation history
export const getTransformationHistory = async (req, res) => {
    const transformations = await Transformation.find({
        user: req.user._id
    })
        .select("-outputPath")
        .populate("object", "originalName mimeType")
        .sort({ createdAt: -1 });

    res.status(200).json({
        success: true,
        count: transformations.length,
        transformations
    });
};
