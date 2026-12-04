
import { useEffect, useState } from "react";
import {
    KeyRound,
    Plus,
    Copy,
    Trash2,
    RefreshCw,
    X,
    ShieldCheck
} from "lucide-react";
import toast from "react-hot-toast";

import developerService from "./developerService";

const availablePermissions = [
    "files:read",
    "files:write",
    "files:delete",
    "buckets:read",
    "buckets:write"
];

export default function Developer() {
    const [apiKeys, setApiKeys] = useState([]);
    const [loading, setLoading] = useState(true);
    const [creating, setCreating] = useState(false);
    const [savingId, setSavingId] = useState("");

    const [showForm, setShowForm] = useState(false);
    const [newKey, setNewKey] = useState("");

    const [name, setName] = useState("");
    const [type, setType] = useState("secret");
    const [expiresAt, setExpiresAt] = useState("");
    const [permissions, setPermissions] = useState(["files:read"]);

    // Load API keys
    const fetchAPIKeys = async () => {
        try {
            setLoading(true);

            const response = await developerService.getAPIKeys();
            setApiKeys(response.apiKeys || []);
        } catch (error) {
            toast.error(
                error.response?.data?.message || "Failed to load API keys"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAPIKeys();
    }, []);

    // Toggle permission
    const togglePermission = (permission) => {
        setPermissions((previous) =>
            previous.includes(permission)
                ? previous.filter((item) => item !== permission)
                : [...previous, permission]
        );
    };

    // Create API key
    const handleCreate = async (event) => {
        event.preventDefault();

        if (permissions.length === 0) {
            toast.error("Select at least one permission");
            return;
        }

        try {
            setCreating(true);

            const response = await developerService.createAPIKey({
                name,
                type,
                permissions,
                expiresAt: expiresAt || undefined
            });

            setNewKey(response.apiKey.key);
            setName("");
            setType("secret");
            setExpiresAt("");
            setPermissions(["files:read"]);
            setShowForm(false);

            await fetchAPIKeys();

            toast.success("API key created successfully");
        } catch (error) {
            toast.error(
                error.response?.data?.message || "Failed to create API key"
            );
        } finally {
            setCreating(false);
        }
    };

    // Copy API key
    const handleCopy = async (value) => {
        try {
            await navigator.clipboard.writeText(value);
            toast.success("Copied to clipboard");
        } catch (error) {
            toast.error("Unable to copy API key");
        }
    };

    // Update permissions
    const handleUpdatePermissions = async (key) => {
        const selected = window.prompt(
            `Enter permissions separated by commas:\n${availablePermissions.join(", ")}`,
            key.permissions.join(", ")
        );

        if (selected === null) return;

        const updatedPermissions = selected
            .split(",")
            .map((item) => item.trim())
            .filter(Boolean);

        if (updatedPermissions.length === 0) {
            toast.error("Select at least one permission");
            return;
        }

        if (
            updatedPermissions.some(
                (permission) => !availablePermissions.includes(permission)
            )
        ) {
            toast.error("One or more permissions are invalid");
            return;
        }

        if (new Set(updatedPermissions).size !== updatedPermissions.length) {
            toast.error("Duplicate permissions are not allowed");
            return;
        }

        try {
            setSavingId(key._id);

            await developerService.updateAPIKeyPermissions(
                key._id,
                updatedPermissions
            );

            toast.success("Permissions updated");
            await fetchAPIKeys();
        } catch (error) {
            toast.error(
                error.response?.data?.message || "Failed to update permissions"
            );
        } finally {
            setSavingId("");
        }
    };

    // Delete API key
    const handleDelete = async (keyId) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this API key?"
        );

        if (!confirmed) return;

        try {
            await developerService.deleteAPIKey(keyId);

            setApiKeys((previous) =>
                previous.filter((key) => key._id !== keyId)
            );

            toast.success("API key deleted successfully");
        } catch (error) {
            toast.error(
                error.response?.data?.message || "Failed to delete API key"
            );
        }
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">
                        Developer
                    </h1>

                    <p className="mt-1 text-sm text-slate-500">
                        Manage API keys and permissions for your applications.
                    </p>
                </div>

                <button
                    onClick={() => setShowForm(true)}
                    className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
                >
                    <Plus size={18} />
                    Create API Key
                </button>
            </div>

            {/* Information */}
            <div className="flex gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4">
                <ShieldCheck
                    size={22}
                    className="shrink-0 text-blue-600"
                />

                <div>
                    <p className="font-medium text-blue-800">
                        Keep your API keys secure
                    </p>

                    <p className="mt-1 text-sm text-blue-700">
                        Secret API keys are sensitive. Never share them
                        publicly or commit them to source control.
                    </p>
                </div>
            </div>

            {/* Newly Created Key */}
            {newKey && (
                <div className="rounded-xl border border-green-200 bg-green-50 p-5">
                    <div className="flex items-center justify-between gap-3">
                        <h2 className="font-semibold text-green-800">
                            Your new API key
                        </h2>

                        <button
                            onClick={() => setNewKey("")}
                            className="text-green-700 hover:text-green-900"
                        >
                            <X size={20} />
                        </button>
                    </div>

                    <p className="my-3 text-sm text-green-700">
                        Copy this key now. You won't be able to see the full
                        key again.
                    </p>

                    <div className="flex flex-wrap items-center gap-2">
                        <code className="min-w-0 flex-1 break-all rounded-lg border border-green-200 bg-white p-3 text-sm text-slate-800">
                            {newKey}
                        </code>

                        <button
                            onClick={() => handleCopy(newKey)}
                            className="flex items-center gap-2 rounded-lg bg-green-700 px-4 py-3 text-sm font-medium text-white hover:bg-green-800"
                        >
                            <Copy size={16} />
                            Copy
                        </button>
                    </div>
                </div>
            )}

            {/* API Key Form */}
            {showForm && (
                <div className="rounded-xl border border-slate-200 bg-white p-5">
                    <div className="mb-5 flex items-center justify-between">
                        <h2 className="text-lg font-semibold text-slate-800">
                            Create API Key
                        </h2>

                        <button
                            onClick={() => setShowForm(false)}
                            className="text-slate-500 hover:text-slate-800"
                        >
                            <X size={20} />
                        </button>
                    </div>

                    <form onSubmit={handleCreate} className="space-y-5">
                        <div>
                            <label className="mb-2 block text-sm font-medium text-slate-700">
                                Key Name
                            </label>

                            <input
                                type="text"
                                value={name}
                                onChange={(event) => setName(event.target.value)}
                                maxLength={50}
                                required
                                placeholder="My application key"
                                className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-500"
                            />
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-medium text-slate-700">
                                Key Type
                            </label>

                            <select
                                value={type}
                                onChange={(event) => setType(event.target.value)}
                                className="w-full rounded-lg border border-slate-300 px-3 py-2"
                            >
                                <option value="secret">Secret</option>
                                <option value="public">Public</option>
                            </select>
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-medium text-slate-700">
                                Expiration Date (Optional)
                            </label>

                            <input
                                type="datetime-local"
                                value={expiresAt}
                                onChange={(event) =>
                                    setExpiresAt(event.target.value)
                                }
                                min={new Date().toISOString().slice(0, 16)}
                                className="w-full rounded-lg border border-slate-300 px-3 py-2"
                            />
                        </div>

                        <div>
                            <label className="mb-3 block text-sm font-medium text-slate-700">
                                Permissions
                            </label>

                            <div className="grid gap-3 sm:grid-cols-2">
                                {availablePermissions.map((permission) => (
                                    <label
                                        key={permission}
                                        className="flex items-center gap-2 text-sm text-slate-600"
                                    >
                                        <input
                                            type="checkbox"
                                            checked={permissions.includes(permission)}
                                            onChange={() =>
                                                togglePermission(permission)
                                            }
                                            className="h-4 w-4 accent-blue-600"
                                        />

                                        {permission}
                                    </label>
                                ))}
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={creating}
                            className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
                        >
                            {creating && (
                                <RefreshCw size={16} className="animate-spin" />
                            )}

                            {creating ? "Creating..." : "Create API Key"}
                        </button>
                    </form>
                </div>
            )}

            {/* API Keys List */}
            <div className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="mb-5 flex items-center gap-2">
                    <KeyRound size={20} className="text-slate-500" />

                    <h2 className="text-lg font-semibold text-slate-800">
                        Your API Keys
                    </h2>
                </div>

                {loading ? (
                    <div className="flex items-center gap-2 py-8 text-sm text-slate-500">
                        <RefreshCw size={18} className="animate-spin" />
                        Loading API keys...
                    </div>
                ) : apiKeys.length === 0 ? (
                    <div className="py-10 text-center">
                        <KeyRound
                            size={36}
                            className="mx-auto text-slate-300"
                        />

                        <p className="mt-3 text-sm text-slate-500">
                            You haven't created any API keys yet.
                        </p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {apiKeys.map((key) => (
                            <div
                                key={key._id}
                                className="rounded-lg border border-slate-200 p-4"
                            >
                                <div className="flex flex-wrap items-start justify-between gap-3">
                                    <div>
                                        <h3 className="font-semibold text-slate-800">
                                            {key.name}
                                        </h3>

                                        <code className="mt-2 block break-all text-sm text-slate-500">
                                            {key.keyPrefix}...
                                        </code>

                                        <div className="mt-2 flex flex-wrap gap-2">
                                            <span className="rounded-full bg-blue-100 px-2.5 py-1 text-xs font-medium capitalize text-blue-700">
                                                {key.type}
                                            </span>

                                            <span
                                                className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                                                    key.isActive
                                                        ? "bg-green-100 text-green-700"
                                                        : "bg-red-100 text-red-700"
                                                }`}
                                            >
                                                {key.isActive ? "Active" : "Inactive"}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="flex gap-2">
                                        <button
                                            onClick={() =>
                                                handleUpdatePermissions(key)
                                            }
                                            disabled={savingId === key._id}
                                            className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                                        >
                                            {savingId === key._id
                                                ? "Saving..."
                                                : "Permissions"}
                                        </button>

                                        <button
                                            onClick={() => handleDelete(key._id)}
                                            className="rounded-lg border border-red-200 p-2 text-red-600 hover:bg-red-50"
                                            title="Delete API key"
                                        >
                                            <Trash2 size={17} />
                                        </button>
                                    </div>
                                </div>

                                <div className="mt-4">
                                    <p className="mb-2 text-xs font-medium text-slate-500">
                                        Permissions
                                    </p>

                                    <div className="flex flex-wrap gap-2">
                                        {key.permissions.map((permission) => (
                                            <span
                                                key={permission}
                                                className="rounded-md bg-slate-100 px-2 py-1 text-xs text-slate-600"
                                            >
                                                {permission}
                                            </span>
                                        ))}
                                    </div>
                                </div>

                                <div className="mt-4 grid gap-2 text-xs text-slate-500 sm:grid-cols-2">
                                    <p>
                                        Created:{" "}
                                        {new Date(key.createdAt).toLocaleDateString()}
                                    </p>

                                    <p>
                                        Expires:{" "}
                                        {key.expiresAt
                                            ? new Date(key.expiresAt).toLocaleDateString()
                                            : "Never"}
                                    </p>

                                    <p>
                                        Last used:{" "}
                                        {key.lastUsedAt
                                            ? new Date(key.lastUsedAt).toLocaleString()
                                            : "Never"}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
