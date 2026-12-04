
import { useEffect, useState } from "react";
import {
    Folder,
    FolderPlus,
    Pencil,
    Trash2,
    RefreshCw,
    ChevronRight,
    Home
} from "lucide-react";
import toast from "react-hot-toast";

import bucketService from "../buckets/bucketService";
import folderService from "./folderService";

export default function Folders() {
    const [buckets, setBuckets] = useState([]);
    const [selectedBucket, setSelectedBucket] = useState("");
    const [folders, setFolders] = useState([]);
    const [currentFolder, setCurrentFolder] = useState(null);
    const [folderPath, setFolderPath] = useState([]);

    const [folderName, setFolderName] = useState("");
    const [editingFolder, setEditingFolder] = useState(null);
    const [newFolderName, setNewFolderName] = useState("");

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const fetchBuckets = async () => {
        try {
            const response = await bucketService.getBuckets();
            const bucketList = response.buckets || [];

            setBuckets(bucketList);

            if (bucketList.length > 0) {
                setSelectedBucket((current) => current || bucketList[0]._id);
            }
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to load buckets");
        }
    };

    const fetchFolders = async () => {
        if (!selectedBucket) {
            setFolders([]);
            setLoading(false);
            return;
        }

        try {
            setLoading(true);

            const response = await folderService.getFolders(selectedBucket);
            const allFolders = response.folders || [];

            const parentId = currentFolder?._id || null;

            const currentFolders = allFolders.filter((folder) => {
                const folderParentId = folder.parent
                    ? folder.parent.toString()
                    : null;

                return folderParentId === parentId;
            });

            setFolders(currentFolders);
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to load folders");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBuckets();
    }, []);

    useEffect(() => {
        setCurrentFolder(null);
        setFolderPath([]);
    }, [selectedBucket]);

    useEffect(() => {
        fetchFolders();
    }, [selectedBucket, currentFolder]);

    const handleOpenFolder = (folder) => {
        setCurrentFolder(folder);
        setFolderPath((current) => [...current, folder]);
    };

    const handleNavigate = (index) => {
        if (index === -1) {
            setCurrentFolder(null);
            setFolderPath([]);
            return;
        }

        const newPath = folderPath.slice(0, index + 1);

        setFolderPath(newPath);
        setCurrentFolder(newPath[newPath.length - 1]);
    };

    const handleCreateFolder = async (event) => {
        event.preventDefault();

        if (!folderName.trim() || !selectedBucket) return;

        try {
            setSaving(true);

            await folderService.createFolder(selectedBucket, {
                name: folderName.trim(),
                parentId: currentFolder?._id || null
            });

            toast.success("Folder created successfully");
            setFolderName("");

            await fetchFolders();
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to create folder");
        } finally {
            setSaving(false);
        }
    };

    const handleRename = async (event) => {
        event.preventDefault();

        if (!newFolderName.trim() || !editingFolder) return;

        try {
            setSaving(true);

            await folderService.renameFolder(
                editingFolder._id,
                newFolderName.trim()
            );

            toast.success("Folder renamed successfully");

            setEditingFolder(null);
            setNewFolderName("");

            await fetchFolders();
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to rename folder");
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (folderId) => {
        if (!window.confirm("Are you sure you want to delete this folder?")) {
            return;
        }

        try {
            await folderService.deleteFolder(folderId);

            toast.success("Folder deleted successfully");
            await fetchFolders();
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to delete folder");
        }
    };

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-slate-800">
                    Folder Manager
                </h1>
                <p className="mt-1 text-sm text-slate-500">
                    Organize your files using nested folders.
                </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5">
                <label className="mb-2 block text-sm font-medium text-slate-700">
                    Select Bucket
                </label>

                <select
                    value={selectedBucket}
                    onChange={(event) => setSelectedBucket(event.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 sm:max-w-sm"
                >
                    <option value="">Select a bucket</option>

                    {buckets.map((bucket) => (
                        <option key={bucket._id} value={bucket._id}>
                            {bucket.name}
                        </option>
                    ))}
                </select>
            </div>

            {selectedBucket && (
                <>
                    <div className="flex flex-wrap items-center gap-2 text-sm">
                        <button
                            onClick={() => handleNavigate(-1)}
                            className="flex items-center gap-1 font-medium text-blue-600 hover:underline"
                        >
                            <Home size={16} />
                            Root
                        </button>

                        {folderPath.map((folder, index) => (
                            <div key={folder._id} className="flex items-center gap-2">
                                <ChevronRight size={15} className="text-slate-400" />

                                <button
                                    onClick={() => handleNavigate(index)}
                                    className={`font-medium hover:underline ${
                                        index === folderPath.length - 1
                                            ? "text-slate-800"
                                            : "text-blue-600"
                                    }`}
                                >
                                    {folder.name}
                                </button>
                            </div>
                        ))}
                    </div>

                    <form
                        onSubmit={handleCreateFolder}
                        className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-5 sm:flex-row"
                    >
                        <input
                            type="text"
                            value={folderName}
                            onChange={(event) => setFolderName(event.target.value)}
                            placeholder="Enter folder name"
                            maxLength={100}
                            className="min-w-0 flex-1 rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500"
                        />

                        <button
                            type="submit"
                            disabled={saving || !folderName.trim()}
                            className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                        >
                            <FolderPlus size={18} />
                            Create Folder
                        </button>
                    </form>

                    <div className="rounded-xl border border-slate-200 bg-white">
                        <div className="flex items-center justify-between border-b border-slate-200 p-5">
                            <div>
                                <h2 className="font-semibold text-slate-800">
                                    {currentFolder ? currentFolder.name : "Your Folders"}
                                </h2>
                                <p className="mt-1 text-sm text-slate-500">
                                    {folders.length} folders
                                </p>
                            </div>

                            <button
                                onClick={fetchFolders}
                                disabled={loading}
                                className="rounded-lg border border-slate-300 p-2 text-slate-600 hover:bg-slate-50"
                                title="Refresh"
                            >
                                <RefreshCw size={18} />
                            </button>
                        </div>

                        {loading ? (
                            <p className="p-10 text-center text-sm text-slate-500">
                                Loading folders...
                            </p>
                        ) : folders.length === 0 ? (
                            <div className="p-10 text-center">
                                <Folder size={36} className="mx-auto text-slate-300" />
                                <p className="mt-3 font-medium text-slate-700">
                                    No folders found
                                </p>
                                <p className="mt-1 text-sm text-slate-500">
                                    Create a folder above.
                                </p>
                            </div>
                        ) : (
                            <div className="divide-y divide-slate-100">
                                {folders.map((folder) => (
                                    <div
                                        key={folder._id}
                                        className="flex flex-col justify-between gap-3 p-5 sm:flex-row sm:items-center"
                                    >
                                        <button
                                            onClick={() => handleOpenFolder(folder)}
                                            className="flex min-w-0 items-center gap-3 text-left"
                                        >
                                            <Folder size={25} className="shrink-0 text-blue-500" />

                                            <div className="min-w-0">
                                                <p className="truncate font-medium text-slate-800">
                                                    {folder.name}
                                                </p>
                                                <p className="truncate text-xs text-slate-500">
                                                    Open folder
                                                </p>
                                            </div>

                                            <ChevronRight size={17} className="shrink-0 text-slate-400" />
                                        </button>

                                        <div className="flex items-center gap-3">
                                            <button
                                                onClick={() => {
                                                    setEditingFolder(folder);
                                                    setNewFolderName(folder.name);
                                                }}
                                                className="flex items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-600 hover:bg-slate-50"
                                            >
                                                <Pencil size={15} />
                                                Rename
                                            </button>

                                            <button
                                                onClick={() => handleDelete(folder._id)}
                                                className="rounded-lg border border-red-200 p-2 text-red-500 hover:bg-red-50"
                                                title="Delete folder"
                                            >
                                                <Trash2 size={17} />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </>
            )}

            {!selectedBucket && !loading && (
                <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
                    Create a bucket first to manage folders.
                </div>
            )}

            {editingFolder && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
                    <form
                        onSubmit={handleRename}
                        className="w-full max-w-md space-y-4 rounded-xl bg-white p-6 shadow-xl"
                    >
                        <h2 className="text-lg font-semibold text-slate-800">
                            Rename Folder
                        </h2>

                        <input
                            type="text"
                            value={newFolderName}
                            onChange={(event) => setNewFolderName(event.target.value)}
                            maxLength={100}
                            placeholder="New folder name"
                            className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500"
                        />

                        <div className="flex justify-end gap-3">
                            <button
                                type="button"
                                onClick={() => setEditingFolder(null)}
                                className="rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-600"
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                disabled={saving || !newFolderName.trim()}
                                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                            >
                                Save Changes
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
}
