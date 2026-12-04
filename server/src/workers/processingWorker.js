
import fs from "fs/promises";
import path from "path";
import sharp from "sharp";
import { v4 as uuidv4 } from "uuid";
import { Worker } from "bullmq";

import redis from "../config/redis.js";
import storagePaths from "../config/storage.js";

import ProcessingJob from "../models/ProcessingJob.js";
import ObjectModel from "../models/Object.js";
import Transformation from "../models/Transformation.js";
import Bucket from "../models/Bucket.js";
import Usage from "../models/Usage.js";

// Supported output formats
const supportedFormats = ["jpeg", "png", "webp", "avif"];

// Validate image dimensions
const validateDimensions = (width, height) => {
    if (
        width !== undefined &&
        (!Number.isInteger(width) || width < 1 || width > 5000)
    ) {
        throw new Error("Width must be between 1 and 5000");
    }

    if (
        height !== undefined &&
        (!Number.isInteger(height) || height < 1 || height > 5000)
    ) {
        throw new Error("Height must be between 1 and 5000");
    }

    if (!width && !height) {
        throw new Error("Width or height is required");
    }
};

// Process an image
const processImage = async (object, type, options) => {
    let image = sharp(object.storagePath);
    let format = "webp";

    switch (type) {
        case "image_resize": {
            const { width, height } = options;

            validateDimensions(width, height);

            image = image.resize({
                width,
                height,
                fit: "inside",
                withoutEnlargement: true
            });

            break;
        }

        case "image_compress": {
            const { quality = 75 } = options;

            if (!Number.isInteger(quality) || quality < 1 || quality > 100) {
                throw new Error("Quality must be between 1 and 100");
            }

            image = image.webp({ quality });

            break;
        }

        case "image_convert": {
            const {
                format: requestedFormat = "webp",
                quality = 80
            } = options;

            if (!supportedFormats.includes(requestedFormat)) {
                throw new Error("Unsupported image format");
            }

            if (!Number.isInteger(quality) || quality < 1 || quality > 100) {
                throw new Error("Quality must be between 1 and 100");
            }

            format = requestedFormat;
            image = image.toFormat(format, { quality });

            break;
        }

        case "thumbnail": {
            const { width = 300, height = 300 } = options;

            validateDimensions(width, height);

            image = image
                .resize(width, height, {
                    fit: "cover"
                })
                .webp({ quality: 75 });

            break;
        }

        default:
            throw new Error("Unsupported image processing type");
    }

    return {
        buffer: await image.toBuffer(),
        format
    };
};

// Start the background worker
const startProcessingWorker = () => {
    const worker = new Worker(
        "processing",
        async (queueJob) => {
            const { processingJobId } = queueJob.data;

            const processingJob = await ProcessingJob.findById(
                processingJobId
            );

            if (!processingJob) {
                throw new Error("Processing job not found");
            }

            // Ignore cancelled jobs
            if (processingJob.status === "cancelled") {
                return {
                    message: "Job was cancelled"
                };
            }

            // Find the image
            const object = await ObjectModel.findOne({
                _id: processingJob.object,
                owner: processingJob.user,
                status: "ready",
                fileType: "image"
            });

            if (!object) {
                throw new Error("Image file not found");
            }

            // Claim the job without overwriting cancellation
            const activeJob = await ProcessingJob.findOneAndUpdate(
                {
                    _id: processingJob._id,
                    status: { $in: ["pending", "processing"] }
                },
                {
                    $set: {
                        status: "processing",
                        attempts: queueJob.attemptsMade + 1,
                        startedAt: processingJob.startedAt || new Date()
                    }
                },
                { new: true }
            );

            if (!activeJob) {
                return {
                    message: "Job was cancelled or is no longer available"
                };
            }

            let transformation;
            let outputPath = "";
            let outputSize = 0;

            let bucketUpdated = false;
            let usageUpdated = false;

            try {
                // Create transformation record
                const transformationTypes = {
                    image_resize: "resize",
                    image_compress: "compress",
                    image_convert: "convert",
                    thumbnail: "thumbnail"
                };

                transformation = await Transformation.create({
                    object: object._id,
                    user: processingJob.user,
                    type: transformationTypes[processingJob.type],
                    options: processingJob.options,
                    status: "processing"
                });

                // Process the image
                const result = await processImage(
                    object,
                    processingJob.type,
                    processingJob.options
                );

                // Create output folder
                const outputFolder = path.join(
                    storagePaths.objects,
                    object.bucket.toString(),
                    "transformations"
                );

                await fs.mkdir(outputFolder, {
                    recursive: true
                });

                // Save transformed image
                const fileName = `${uuidv4()}.${result.format}`;

                outputPath = path.join(outputFolder, fileName);

                await fs.writeFile(outputPath, result.buffer, {
                    flag: "wx"
                });

                const fileStats = await fs.stat(outputPath);
                outputSize = fileStats.size;

                // Get or create usage information
                const usage = await Usage.findOneAndUpdate(
                    {
                        user: processingJob.user
                    },
                    {
                        $setOnInsert: {
                            user: processingJob.user
                        }
                    },
                    {
                        new: true,
                        upsert: true,
                        setDefaultsOnInsert: true
                    }
                );

                // Check storage limit
                if (
                    usage.storageUsed + outputSize >
                    usage.storageLimit
                ) {
                    throw new Error("Storage limit exceeded");
                }

                // Increase bucket storage
                const updatedBucket = await Bucket.findOneAndUpdate(
                    {
                        _id: object.bucket,
                        owner: processingJob.user
                    },
                    {
                        $inc: {
                            storageUsed: outputSize
                        }
                    },
                    {
                        new: true
                    }
                );

                if (!updatedBucket) {
                    throw new Error("Bucket not found");
                }

                bucketUpdated = true;

                // Increase user storage and transformation count
                const updatedUsage = await Usage.findOneAndUpdate(
                    {
                        _id: usage._id,
                        storageUsed: {
                            $lte: usage.storageLimit - outputSize
                        }
                    },
                    {
                        $inc: {
                            storageUsed: outputSize,
                            totalTransformations: 1
                        }
                    },
                    {
                        new: true
                    }
                );

                if (!updatedUsage) {
                    throw new Error("Storage limit exceeded");
                }

                usageUpdated = true;

                // Update transformation record
                transformation.outputPath = outputPath;
                transformation.outputFormat = result.format;
                transformation.outputSize = outputSize;
                transformation.status = "completed";

                await transformation.save();

                // Update processing job only if it was not cancelled
                const completedJob = await ProcessingJob.findOneAndUpdate(
                    {
                        _id: processingJob._id,
                        status: "processing"
                    },
                    {
                        $set: {
                            status: "completed",
                            completedAt: new Date(),
                            errorMessage: ""
                        }
                    },
                    { new: true }
                );

                if (!completedJob) {
                    throw new Error("Processing job is no longer active");
                }

                return {
                    transformationId: transformation._id,
                    outputFormat: result.format,
                    outputSize
                };

            } catch (error) {
                // Roll back user usage
                if (usageUpdated) {
                    await Usage.findOneAndUpdate(
                        {
                            user: processingJob.user
                        },
                        {
                            $inc: {
                                storageUsed: -outputSize,
                                totalTransformations: -1
                            }
                        }
                    );
                }

                // Roll back bucket storage
                if (bucketUpdated) {
                    await Bucket.findOneAndUpdate(
                        {
                            _id: object.bucket,
                            owner: processingJob.user
                        },
                        {
                            $inc: {
                                storageUsed: -outputSize
                            }
                        }
                    );
                }

                // Remove generated file
                if (outputPath) {
                    await fs.unlink(outputPath).catch(() => {});
                }

                // Mark transformation as failed
                if (transformation) {
                    transformation.status = "failed";
                    transformation.outputPath = "";
                    transformation.outputSize = 0;
                    transformation.errorMessage = error.message;

                    await transformation.save();
                }

                throw error;
            }
        },
        {
            connection: redis,
            concurrency: 2
        }
    );

    worker.on("completed", (job, result) => {
        console.log(
            `Processing job ${job.id} completed successfully`,
            result
        );
    });

    worker.on("failed", async (job, error) => {
        console.error(
            `Processing job ${job?.id} failed:`,
            error.message
        );

        if (!job) {
            return;
        }

        const maxAttempts = job.opts.attempts || 1;

        if (job.attemptsMade >= maxAttempts) {
            await ProcessingJob.findOneAndUpdate(
                {
                    _id: job.data.processingJobId,
                    status: { $ne: "cancelled" }
                },
                {
                    $set: {
                        status: "failed",
                        errorMessage: error.message,
                        completedAt: new Date()
                    }
                }
            );
        }
    });

    worker.on("error", (error) => {
        console.error("Processing worker error:", error.message);
    });

    console.log("CloudBox processing worker started");

    return worker;
};

export default startProcessingWorker;
