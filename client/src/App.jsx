
import { useEffect, useState } from "react";
import { Routes, Route } from "react-router-dom";
import { useDispatch } from "react-redux";

import DashboardLayout from "./layouts/DashboardLayout";
import Dashboard from "./pages/Dashboard";

import Buckets from "./features/buckets/Buckets";
import Files from "./features/files/Files";
import Folders from "./features/folders/Folders";
import Media from "./features/media/Media";
import Developer from "./features/developer/Developer";
import Activity from "./features/activity/Activity";
import Usage from "./features/usage/Usage";
import Subscription from "./features/subscription/Subscription";
import Settings from "./features/settings/Settings";
import Admin from "./features/admin/Admin";

import Login from "./features/auth/Login";
import Register from "./features/auth/Register";
import VerifyEmail from "./features/auth/VerifyEmail";
import ForgotPassword from "./features/auth/ForgotPassword";
import ResetPassword from "./features/auth/ResetPassword";

import ProtectedRoute from "./routes/ProtectedRoute";
import AdminRoute from "./routes/AdminRoute";

import authService from "./features/auth/authService";
import {
    setCredentials,
    clearCredentials
} from "./store/slices/authSlice";

export default function App() {
    const dispatch = useDispatch();
    const [checkingAuth, setCheckingAuth] = useState(true);

    useEffect(() => {
        const checkAuth = async () => {
            try {
                const response = await authService.getMe();
                dispatch(setCredentials(response.user));
            } catch (error) {
                dispatch(clearCredentials());
            } finally {
                setCheckingAuth(false);
            }
        };

        checkAuth();
    }, [dispatch]);

    if (checkingAuth) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-slate-50">
                <p className="text-sm text-slate-500">
                    Checking your session...
                </p>
            </div>
        );
    }

    return (
        <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/verify-email" element={<VerifyEmail />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />

            <Route element={<ProtectedRoute />}>
                <Route element={<DashboardLayout />}>
                    <Route path="/" element={<Dashboard />} />
                    <Route path="/buckets" element={<Buckets />} />
                    <Route path="/files" element={<Files />} />
                    <Route path="/folders" element={<Folders />} />
                    <Route path="/media" element={<Media />} />
                    <Route path="/developer" element={<Developer />} />
                    <Route path="/activity" element={<Activity />} />
                    <Route path="/usage" element={<Usage />} />
                    <Route path="/subscription" element={<Subscription />} />
                    <Route path="/settings" element={<Settings />} />

                    <Route element={<AdminRoute />}>
                        <Route path="/admin" element={<Admin />} />
                    </Route>
                </Route>
            </Route>
        </Routes>
    );
}
