
import api from "../../services/api";

// Resize an image
const resizeImage = async (objectId, data) => {
    const response = await api.post(
        `/transformations/${objectId}/resize`,
        data
    );

    return response.data;
};

// Compress an image
const compressImage = async (objectId, data) => {
    const response = await api.post(
        `/transformations/${objectId}/compress`,
        data
    );

    return response.data;
};

// Convert image format
const convertImage = async (objectId, data) => {
    const response = await api.post(
        `/transformations/${objectId}/convert`,
        data
    );

    return response.data;
};

// Crop an image
const cropImage = async (objectId, data) => {
    const response = await api.post(
        `/transformations/${objectId}/crop`,
        data
    );

    return response.data;
};

// Generate thumbnail
const generateThumbnail = async (objectId, data = {}) => {
    const response = await api.post(
        `/transformations/${objectId}/thumbnail`,
        data
    );

    return response.data;
};

// Get transformation history
const getHistory = async (objectId) => {
    const response = await api.get(
        `/transformations/${objectId}/history`
    );

    return response.data;
};

// Get transformed image as a Blob
const getTransformedImage = async (objectId, transformationId) => {
    const response = await api.get(
        `/delivery/private/${objectId}/transformations/${transformationId}`,
        {
            responseType: "blob"
        }
    );

    return response.data;
};

const mediaService = {
    resizeImage,
    compressImage,
    convertImage,
    cropImage,
    generateThumbnail,
    getHistory,
    getTransformedImage
};

export default mediaService;
