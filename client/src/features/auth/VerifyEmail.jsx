
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Database, Mail } from "lucide-react";
import toast from "react-hot-toast";
import authService from "./authService";

export default function VerifyEmail() {
    const location = useLocation();
    const navigate = useNavigate();

    const [email, setEmail] = useState(location.state?.email || "");
    const [otp, setOtp] = useState("");
    const [loading, setLoading] = useState(false);
    const [resending, setResending] = useState(false);
    const [error, setError] = useState("");

    const handleVerify = async (event) => {
        event.preventDefault();

        try {
            setLoading(true);
            setError("");

            const response = await authService.verifyEmail({
                email: email.trim(),
                otp: otp.trim()
            });

            toast.success(response.message || "Email verified successfully");
            navigate("/login");
        } catch (error) {
            const message =
                error.response?.data?.message || "Email verification failed";

            setError(message);
            toast.error(message);
        } finally {
            setLoading(false);
        }
    };

    const handleResend = async () => {
        try {
            setResending(true);
            setError("");

            const response = await authService.resendVerification(email.trim());

            toast.success(response.message || "Verification code sent");
        } catch (error) {
            const message =
                error.response?.data?.message || "Could not resend verification code";

            setError(message);
            toast.error(message);
        } finally {
            setResending(false);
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
                        Verify Your Email
                    </h1>

                    <p className="mt-2 text-sm text-slate-500">
                        Enter the verification code sent to your email.
                    </p>
                </div>

                <form onSubmit={handleVerify} className="space-y-5">
                    <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                            Email Address
                        </label>

                        <div className="flex items-center rounded-lg border border-slate-300 px-3 focus-within:border-blue-500">
                            <Mail size={18} className="text-slate-400" />

                            <input
                                type="email"
                                value={email}
                                onChange={(event) => setEmail(event.target.value)}
                                placeholder="Enter your email"
                                required
                                className="w-full bg-transparent px-3 py-3 text-sm outline-none"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                            Verification Code
                        </label>

                        <input
                            type="text"
                            value={otp}
                            onChange={(event) =>
                                setOtp(event.target.value.replace(/\D/g, "").slice(0, 6))
                            }
                            placeholder="Enter OTP"
                            maxLength={6}
                            required
                            className="w-full rounded-lg border border-slate-300 px-4 py-3 text-center text-lg tracking-[0.5em] outline-none focus:border-blue-500"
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
                        {loading ? "Verifying..." : "Verify Email"}
                    </button>
                </form>

                <button
                    type="button"
                    onClick={handleResend}
                    disabled={resending || !email.trim()}
                    className="mt-5 w-full text-sm font-semibold text-blue-600 hover:text-blue-700 disabled:opacity-50"
                >
                    {resending ? "Sending..." : "Resend Verification Code"}
                </button>

                <p className="mt-6 text-center text-sm text-slate-500">
                    Already verified?{" "}
                    <Link
                        to="/login"
                        className="font-semibold text-blue-600 hover:text-blue-700"
                    >
                        Sign In
                    </Link>
                </p>
            </div>
        </div>
    );
}
