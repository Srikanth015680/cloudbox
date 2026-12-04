
import { v4 as uuidv4 } from "uuid";

import Project from "../models/Project.js";
import Bucket from "../models/Bucket.js";

import ApiError from "../utils/ApiError.js";
import createAuditLog from "../utils/createAuditLog.js";

// Create a project
export const createProject = async (req, res) => {
    const { name, description } = req.body;

    if (!name || !name.trim()) {
        throw new ApiError(400, "Project name is required");
    }

    const projectId = `cb_project_${uuidv4()}`;

    const project = await Project.create({
        owner: req.user._id,
        name: name.trim(),
        description: description || "",
        projectId
    });

    await createAuditLog({
        user: req.user._id,
        action: "project_created",
        description: `Created project: ${project.name}`,
        ipAddress: req.ip,
        userAgent: req.get("user-agent") || "",
        details: {
            projectId: project._id,
            projectName: project.name,
            publicProjectId: project.projectId
        }
    });

    res.status(201).json({
        success: true,
        message: "Project created successfully",
        project
    });
};

// Get all projects belonging to the user
export const getMyProjects = async (req, res) => {
    const projects = await Project.find({
        owner: req.user._id,
        isActive: true
    })
        .populate("buckets", "name storageUsed fileCount")
        .sort({ createdAt: -1 });

    res.status(200).json({
        success: true,
        count: projects.length,
        projects
    });
};

// Get one project
export const getProject = async (req, res) => {
    const project = await Project.findOne({
        _id: req.params.projectId,
        owner: req.user._id
    }).populate("buckets", "name storageUsed fileCount");

    if (!project) {
        throw new ApiError(404, "Project not found");
    }

    res.status(200).json({
        success: true,
        project
    });
};

// Update project details
export const updateProject = async (req, res) => {
    const project = await Project.findOne({
        _id: req.params.projectId,
        owner: req.user._id
    });

    if (!project) {
        throw new ApiError(404, "Project not found");
    }

    const { name, description } = req.body;

    const previousName = project.name;
    const previousDescription = project.description;

    if (name !== undefined) {
        if (!name.trim()) {
            throw new ApiError(400, "Project name cannot be empty");
        }

        project.name = name.trim();
    }

    if (description !== undefined) {
        project.description = description;
    }

    await project.save();

    await createAuditLog({
        user: req.user._id,
        action: "project_updated",
        description: `Updated project: ${project.name}`,
        ipAddress: req.ip,
        userAgent: req.get("user-agent") || "",
        details: {
            projectId: project._id,
            projectName: project.name,
            previousName,
            newName: project.name,
            previousDescription,
            newDescription: project.description
        }
    });

    res.status(200).json({
        success: true,
        message: "Project updated successfully",
        project
    });
};

// Delete a project
export const deleteProject = async (req, res) => {
    const project = await Project.findOne({
        _id: req.params.projectId,
        owner: req.user._id
    });

    if (!project) {
        throw new ApiError(404, "Project not found");
    }

    await Project.deleteOne({
        _id: project._id
    });

    await createAuditLog({
        user: req.user._id,
        action: "project_deleted",
        description: `Deleted project: ${project.name}`,
        ipAddress: req.ip,
        userAgent: req.get("user-agent") || "",
        details: {
            projectId: project._id,
            projectName: project.name,
            publicProjectId: project.projectId
        }
    });

    res.status(200).json({
        success: true,
        message: "Project deleted successfully"
    });
};

// Add a bucket to a project
export const addBucketToProject = async (req, res) => {
    const { projectId, bucketId } = req.params;

    const project = await Project.findOne({
        _id: projectId,
        owner: req.user._id
    });

    if (!project) {
        throw new ApiError(404, "Project not found");
    }

    const bucket = await Bucket.findOne({
        _id: bucketId,
        owner: req.user._id
    });

    if (!bucket) {
        throw new ApiError(404, "Bucket not found");
    }

    if (project.buckets.some((id) => id.toString() === bucket._id.toString())) {
        throw new ApiError(409, "Bucket is already in this project");
    }

    project.buckets.push(bucket._id);
    await project.save();

    await createAuditLog({
        user: req.user._id,
        action: "project_bucket_added",
        description: `Added bucket ${bucket.name} to project ${project.name}`,
        ipAddress: req.ip,
        userAgent: req.get("user-agent") || "",
        details: {
            projectId: project._id,
            projectName: project.name,
            bucketId: bucket._id,
            bucketName: bucket.name
        }
    });

    res.status(200).json({
        success: true,
        message: "Bucket added to project successfully",
        project
    });
};

// Remove a bucket from a project
export const removeBucketFromProject = async (req, res) => {
    const { projectId, bucketId } = req.params;

    const project = await Project.findOne({
        _id: projectId,
        owner: req.user._id
    });

    if (!project) {
        throw new ApiError(404, "Project not found");
    }

    const bucketExists = project.buckets.some(
        (id) => id.toString() === bucketId
    );

    if (!bucketExists) {
        throw new ApiError(404, "Bucket is not part of this project");
    }

    const bucket = await Bucket.findOne({
        _id: bucketId,
        owner: req.user._id
    });

    project.buckets = project.buckets.filter(
        (id) => id.toString() !== bucketId
    );

    await project.save();

    await createAuditLog({
        user: req.user._id,
        action: "project_bucket_removed",
        description: `Removed bucket ${bucket?.name || bucketId} from project ${project.name}`,
        ipAddress: req.ip,
        userAgent: req.get("user-agent") || "",
        details: {
            projectId: project._id,
            projectName: project.name,
            bucketId,
            bucketName: bucket?.name || ""
        }
    });

    res.status(200).json({
        success: true,
        message: "Bucket removed from project successfully",
        project
    });
};
