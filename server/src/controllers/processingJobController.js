
import ProcessingJob from "../models/ProcessingJob.js";
import ObjectModel from "../models/Object.js";
import processingQueue from "../queues/processingQueue.js";

import ApiError from "../utils/ApiError.js";
import createAuditLog from "../utils/createAuditLog.js";

// Create a processing job
export const createProcessingJob = async (req, res) => {
    const { objectId, type, options = {} } = req.body;

    const allowedTypes = [
        "image_resize",
        "image_compress",
        "image_convert",
        "thumbnail"
    ];

    if (!objectId || !type) {
        throw new ApiError(400, "Object ID and job type are required");
    }

    if (!allowedTypes.includes(type)) {
        throw new ApiError(400, "Invalid or unsupported processing job type");
    }

    if (
        !options ||
        typeof options !== "object" ||
        Array.isArray(options)
    ) {
        throw new ApiError(400, "Processing options must be an object");
    }

    // Find the image and check ownership
    const object = await ObjectModel.findOne({
        _id: objectId,
        owner: req.user._id,
        status: "ready",
        fileType: "image"
    });

    if (!object) {
        throw new ApiError(404, "Image file not found");
    }

    // Create the database job
    const job = await ProcessingJob.create({
        user: req.user._id,
        object: object._id,
        type,
        options,
        status: "pending"
    });

    try {
        // Add the job to BullMQ
        const queueJob = await processingQueue.add(
            "process-image",
            {
                processingJobId: job._id.toString()
            },
            {
                jobId: `processing-${job._id}`,
                attempts: 3,
                backoff: {
                    type: "exponential",
                    delay: 1000
                },
                removeOnComplete: false,
                removeOnFail: false
            }
        );

        job.queueJobId = queueJob.id;

        await job.save();

    } catch (error) {
        job.status = "failed";
        job.errorMessage = "Unable to add job to processing queue";
        job.completedAt = new Date();

        await job.save();

        await createAuditLog({
            user: req.user._id,
            action: "processing_job_failed",
            description: "Failed to add image processing job to queue",
            success: false,
            details: {
                processingJobId: job._id,
                objectId: object._id,
                type,
                error: error.message
            }
        });

        throw new ApiError(
            500,
            "Unable to add processing job to queue"
        );
    }

    // Record successful job creation
    await createAuditLog({
        user: req.user._id,
        action: "processing_job_created",
        description: `Created processing job: ${type}`,
        details: {
            processingJobId: job._id,
            objectId: object._id,
            type,
            options,
            queueJobId: job.queueJobId
        }
    });

    res.status(201).json({
        success: true,
        message: "Processing job added to queue successfully",
        job
    });
};

// Get all processing jobs
export const getMyProcessingJobs = async (req, res) => {
    const jobs = await ProcessingJob.find({
        user: req.user._id
    })
        .populate("object", "originalName mimeType size")
        .sort({ createdAt: -1 });

    res.status(200).json({
        success: true,
        count: jobs.length,
        jobs
    });
};

// Get one processing job
export const getProcessingJob = async (req, res) => {
    const job = await ProcessingJob.findOne({
        _id: req.params.jobId,
        user: req.user._id
    }).populate("object", "originalName mimeType size");

    if (!job) {
        throw new ApiError(404, "Processing job not found");
    }

    res.status(200).json({
        success: true,
        job
    });
};

// Cancel a pending job
export const cancelProcessingJob = async (req, res) => {
    const job = await ProcessingJob.findOne({
        _id: req.params.jobId,
        user: req.user._id
    });

    if (!job) {
        throw new ApiError(404, "Processing job not found");
    }

    if (job.status !== "pending") {
        throw new ApiError(
            400,
            "Only pending jobs can be cancelled"
        );
    }

    // Check the BullMQ queue
    if (job.queueJobId) {
        const queueJob = await processingQueue.getJob(job.queueJobId);

        if (queueJob) {
            const state = await queueJob.getState();

            if (state === "active") {
                throw new ApiError(
                    400,
                    "The processing job has already started"
                );
            }

            if (state === "waiting" || state === "delayed" || state === "paused" || state === "waiting-children") {
                try {
                    await queueJob.remove();
                } catch (error) {
                    throw new ApiError(
                        400,
                        "Unable to cancel job because processing has started"
                    );
                }
            }
        }
    }

    // Atomically mark the job as cancelled
    const cancelledJob = await ProcessingJob.findOneAndUpdate(
        {
            _id: job._id,
            user: req.user._id,
            status: "pending"
        },
        {
            $set: {
                status: "cancelled",
                errorMessage: "Job cancelled by user",
                completedAt: new Date()
            }
        },
        {
            new: true
        }
    );

    if (!cancelledJob) {
        throw new ApiError(
            400,
            "The processing job has already started or changed status"
        );
    }

    // Record cancellation
    await createAuditLog({
        user: req.user._id,
        action: "processing_job_cancelled",
        description: "Cancelled an image processing job",
        details: {
            processingJobId: job._id,
            objectId: job.object,
            type: job.type
        }
    });

    res.status(200).json({
        success: true,
        message: "Processing job cancelled successfully",
        job: cancelledJob
    });
};
