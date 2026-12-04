
import api from "../../services/api";

// Get all API keys
const getAPIKeys = async () => {
    const response = await api.get("/api-keys");
    return response.data;
};

// Create an API key
const createAPIKey = async (keyData) => {
    const response = await api.post("/api-keys", keyData);
    return response.data;
};

// Update API key permissions
const updateAPIKeyPermissions = async (keyId, permissions) => {
    const response = await api.patch(
        `/api-keys/${keyId}/permissions`,
        { permissions }
    );

    return response.data;
};

// Delete an API key
const deleteAPIKey = async (keyId) => {
    const response = await api.delete(`/api-keys/${keyId}`);
    return response.data;
};

const developerService = {
    getAPIKeys,
    createAPIKey,
    updateAPIKeyPermissions,
    deleteAPIKey
};

export default developerService;
