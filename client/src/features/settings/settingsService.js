
import api from "../../services/api";

const getProfile = async () => {
    const response = await api.get("/auth/me");
    return response.data;
};

const updateProfile = async (profileData) => {
    const response = await api.patch("/auth/profile", profileData);
    return response.data;
};

const changePassword = async (passwordData) => {
    const response = await api.patch("/auth/change-password", passwordData);
    return response.data;
};

const settingsService = {
    getProfile,
    updateProfile,
    changePassword
};

export default settingsService;
