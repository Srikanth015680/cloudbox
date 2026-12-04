
import api from "../../services/api";

const register = async (registerData) => {
    const response = await api.post("/auth/register", registerData);
    return response.data;
};

const verifyEmail = async (verificationData) => {
    const response = await api.post("/auth/verify-email", verificationData);
    return response.data;
};

const resendVerification = async (email) => {
    const response = await api.post("/auth/resend-verification", { email });
    return response.data;
};

const login = async (loginData) => {
    const response = await api.post("/auth/login", loginData);
    return response.data;
};

const getMe = async () => {
    const response = await api.get("/auth/me");
    return response.data;
};

const logout = async () => {
    const response = await api.post("/auth/logout");
    return response.data;
};

const forgotPassword = async (email) => {
    const response = await api.post("/auth/forgot-password", { email });
    return response.data;
};

const resetPassword = async (resetData) => {
    const response = await api.post("/auth/reset-password", resetData);
    return response.data;
};

const authService = {
    register,
    verifyEmail,
    resendVerification,
    login,
    getMe,
    logout,
    forgotPassword,
    resetPassword
};

export default authService;
