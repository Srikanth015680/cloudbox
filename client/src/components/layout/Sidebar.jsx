
import { NavLink, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import {
    LayoutDashboard,
    Database,
    Files,
    Folder,
    Image,
    Code,
    Activity,
    HardDrive,
    CreditCard,
    Settings,
    LogOut,
    ShieldCheck
} from "lucide-react";

import toast from "react-hot-toast";

import authService from "../../features/auth/authService";
import { clearCredentials } from "../../store/slices/authSlice";

const navItems = [
    { name: "Dashboard", path: "/", icon: LayoutDashboard },
    { name: "Buckets", path: "/buckets", icon: Database },
    { name: "Files", path: "/files", icon: Files },
    { name: "Folders", path: "/folders", icon: Folder },
    { name: "Media", path: "/media", icon: Image },
    { name: "Developer", path: "/developer", icon: Code },
    { name: "Activity", path: "/activity", icon: Activity },
    { name: "Usage", path: "/usage", icon: HardDrive },
    { name: "Subscription & Plans", path: "/subscription", icon: CreditCard },
    { name: "Settings", path: "/settings", icon: Settings }
];

export default function Sidebar({ onNavigate }) {
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const user = useSelector((state) => state.auth.user);

    const handleLogout = async () => {
        try {
            await authService.logout();

            dispatch(clearCredentials());
            toast.success("Logged out successfully");
            navigate("/login", { replace: true });

            onNavigate?.();
        } catch (error) {
            toast.error(
                error.response?.data?.message || "Logout failed"
            );
        }
    };

    const visibleNavItems = [
        ...navItems,
        ...(user?.role === "admin"
            ? [{ name: "Admin", path: "/admin", icon: ShieldCheck }]
            : [])
    ];

    return (
        <aside className="flex h-screen w-64 flex-col border-r border-slate-200 bg-white">

            {/* Logo */}
            <div className="flex h-20 shrink-0 items-center gap-3 border-b border-slate-200 px-6">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white">
                    <Database size={22} />
                </div>

                <span className="text-xl font-bold text-slate-800">
                    CloudBox
                </span>
            </div>

            {/* Navigation */}
            <nav className="flex-1 space-y-1 overflow-y-auto p-4">
                {visibleNavItems.map((item) => {
                    const Icon = item.icon;

                    return (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            end={item.path === "/"}
                            onClick={onNavigate}
                            className={({ isActive }) =>
                                `flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition ${
                                    isActive
                                        ? "bg-blue-50 text-blue-600"
                                        : "text-slate-600 hover:bg-slate-100"
                                }`
                            }
                        >
                            <Icon size={19} />
                            {item.name}
                        </NavLink>
                    );
                })}
            </nav>

            {/* User Information */}
            <div className="shrink-0 border-t border-slate-200 p-4">
                <div className="mb-4">
                    <p className="truncate text-sm font-semibold text-slate-800">
                        {user?.name || "User"}
                    </p>

                    <p className="truncate text-xs text-slate-500">
                        {user?.email || ""}
                    </p>

                    <p className="mt-2 text-xs font-medium text-blue-600">
                        Free Plan
                    </p>
                </div>

                <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium text-red-600 transition hover:bg-red-50"
                >
                    <LogOut size={19} />
                    Logout
                </button>
            </div>

        </aside>
    );
}
