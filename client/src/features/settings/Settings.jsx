
import { useEffect, useState } from "react";
import {
    User,
    Mail,
    ShieldCheck,
    Lock,
    Save,
    RefreshCw
} from "lucide-react";
import toast from "react-hot-toast";

import settingsService from "./settingsService";

export default function Settings() {
    const [profile, setProfile] = useState(null);
    const [name, setName] = useState("");
    const [avatar, setAvatar] = useState("");
    const [loading, setLoading] = useState(true);
    const [savingProfile, setSavingProfile] = useState(false);
    const [changingPassword, setChangingPassword] = useState(false);

    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const fetchProfile = async () => {
        try {
            setLoading(true);

            const response = await settingsService.getProfile();

            setProfile(response.user);
            setName(response.user.name || "");
            setAvatar(response.user.avatar || "");
        } catch (error) {
            toast.error(
                error.response?.data?.message || "Failed to load profile"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProfile();
    }, []);

    const handleProfileUpdate = async (e) => {
        e.preventDefault();

        try {
            setSavingProfile(true);

            const response = await settingsService.updateProfile({
                name,
                avatar
            });

            setProfile(response.user);
            setName(response.user.name || "");
            setAvatar(response.user.avatar || "");

            toast.success(response.message || "Profile updated successfully");
        } catch (error) {
            toast.error(
                error.response?.data?.message || "Failed to update profile"
            );
        } finally {
            setSavingProfile(false);
        }
    };

    const handlePasswordChange = async (e) => {
        e.preventDefault();

        if (newPassword !== confirmPassword) {
            toast.error("New passwords do not match");
            return;
        }

        if (newPassword.length < 8 || newPassword.length > 64) {
            toast.error("Password must contain 8 to 64 characters");
            return;
        }

        try {
            setChangingPassword(true);

            const response = await settingsService.changePassword({
                currentPassword,
                newPassword
            });

            toast.success(response.message || "Password changed successfully");

            setCurrentPassword("");
            setNewPassword("");
            setConfirmPassword("");
        } catch (error) {
            toast.error(
                error.response?.data?.message || "Failed to change password"
            );
        } finally {
            setChangingPassword(false);
        }
    };

    if (loading) {
        return (
            <div className="flex min-h-64 items-center justify-center">
                <p className="text-slate-500">Loading settings...</p>
            </div>
        );
    }

    if (!profile) {
        return (
            <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
                <p className="text-slate-600">Unable to load account settings.</p>

                <button
                    onClick={fetchProfile}
                    className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700"
                >
                    Try Again
                </button>
            </div>
        );
    }

    return (
        <div className="max-w-4xl space-y-8">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">
                        Settings
                    </h1>

                    <p className="mt-1 text-sm text-slate-500">
                        Manage your profile and account security.
                    </p>
                </div>

                <button
                    onClick={fetchProfile}
                    className="flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                    <RefreshCw size={16} />
                    Refresh
                </button>
            </div>

            <section className="rounded-xl border border-slate-200 bg-white p-6">
                <div className="mb-6 flex items-center gap-3">
                    <div className="rounded-lg bg-blue-50 p-3">
                        <User className="text-blue-600" size={22} />
                    </div>

                    <div>
                        <h2 className="font-semibold text-slate-800">
                            Profile Information
                        </h2>

                        <p className="text-sm text-slate-500">
                            Update your account details.
                        </p>
                    </div>
                </div>

                <form onSubmit={handleProfileUpdate} className="space-y-5">
                    <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                            Full Name
                        </label>

                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            minLength={2}
                            maxLength={50}
                            required
                            className="w-full rounded-lg border border-slate-200 px-4 py-3 outline-none focus:border-blue-500"
                        />
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                            Avatar URL
                        </label>

                        <input
                            type="url"
                            value={avatar}
                            onChange={(e) => setAvatar(e.target.value)}
                            placeholder="https://example.com/avatar.png"
                            className="w-full rounded-lg border border-slate-200 px-4 py-3 outline-none focus:border-blue-500"
                        />

                        <p className="mt-1 text-xs text-slate-500">
                            Optional image URL for your profile.
                        </p>
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                            Email Address
                        </label>

                        <input
                            type="email"
                            value={profile.email}
                            disabled
                            className="w-full cursor-not-allowed rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-slate-500"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={savingProfile}
                        className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
                    >
                        <Save size={17} />
                        {savingProfile ? "Saving..." : "Save Profile"}
                    </button>
                </form>
            </section>

            <section className="rounded-xl border border-slate-200 bg-white p-6">
                <div className="mb-6 flex items-center gap-3">
                    <div className="rounded-lg bg-amber-50 p-3">
                        <Lock className="text-amber-600" size={22} />
                    </div>

                    <div>
                        <h2 className="font-semibold text-slate-800">
                            Change Password
                        </h2>

                        <p className="text-sm text-slate-500">
                            Update your account password.
                        </p>
                    </div>
                </div>

                <form onSubmit={handlePasswordChange} className="space-y-5">
                    <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                            Current Password
                        </label>

                        <input
                            type="password"
                            value={currentPassword}
                            onChange={(e) => setCurrentPassword(e.target.value)}
                            required
                            autoComplete="current-password"
                            className="w-full rounded-lg border border-slate-200 px-4 py-3 outline-none focus:border-blue-500"
                        />
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                            New Password
                        </label>

                        <input
                            type="password"
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            minLength={8}
                            maxLength={64}
                            required
                            autoComplete="new-password"
                            className="w-full rounded-lg border border-slate-200 px-4 py-3 outline-none focus:border-blue-500"
                        />
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                            Confirm New Password
                        </label>

                        <input
                            type="password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            minLength={8}
                            maxLength={64}
                            required
                            autoComplete="new-password"
                            className="w-full rounded-lg border border-slate-200 px-4 py-3 outline-none focus:border-blue-500"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={changingPassword}
                        className="flex items-center gap-2 rounded-lg bg-slate-800 px-5 py-3 text-sm font-medium text-white hover:bg-slate-900 disabled:opacity-60"
                    >
                        <Lock size={17} />
                        {changingPassword ? "Updating..." : "Change Password"}
                    </button>
                </form>
            </section>

            <section className="rounded-xl border border-slate-200 bg-white p-6">
                <h2 className="mb-5 font-semibold text-slate-800">
                    Account Information
                </h2>

                <div className="space-y-4">
                    <div className="flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                            <Mail size={19} className="text-slate-400" />
                            <span className="text-sm text-slate-600">
                                Email Verification
                            </span>
                        </div>

                        <span className={`text-sm font-medium ${
                            profile.isEmailVerified
                                ? "text-green-600"
                                : "text-amber-600"
                        }`}>
                            {profile.isEmailVerified ? "Verified" : "Not verified"}
                        </span>
                    </div>

                    <div className="flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                            <ShieldCheck size={19} className="text-slate-400" />
                            <span className="text-sm text-slate-600">
                                Account Role
                            </span>
                        </div>

                        <span className="text-sm font-medium capitalize text-slate-800">
                            {profile.role}
                        </span>
                    </div>
                </div>
            </section>
        </div>
    );
}
