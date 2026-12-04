
import { useEffect, useState } from "react";
import { X } from "lucide-react";

import bucketService from "./bucketService";

export default function BucketModal({
    isOpen,
    onClose,
    onSuccess,
    bucket = null
}) {
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [isPublic, setIsPublic] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const isEditing = Boolean(bucket);

    useEffect(() => {
        if (isOpen) {
            setName(bucket?.name || "");
            setDescription(bucket?.description || "");
            setIsPublic(bucket?.isPublic || false);
            setError("");
        }
    }, [isOpen, bucket]);

    if (!isOpen) return null;

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (!name.trim()) {
            setError("Bucket name is required");
            return;
        }

        try {
            setLoading(true);
            setError("");

            const bucketData = {
                name: name.trim(),
                description: description.trim(),
                isPublic
            };

            if (isEditing) {
                await bucketService.updateBucket(bucket._id, bucketData);
            } else {
                await bucketService.createBucket(bucketData);
            }

            onSuccess();
            onClose();

        } catch (error) {
            setError(
                error.response?.data?.message || "Something went wrong"
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-3 sm:p-4"
            onClick={onClose}
        >
            <div
                className="my-auto max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-xl bg-white p-4 shadow-xl sm:p-7"
                onClick={(event) => event.stopPropagation()}
            >

                {/* Modal Header */}
                <div className="mb-5 flex items-start justify-between gap-3 sm:mb-6">
                    <div className="min-w-0">
                        <h2 className="text-lg font-bold text-slate-800 sm:text-xl">
                            {isEditing ? "Edit Bucket" : "Create Bucket"}
                        </h2>

                        <p className="mt-1 text-sm text-slate-500">
                            {isEditing
                                ? "Update your bucket details."
                                : "Create a new storage bucket."}
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={loading}
                        aria-label="Close modal"
                        className="shrink-0 rounded-lg p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-50"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-5">

                    {/* Bucket Name */}
                    <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                            Bucket Name
                        </label>

                        <input
                            type="text"
                            value={name}
                            onChange={(event) => setName(event.target.value)}
                            placeholder="Enter bucket name"
                            maxLength={63}
                            required
                            className="w-full rounded-lg border border-slate-300 px-4 py-3 text-base outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 sm:text-sm"
                        />
                    </div>

                    {/* Description */}
                    <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                            Description
                        </label>

                        <textarea
                            value={description}
                            onChange={(event) => setDescription(event.target.value)}
                            placeholder="Enter bucket description"
                            rows={3}
                            className="w-full resize-none rounded-lg border border-slate-300 px-4 py-3 text-base outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 sm:text-sm"
                        />
                    </div>

                    {/* Public / Private */}
                    <div className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 p-3 sm:p-4">
                        <div className="min-w-0">
                            <p className="text-sm font-medium text-slate-700">
                                Public Bucket
                            </p>

                            <p className="mt-1 text-xs text-slate-500">
                                Allow public access to files in this bucket.
                            </p>
                        </div>

                        <input
                            type="checkbox"
                            checked={isPublic}
                            onChange={(event) => setIsPublic(event.target.checked)}
                            className="h-5 w-5 shrink-0 cursor-pointer accent-blue-600"
                        />
                    </div>

                    {/* Error */}
                    {error && (
                        <p className="break-words rounded-lg bg-red-50 p-3 text-sm text-red-600">
                            {error}
                        </p>
                    )}

                    {/* Actions */}
                    <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={loading}
                            className="w-full rounded-lg border border-slate-300 px-5 py-3 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50 sm:w-auto sm:py-2.5"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full rounded-lg bg-blue-600 px-5 py-3 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto sm:py-2.5"
                        >
                            {loading
                                ? "Saving..."
                                : isEditing
                                    ? "Save Changes"
                                    : "Create Bucket"}
                        </button>
                    </div>

                </form>
            </div>
        </div>
    );
}
