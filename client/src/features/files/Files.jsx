
import { useEffect, useState } from "react";
import {
    Upload,
    Download,
    Trash2,
    File,
    Folder,
    RefreshCw,
    Lock,
    Globe
} from "lucide-react";
import toast from "react-hot-toast";

import fileService from "./fileService";
import bucketService from "../buckets/bucketService";
import folderService from "../folders/folderService";

export default function Files() {
    const [buckets, setBuckets] = useState([]);
    const [selectedBucket, setSelectedBucket] = useState("");
    const [folders, setFolders] = useState([]);
    const [selectedFolder, setSelectedFolder] = useState("");
    const [files, setFiles] = useState([]);

    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState("");

    const formatSize = (bytes) => {
        if (!bytes) return "0 Bytes";

        const units = ["Bytes", "KB", "MB", "GB"];
        const index = Math.floor(Math.log(bytes) / Math.log(1024));

        return `${(bytes / Math.pow(1024, index)).toFixed(2)} ${units[index]}`;
    };

    const formatDate = (date) => {
        return new Date(date).toLocaleDateString();
    };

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
            return;
        }

        try {
            const response = await folderService.getFolders(selectedBucket);
            setFolders(response.folders || []);
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to load folders");
        }
    };

    const fetchFiles = async () => {
        if (!selectedBucket) {
            setFiles([]);
            setLoading(false);
            return;
        }

        try {
            setLoading(true);
            setError("");

            const params = selectedFolder
                ? { folderId: selectedFolder }
                : { folderId: "root" };

            const response = await fileService.getFiles(selectedBucket, params);

            setFiles(response.objects || []);
        } catch (error) {
            const message = error.response?.data?.message || "Failed to load files";

            setError(message);
            toast.error(message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBuckets();
    }, []);

    useEffect(() => {
        setSelectedFolder("");
        fetchFolders();
    }, [selectedBucket]);

    useEffect(() => {
        fetchFiles();
    }, [selectedBucket, selectedFolder]);

    const handleUpload = async (event) => {
        const file = event.target.files?.[0];

        if (!file || !selectedBucket) return;

        try {
            setUploading(true);

            await fileService.uploadFile(
                selectedBucket,
                file,
                selectedFolder || null
            );

            toast.success("File uploaded successfully");
            await fetchFiles();
        } catch (error) {
            toast.error(error.response?.data?.message || "File upload failed");
        } finally {
            setUploading(false);
            event.target.value = "";
        }
    };

    const handleDownload = async (file) => {
        try {
            const response = await fileService.downloadFile(file._id);

            const url = window.URL.createObjectURL(new Blob([response.data]));

            const link = document.createElement("a");
            link.href = url;
            link.download = file.originalName;

            document.body.appendChild(link);
            link.click();
            link.remove();

            window.URL.revokeObjectURL(url);

            toast.success("Download started");
        } catch (error) {
            toast.error(error.response?.data?.message || "Download failed");
        }
    };

    const handleDelete = async (fileId) => {
        if (!window.confirm("Are you sure you want to delete this file?")) {
            return;
        }

        try {
            await fileService.deleteFile(fileId);

            toast.success("File deleted successfully");
            await fetchFiles();
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to delete file");
        }
    };

    const handleVisibility = async (file) => {
        try {
            await fileService.updateFile(file._id, !file.isPublic);

            toast.success("File visibility updated");
            await fetchFiles();
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to update visibility");
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">
                        File Manager
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Upload and manage your stored files.
                    </p>
                </div>

                <label className={`flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 ${uploading || !selectedBucket ? "pointer-events-none opacity-50" : ""}`}>
                    <Upload size={18} />
                    {uploading ? "Uploading..." : "Upload File"}

                    <input
                        type="file"
                        className="hidden"
                        onChange={handleUpload}
                        disabled={uploading || !selectedBucket}
                    />
                </label>
            </div>

            <div className="grid gap-4 rounded-xl border border-slate-200 bg-white p-5 sm:grid-cols-2">
                <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700">
                        Select Bucket
                    </label>

                    <select
                        value={selectedBucket}
                        onChange={(event) => setSelectedBucket(event.target.value)}
                        className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
                    >
                        <option value="">Select a bucket</option>

                        {buckets.map((bucket) => (
                            <option key={bucket._id} value={bucket._id}>
                                {bucket.name}
                            </option>
                        ))}
                    </select>
                </div>

                <div>
                    <label className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-700">
                        <Folder size={16} />
                        Select Folder
                    </label>

                    <select
                        value={selectedFolder}
                        onChange={(event) => setSelectedFolder(event.target.value)}
                        disabled={!selectedBucket}
                        className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 disabled:bg-slate-50"
                    >
                        <option value="">Root (Bucket)</option>

                        {folders.map((folder) => (
                            <option key={folder._id} value={folder._id}>
                                {folder.path}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white">
                <div className="flex flex-col justify-between gap-3 border-b border-slate-200 p-5 sm:flex-row sm:items-center">
                    <div>
                        <h2 className="font-semibold text-slate-800">
                            Stored Files
                        </h2>
                        <p className="mt-1 text-sm text-slate-500">
                            {files.length} files
                        </p>
                    </div>

                    <button
                        onClick={fetchFiles}
                        disabled={!selectedBucket || loading}
                        className="flex items-center justify-center gap-2 rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                    >
                        <RefreshCw size={16} />
                        Refresh
                    </button>
                </div>

                {loading ? (
                    <div className="p-10 text-center text-sm text-slate-500">
                        Loading files...
                    </div>
                ) : error ? (
                    <div className="p-10 text-center text-sm text-red-500">
                        {error}
                    </div>
                ) : !selectedBucket ? (
                    <div className="p-10 text-center text-sm text-slate-500">
                        Create a bucket first to manage files.
                    </div>
                ) : files.length === 0 ? (
                    <div className="p-10 text-center">
                        <File size={36} className="mx-auto text-slate-300" />
                        <p className="mt-3 font-medium text-slate-700">
                            No files found
                        </p>
                        <p className="mt-1 text-sm text-slate-500">
                            Upload a file to this location.
                        </p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[700px] text-left">
                            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                                <tr>
                                    <th className="px-5 py-4">File Name</th>
                                    <th className="px-5 py-4">Type</th>
                                    <th className="px-5 py-4">Size</th>
                                    <th className="px-5 py-4">Visibility</th>
                                    <th className="px-5 py-4">Uploaded</th>
                                    <th className="px-5 py-4">Actions</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-slate-100">
                                {files.map((file) => (
                                    <tr key={file._id} className="hover:bg-slate-50">
                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-3">
                                                <File size={20} className="shrink-0 text-blue-500" />
                                                <span className="max-w-52 truncate text-sm font-medium text-slate-700">
                                                    {file.originalName}
                                                </span>
                                            </div>
                                        </td>

                                        <td className="px-5 py-4 text-sm text-slate-500">
                                            {file.fileType || file.mimeType}
                                        </td>

                                        <td className="px-5 py-4 text-sm text-slate-500">
                                            {formatSize(file.size)}
                                        </td>

                                        <td className="px-5 py-4">
                                            <button
                                                onClick={() => handleVisibility(file)}
                                                className="flex items-center gap-2 text-xs font-medium text-slate-600"
                                            >
                                                {file.isPublic ? (
                                                    <>
                                                        <Globe size={15} className="text-green-600" />
                                                        Public
                                                    </>
                                                ) : (
                                                    <>
                                                        <Lock size={15} />
                                                        Private
                                                    </>
                                                )}
                                            </button>
                                        </td>

                                        <td className="px-5 py-4 text-sm text-slate-500">
                                            {formatDate(file.createdAt)}
                                        </td>

                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-3">
                                                <button
                                                    onClick={() => handleDownload(file)}
                                                    title="Download"
                                                    className="text-blue-600 hover:text-blue-800"
                                                >
                                                    <Download size={18} />
                                                </button>

                                                <button
                                                    onClick={() => handleDelete(file._id)}
                                                    title="Delete"
                                                    className="text-red-500 hover:text-red-700"
                                                >
                                                    <Trash2 size={18} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}
