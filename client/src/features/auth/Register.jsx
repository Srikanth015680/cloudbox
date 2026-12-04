
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    Database,
    User,
    Mail,
    Lock,
    Eye,
    EyeOff,
    Code
} from "lucide-react";
import toast from "react-hot-toast";
import authService from "./authService";

export default function Register() {
    const navigate = useNavigate();

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [role, setRole] = useState("user");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleRegister = async (event) => {
        event.preventDefault();

        try {
            setLoading(true);
            setError("");

            const response = await authService.register({
                name: name.trim(),
                email: email.trim(),
                password,
                role
            });

            toast.success(response.message || "Registration successful");

            navigate("/verify-email", {
                state: { email: email.trim() }
            });
        } catch (error) {
            const message =
                error.response?.data?.message || "Registration failed";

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
                        Create CloudBox Account
                    </h1>

                    <p className="mt-2 text-sm text-slate-500">
                        Start managing your storage
                    </p>
                </div>

                <form onSubmit={handleRegister} className="space-y-5">
                    <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                            Full Name
                        </label>

                        <div className="flex items-center rounded-lg border border-slate-300 px-3 focus-within:border-blue-500">
                            <User size={18} className="text-slate-400" />

                            <input
                                type="text"
                                value={name}
                                onChange={(event) => setName(event.target.value)}
                                placeholder="Enter your name"
                                minLength={2}
                                maxLength={50}
                                required
                                className="w-full bg-transparent px-3 py-3 text-sm outline-none"
                            />
                        </div>
                    </div>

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
                            Account Type
                        </label>

                        <div className="grid grid-cols-2 gap-3">
                            <button
                                type="button"
                                onClick={() => setRole("user")}
                                className={`flex items-center justify-center gap-2 rounded-lg border p-3 text-sm font-medium transition ${
                                    role === "user"
                                        ? "border-blue-600 bg-blue-50 text-blue-700"
                                        : "border-slate-300 text-slate-600 hover:bg-slate-50"
                                }`}
                            >
                                <User size={18} />
                                User
                            </button>

                            <button
                                type="button"
                                onClick={() => setRole("developer")}
                                className={`flex items-center justify-center gap-2 rounded-lg border p-3 text-sm font-medium transition ${
                                    role === "developer"
                                        ? "border-blue-600 bg-blue-50 text-blue-700"
                                        : "border-slate-300 text-slate-600 hover:bg-slate-50"
                                }`}
                            >
                                <Code size={18} />
                                Developer
                            </button>
                        </div>

                        <p className="mt-2 text-xs text-slate-400">
                            Developers can access API keys and developer tools.
                        </p>
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                            Password
                        </label>

                        <div className="flex items-center rounded-lg border border-slate-300 px-3 focus-within:border-blue-500">
                            <Lock size={18} className="text-slate-400" />

                            <input
                                type={showPassword ? "text" : "password"}
                                value={password}
                                onChange={(event) => setPassword(event.target.value)}
                                placeholder="Create a password"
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

                        <p className="mt-1 text-xs text-slate-400">
                            Password must contain at least 8 characters.
                        </p>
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
                        {loading ? "Creating Account..." : "Create Account"}
                    </button>
                </form>

                <p className="mt-6 text-center text-sm text-slate-500">
                    Already have an account?{" "}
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
