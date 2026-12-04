
import { useState } from "react";
import { Link, useSearchParams, useNavigate } from "react-router-dom";
import { Database, Lock, Eye, EyeOff } from "lucide-react";
import toast from "react-hot-toast";
import authService from "./authService";

export default function ResetPassword() {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();

    const token = searchParams.get("token");

    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleReset = async (event) => {
        event.preventDefault();

        if (password !== confirmPassword) {
            setError("Passwords do not match");
            return;
        }

        try {
            setLoading(true);
            setError("");

            const response = await authService.resetPassword({
                token,
                password
            });

            toast.success(response.message || "Password reset successful");
            navigate("/login");
        } catch (error) {
            const message =
                error.response?.data?.message || "Password reset failed";

            setError(message);
            toast.error(message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex min-h-screen items-center justify-center bg-slate-100 px-4 py-8">
            <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                <div className="mb-8 text-center">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-blue-600 text-white">
                        <Database size={28} />
                    </div>

                    <h1 className="mt-4 text-2xl font-bold text-slate-800">
                        Reset Password
                    </h1>

                    <p className="mt-2 text-sm text-slate-500">
                        Enter your new password below.
                    </p>
                </div>

                {!token ? (
                    <div className="rounded-lg bg-red-50 p-4 text-sm text-red-600">
                        Invalid or missing password reset token. Request a new reset link.
                    </div>
                ) : (
                    <form onSubmit={handleReset} className="space-y-5">
                        <div>
                            <label className="mb-2 block text-sm font-medium text-slate-700">
                                New Password
                            </label>

                            <div className="flex items-center rounded-lg border border-slate-300 px-3 focus-within:border-blue-500">
                                <Lock size={18} className="text-slate-400" />

                                <input
                                    type={showPassword ? "text" : "password"}
                                    value={password}
                                    onChange={(event) => setPassword(event.target.value)}
                                    placeholder="Enter new password"
                                    minLength={8}
                                    required
                                    className="w-full bg-transparent px-3 py-3 text-sm outline-none"
                                />

                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="text-slate-400 hover:text-slate-700"
                                >
                                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-medium text-slate-700">
                                Confirm Password
                            </label>

                            <input
                                type="password"
                                value={confirmPassword}
                                onChange={(event) => setConfirmPassword(event.target.value)}
                                placeholder="Confirm new password"
                                minLength={8}
                                required
                                className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500"
                            />
                        </div>

                        {error && (
                            <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                                {error}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full rounded-lg bg-blue-600 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {loading ? "Resetting..." : "Reset Password"}
                        </button>
                    </form>
                )}

                <p className="mt-6 text-center text-sm text-slate-500">
                    <Link
                        to="/login"
                        className="font-semibold text-blue-600 hover:text-blue-700"
                    >
                        Back to Sign In
                    </Link>
                </p>
            </div>
        </div>
    );
}
