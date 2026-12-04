
import { useEffect, useState } from "react";
import {
    Users,
    UserCheck,
    Database,
    Files,
    Key,
    CreditCard,
    HardDrive,
    RefreshCw,
    Search,
    ShieldCheck,
    ShieldOff,
    Trash2,
    Eye,
    X
} from "lucide-react";
import toast from "react-hot-toast";
import adminService from "./adminService";

const formatBytes = (bytes = 0) => {
    if (bytes === 0) return "0 Bytes";

    const units = ["Bytes", "KB", "MB", "GB", "TB"];
    const index = Math.floor(Math.log(bytes) / Math.log(1024));

    return `${(bytes / Math.pow(1024, index)).toFixed(2)} ${units[index]}`;
};

export default function Admin() {
    const [statistics, setStatistics] = useState({});
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [selectedUser, setSelectedUser] = useState(null);
    const [refreshing, setRefreshing] = useState(false);

    const fetchAdminData = async () => {
        try {
            setRefreshing(true);

            const [statisticsResponse, usersResponse] = await Promise.all([
                adminService.getStatistics(),
                adminService.getUsers()
            ]);

            setStatistics(statisticsResponse.statistics);
            setUsers(usersResponse.users);
        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                "Failed to load admin dashboard"
            );
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        fetchAdminData();
    }, []);

    const handleUserStatus = async (user) => {
        try {
            if (user.isActive) {
                await adminService.deactivateUser(user._id);
                toast.success("User deactivated successfully");
            } else {
                await adminService.activateUser(user._id);
                toast.success("User activated successfully");
            }

            await fetchAdminData();
        } catch (error) {
            toast.error(
                error.response?.data?.message || "Failed to update user"
            );
        }
    };

    const handleDeleteUser = async (user) => {
        const confirmed = window.confirm(
            `Are you sure you want to permanently delete ${user.email}?`
        );

        if (!confirmed) return;

        try {
            await adminService.deleteUser(user._id);

            toast.success("User deleted successfully");

            if (selectedUser?._id === user._id) {
                setSelectedUser(null);
            }

            await fetchAdminData();
        } catch (error) {
            toast.error(
                error.response?.data?.message || "Failed to delete user"
            );
        }
    };

    const filteredUsers = users.filter((user) => {
        const searchValue = search.toLowerCase();

        return (
            user.name?.toLowerCase().includes(searchValue) ||
            user.email?.toLowerCase().includes(searchValue) ||
            user.role?.toLowerCase().includes(searchValue)
        );
    });

    const statsCards = [
        {
            title: "Total Users",
            value: statistics.totalUsers || 0,
            icon: Users,
            color: "blue"
        },
        {
            title: "Active Users",
            value: statistics.activeUsers || 0,
            icon: UserCheck,
            color: "green"
        },
        {
            title: "Total Buckets",
            value: statistics.totalBuckets || 0,
            icon: Database,
            color: "purple"
        },
        {
            title: "Total Files",
            value: statistics.totalObjects || 0,
            icon: Files,
            color: "orange"
        },
        {
            title: "Active API Keys",
            value: statistics.totalAPIKeys || 0,
            icon: Key,
            color: "pink"
        },
        {
            title: "Subscriptions",
            value: statistics.totalSubscriptions || 0,
            icon: CreditCard,
            color: "indigo"
        }
    ];

    if (loading) {
        return (
            <div className="flex min-h-64 items-center justify-center">
                <p className="text-sm text-slate-500">
                    Loading admin dashboard...
                </p>
            </div>
        );
    }

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">
                        Admin Dashboard
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Manage CloudBox users and monitor platform activity.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={fetchAdminData}
                    disabled={refreshing}
                    className="flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                >
                    <RefreshCw
                        size={17}
                        className={refreshing ? "animate-spin" : ""}
                    />
                    Refresh
                </button>
            </div>

            {/* Statistics */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {statsCards.map((card) => {
                    const Icon = card.icon;

                    const colors = {
                        blue: "bg-blue-50 text-blue-600",
                        green: "bg-green-50 text-green-600",
                        purple: "bg-purple-50 text-purple-600",
                        orange: "bg-orange-50 text-orange-600",
                        pink: "bg-pink-50 text-pink-600",
                        indigo: "bg-indigo-50 text-indigo-600"
                    };

                    return (
                        <div
                            key={card.title}
                            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
                        >
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-slate-500">
                                        {card.title}
                                    </p>
                                    <h2 className="mt-2 text-2xl font-bold text-slate-800">
                                        {card.value.toLocaleString()}
                                    </h2>
                                </div>

                                <div className={`rounded-xl p-3 ${colors[card.color]}`}>
                                    <Icon size={23} />
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Storage */}
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex items-center gap-3">
                    <div className="rounded-lg bg-blue-50 p-3 text-blue-600">
                        <HardDrive size={22} />
                    </div>

                    <div>
                        <p className="text-sm text-slate-500">
                            Total Platform Storage
                        </p>
                        <h2 className="text-xl font-bold text-slate-800">
                            {formatBytes(statistics.totalStorage)}
                        </h2>
                    </div>
                </div>
            </div>

            {/* User Management */}
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                <div className="flex flex-col justify-between gap-4 border-b border-slate-200 p-5 sm:flex-row sm:items-center">
                    <div>
                        <h2 className="text-lg font-semibold text-slate-800">
                            User Management
                        </h2>
                        <p className="mt-1 text-sm text-slate-500">
                            Manage registered CloudBox accounts.
                        </p>
                    </div>

                    <div className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2">
                        <Search size={17} className="text-slate-400" />
                        <input
                            type="text"
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="Search users..."
                            className="w-full text-sm outline-none sm:w-48"
                        />
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full min-w-[750px] text-left">
                        <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                            <tr>
                                <th className="px-5 py-4">User</th>
                                <th className="px-5 py-4">Role</th>
                                <th className="px-5 py-4">Email Status</th>
                                <th className="px-5 py-4">Account</th>
                                <th className="px-5 py-4">Actions</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-slate-100">
                            {filteredUsers.map((user) => (
                                <tr key={user._id} className="hover:bg-slate-50">
                                    <td className="px-5 py-4">
                                        <p className="font-medium text-slate-800">
                                            {user.name}
                                        </p>
                                        <p className="text-xs text-slate-500">
                                            {user.email}
                                        </p>
                                    </td>

                                    <td className="px-5 py-4">
                                        <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium capitalize text-blue-600">
                                            {user.role}
                                        </span>
                                    </td>

                                    <td className="px-5 py-4">
                                        <span className={`text-xs font-medium ${
                                            user.isEmailVerified
                                                ? "text-green-600"
                                                : "text-orange-600"
                                        }`}>
                                            {user.isEmailVerified ? "Verified" : "Not verified"}
                                        </span>
                                    </td>

                                    <td className="px-5 py-4">
                                        <span className={`rounded-full px-3 py-1 text-xs font-medium ${
                                            user.isActive
                                                ? "bg-green-50 text-green-600"
                                                : "bg-red-50 text-red-600"
                                        }`}>
                                            {user.isActive ? "Active" : "Inactive"}
                                        </span>
                                    </td>

                                    <td className="px-5 py-4">
                                        <div className="flex items-center gap-2">
                                            <button
                                                type="button"
                                                onClick={() => setSelectedUser(user)}
                                                title="View user"
                                                className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"
                                            >
                                                <Eye size={17} />
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() => handleUserStatus(user)}
                                                title={user.isActive ? "Deactivate" : "Activate"}
                                                className="rounded-lg p-2 text-orange-600 hover:bg-orange-50"
                                            >
                                                {user.isActive
                                                    ? <ShieldOff size={17} />
                                                    : <ShieldCheck size={17} />
                                                }
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() => handleDeleteUser(user)}
                                                title="Delete user"
                                                className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                                            >
                                                <Trash2 size={17} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}

                            {filteredUsers.length === 0 && (
                                <tr>
                                    <td
                                        colSpan="5"
                                        className="px-5 py-10 text-center text-sm text-slate-500"
                                    >
                                        No users found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="border-t border-slate-200 px-5 py-4 text-sm text-slate-500">
                    Showing {filteredUsers.length} of {users.length} users
                </div>
            </div>

            {/* User Details Modal */}
            {selectedUser && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4">
                    <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
                        <div className="mb-5 flex items-center justify-between">
                            <h2 className="text-lg font-bold text-slate-800">
                                User Details
                            </h2>

                            <button
                                type="button"
                                onClick={() => setSelectedUser(null)}
                                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <div className="space-y-4 text-sm">
                            <div>
                                <p className="text-slate-500">Name</p>
                                <p className="font-medium text-slate-800">
                                    {selectedUser.name}
                                </p>
                            </div>

                            <div>
                                <p className="text-slate-500">Email</p>
                                <p className="break-all font-medium text-slate-800">
                                    {selectedUser.email}
                                </p>
                            </div>

                            <div>
                                <p className="text-slate-500">Role</p>
                                <p className="font-medium capitalize text-slate-800">
                                    {selectedUser.role}
                                </p>
                            </div>

                            <div>
                                <p className="text-slate-500">Email Verification</p>
                                <p className="font-medium text-slate-800">
                                    {selectedUser.isEmailVerified ? "Verified" : "Not verified"}
                                </p>
                            </div>

                            <div>
                                <p className="text-slate-500">Account Status</p>
                                <p className="font-medium text-slate-800">
                                    {selectedUser.isActive ? "Active" : "Inactive"}
                                </p>
                            </div>

                            <div>
                                <p className="text-slate-500">Joined</p>
                                <p className="font-medium text-slate-800">
                                    {selectedUser.createdAt
                                        ? new Date(selectedUser.createdAt).toLocaleDateString("en-IN")
                                        : "Not available"}
                                </p>
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={async () => {
                                try {
                                    const response = await adminService.getUser(selectedUser._id);
                                    setSelectedUser(response.user);
                                } catch (error) {
                                    toast.error(
                                        error.response?.data?.message ||
                                        "Failed to load user details"
                                    );
                                }
                            }}
                            className="mt-6 w-full rounded-lg bg-blue-600 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
                        >
                            Refresh User Details
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
