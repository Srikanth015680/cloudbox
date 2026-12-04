
import { useEffect, useState } from "react";
import {
    Image,
    RefreshCw,
    Scissors,
    Minimize2,
    Maximize2,
    FileImage,
    History,
    Eye,
    Download,
    X
} from "lucide-react";
import toast from "react-hot-toast";

import bucketService from "../buckets/bucketService";
import fileService from "../files/fileService";
import mediaService from "./mediaService";

export default function Media() {
    const [buckets, setBuckets] = useState([]);
    const [selectedBucket, setSelectedBucket] = useState("");
    const [images, setImages] = useState([]);
    const [selectedImage, setSelectedImage] = useState(null);

    const [loading, setLoading] = useState(false);
    const [processing, setProcessing] = useState(false);

    const [activeTool, setActiveTool] = useState("resize");

    const [width, setWidth] = useState(800);
    const [height, setHeight] = useState(600);
    const [quality, setQuality] = useState(75);
    const [format, setFormat] = useState("webp");

    const [history, setHistory] = useState([]);
    const [previewUrl, setPreviewUrl] = useState("");
    const [previewName, setPreviewName] = useState("");
    const [loadingImageId, setLoadingImageId] = useState("");

    // Load buckets
    useEffect(() => {
        const fetchBuckets = async () => {
            try {
                const response = await bucketService.getBuckets();
                const bucketList = response.buckets || [];

                setBuckets(bucketList);

                if (bucketList.length > 0) {
                    setSelectedBucket(bucketList[0]._id);
                }
            } catch (error) {
                toast.error("Failed to load buckets");
            }
        };

        fetchBuckets();
    }, []);

    // Load images
    useEffect(() => {
        if (!selectedBucket) return;

        const fetchImages = async () => {
            try {
                setLoading(true);
                setSelectedImage(null);
                setHistory([]);

                const response = await fileService.getFiles(
                    selectedBucket
                );

                const imageFiles = (response.objects || []).filter(
                    (file) => file.fileType === "image"
                );

                setImages(imageFiles);
            } catch (error) {
                toast.error("Failed to load images");
                setImages([]);
            } finally {
                setLoading(false);
            }
        };

        fetchImages();
    }, [selectedBucket]);

    // Load transformation history
    const fetchHistory = async (objectId) => {
        try {
            const response = await mediaService.getHistory(objectId);
            setHistory(response.transformations || []);
        } catch (error) {
            setHistory([]);
            toast.error("Failed to load transformation history");
        }
    };

    // Select image
    const handleSelectImage = (image) => {
        setSelectedImage(image);
        setHistory([]);
        fetchHistory(image._id);
    };

    // Run transformation
    const handleTransform = async (event) => {
        event.preventDefault();

        if (!selectedImage) {
            toast.error("Please select an image first");
            return;
        }

        const objectId = selectedImage._id;

        const dimensions = {
            width: Number(width),
            height: Number(height)
        };

        try {
            setProcessing(true);

            let response;

            if (activeTool === "resize") {
                response = await mediaService.resizeImage(
                    objectId,
                    dimensions
                );
            } else if (activeTool === "compress") {
                response = await mediaService.compressImage(
                    objectId,
                    { quality: Number(quality) }
                );
            } else if (activeTool === "convert") {
                response = await mediaService.convertImage(
                    objectId,
                    {
                        format,
                        quality: Number(quality)
                    }
                );
            } else if (activeTool === "crop") {
                response = await mediaService.cropImage(
                    objectId,
                    dimensions
                );
            } else if (activeTool === "thumbnail") {
                response = await mediaService.generateThumbnail(
                    objectId,
                    dimensions
                );
            }

            toast.success(
                response.message || "Transformation completed"
            );

            await fetchHistory(objectId);
        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                "Image transformation failed"
            );
        } finally {
            setProcessing(false);
        }
    };

    // Preview transformed image
    const handlePreview = async (item) => {
        try {
            setLoadingImageId(item._id);

            const blob = await mediaService.getTransformedImage(
                selectedImage._id,
                item._id
            );

            const url = URL.createObjectURL(blob);

            setPreviewUrl((previousUrl) => {
                if (previousUrl) {
                    URL.revokeObjectURL(previousUrl);
                }

                return url;
            });

            setPreviewName(`${selectedImage.originalName} - ${item.type}`);
        } catch (error) {
            toast.error("Unable to preview transformed image");
        } finally {
            setLoadingImageId("");
        }
    };

    // Download transformed image
    const handleDownload = async (item) => {
        try {
            setLoadingImageId(item._id);

            const blob = await mediaService.getTransformedImage(
                selectedImage._id,
                item._id
            );

            const url = URL.createObjectURL(blob);
            const link = document.createElement("a");

            const extension = item.outputFormat || "webp";

            link.href = url;
            link.download = `${selectedImage.originalName.split(".")[0]}-${item.type}.${extension}`;

            document.body.appendChild(link);
            link.click();
            link.remove();

            URL.revokeObjectURL(url);

            toast.success("Image downloaded successfully");
        } catch (error) {
            toast.error("Unable to download transformed image");
        } finally {
            setLoadingImageId("");
        }
    };

    // Close preview
    const closePreview = () => {
        if (previewUrl) {
            URL.revokeObjectURL(previewUrl);
        }

        setPreviewUrl("");
        setPreviewName("");
    };

    // Clean up preview URL when leaving the page
    useEffect(() => {
        return () => {
            if (previewUrl) {
                URL.revokeObjectURL(previewUrl);
            }
        };
    }, [previewUrl]);

    const tools = [
        { id: "resize", name: "Resize", icon: Maximize2 },
        { id: "compress", name: "Compress", icon: Minimize2 },
        { id: "convert", name: "Convert", icon: FileImage },
        { id: "crop", name: "Crop", icon: Scissors },
        { id: "thumbnail", name: "Thumbnail", icon: Image }
    ];

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-slate-800">
                    Media Processing
                </h1>

                <p className="mt-1 text-sm text-slate-500">
                    Resize, compress, crop and convert your images.
                </p>
            </div>

            {/* Bucket Selection */}
            <div className="rounded-xl border border-slate-200 bg-white p-5">
                <label className="mb-2 block text-sm font-medium text-slate-700">
                    Select Bucket
                </label>

                <select
                    value={selectedBucket}
                    onChange={(event) => setSelectedBucket(event.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 sm:max-w-sm"
                >
                    {buckets.map((bucket) => (
                        <option key={bucket._id} value={bucket._id}>
                            {bucket.name}
                        </option>
                    ))}
                </select>
            </div>

            {/* Image Selection */}
            <div className="rounded-xl border border-slate-200 bg-white p-5">
                <h2 className="mb-4 text-lg font-semibold text-slate-800">
                    Select an Image
                </h2>

                {loading ? (
                    <div className="flex items-center gap-2 py-8 text-sm text-slate-500">
                        <RefreshCw size={18} className="animate-spin" />
                        Loading images...
                    </div>
                ) : images.length === 0 ? (
                    <div className="py-10 text-center">
                        <Image size={36} className="mx-auto text-slate-300" />

                        <p className="mt-3 text-sm text-slate-500">
                            No images found in this bucket.
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                        {images.map((image) => (
                            <button
                                key={image._id}
                                onClick={() => handleSelectImage(image)}
                                className={`rounded-lg border p-3 text-left transition ${
                                    selectedImage?._id === image._id
                                        ? "border-blue-500 bg-blue-50"
                                        : "border-slate-200 hover:border-blue-300"
                                }`}
                            >
                                <div className="flex h-24 items-center justify-center rounded-md bg-slate-100">
                                    <Image
                                        size={32}
                                        className="text-slate-400"
                                    />
                                </div>

                                <p className="mt-2 truncate text-sm font-medium text-slate-700">
                                    {image.originalName}
                                </p>

                                <p className="mt-1 text-xs text-slate-400">
                                    {selectedImage?._id === image._id
                                        ? "Selected"
                                        : "Click to select"}
                                </p>
                            </button>
                        ))}
                    </div>
                )}
            </div>

            {selectedImage && (
                <>
                    {/* Transformation Tools */}
                    <div className="rounded-xl border border-slate-200 bg-white p-5">
                        <h2 className="mb-2 text-lg font-semibold text-slate-800">
                            Transformation Tools
                        </h2>

                        <p className="mb-4 text-sm text-slate-500">
                            Selected image: {selectedImage.originalName}
                        </p>

                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                            {tools.map((tool) => {
                                const Icon = tool.icon;

                                return (
                                    <button
                                        key={tool.id}
                                        onClick={() => setActiveTool(tool.id)}
                                        className={`flex flex-col items-center gap-2 rounded-lg border p-4 text-sm font-medium transition ${
                                            activeTool === tool.id
                                                ? "border-blue-500 bg-blue-50 text-blue-700"
                                                : "border-slate-200 text-slate-600 hover:border-blue-300"
                                        }`}
                                    >
                                        <Icon size={22} />
                                        {tool.name}
                                    </button>
                                );
                            })}
                        </div>

                        <form
                            onSubmit={handleTransform}
                            className="mt-6 space-y-4"
                        >
                            <h3 className="font-semibold capitalize text-slate-800">
                                {activeTool} Settings
                            </h3>

                            {(activeTool === "resize" ||
                                activeTool === "crop" ||
                                activeTool === "thumbnail") && (
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <div>
                                        <label className="mb-2 block text-sm font-medium text-slate-700">
                                            Width (px)
                                        </label>

                                        <input
                                            type="number"
                                            min="1"
                                            max="5000"
                                            value={width}
                                            onChange={(event) =>
                                                setWidth(event.target.value)
                                            }
                                            required
                                            className="w-full rounded-lg border border-slate-300 px-3 py-2"
                                        />
                                    </div>

                                    <div>
                                        <label className="mb-2 block text-sm font-medium text-slate-700">
                                            Height (px)
                                        </label>

                                        <input
                                            type="number"
                                            min="1"
                                            max="5000"
                                            value={height}
                                            onChange={(event) =>
                                                setHeight(event.target.value)
                                            }
                                            required
                                            className="w-full rounded-lg border border-slate-300 px-3 py-2"
                                        />
                                    </div>
                                </div>
                            )}

                            {(activeTool === "compress" ||
                                activeTool === "convert") && (
                                <div>
                                    <label className="mb-2 block text-sm font-medium text-slate-700">
                                        Quality: {quality}
                                    </label>

                                    <input
                                        type="range"
                                        min="1"
                                        max="100"
                                        value={quality}
                                        onChange={(event) =>
                                            setQuality(event.target.value)
                                        }
                                        className="w-full"
                                    />
                                </div>
                            )}

                            {activeTool === "convert" && (
                                <div>
                                    <label className="mb-2 block text-sm font-medium text-slate-700">
                                        Output Format
                                    </label>

                                    <select
                                        value={format}
                                        onChange={(event) =>
                                            setFormat(event.target.value)
                                        }
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 sm:max-w-sm"
                                    >
                                        <option value="jpeg">JPEG</option>
                                        <option value="png">PNG</option>
                                        <option value="webp">WebP</option>
                                        <option value="avif">AVIF</option>
                                    </select>
                                </div>
                            )}

                            <button
                                type="submit"
                                disabled={processing}
                                className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
                            >
                                {processing && (
                                    <RefreshCw
                                        size={16}
                                        className="animate-spin"
                                    />
                                )}

                                {processing
                                    ? "Processing..."
                                    : "Run Transformation"}
                            </button>
                        </form>
                    </div>

                    {/* Transformation History */}
                    <div className="rounded-xl border border-slate-200 bg-white p-5">
                        <div className="mb-4 flex items-center gap-2">
                            <History size={20} className="text-slate-500" />

                            <h2 className="text-lg font-semibold text-slate-800">
                                Transformation History
                            </h2>
                        </div>

                        {history.length === 0 ? (
                            <p className="py-6 text-center text-sm text-slate-500">
                                No transformations found for this image.
                            </p>
                        ) : (
                            <div className="space-y-3">
                                {history.map((item) => (
                                    <div
                                        key={item._id}
                                        className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 p-4"
                                    >
                                        <div>
                                            <p className="font-medium capitalize text-slate-800">
                                                {item.type}
                                            </p>

                                            <p className="mt-1 text-xs text-slate-500">
                                                Format: {item.outputFormat || "N/A"}
                                                {" · "}
                                                Size: {item.outputSize
                                                    ? `${(item.outputSize / 1024).toFixed(2)} KB`
                                                    : "N/A"}
                                            </p>

                                            <p className="mt-1 text-xs text-slate-400">
                                                {new Date(
                                                    item.createdAt
                                                ).toLocaleString()}
                                            </p>
                                        </div>

                                        <div className="flex items-center gap-2">
                                            <span
                                                className={`rounded-full px-3 py-1 text-xs font-medium ${
                                                    item.status === "completed"
                                                        ? "bg-green-100 text-green-700"
                                                        : item.status === "failed"
                                                            ? "bg-red-100 text-red-700"
                                                            : "bg-yellow-100 text-yellow-700"
                                                }`}
                                            >
                                                {item.status}
                                            </span>

                                            {item.status === "completed" && (
                                                <>
                                                    <button
                                                        onClick={() => handlePreview(item)}
                                                        disabled={loadingImageId === item._id}
                                                        title="Preview"
                                                        className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 disabled:opacity-50"
                                                    >
                                                        {loadingImageId === item._id ? (
                                                            <RefreshCw
                                                                size={17}
                                                                className="animate-spin"
                                                            />
                                                        ) : (
                                                            <Eye size={17} />
                                                        )}
                                                    </button>

                                                    <button
                                                        onClick={() => handleDownload(item)}
                                                        disabled={loadingImageId === item._id}
                                                        title="Download"
                                                        className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 disabled:opacity-50"
                                                    >
                                                        <Download size={17} />
                                                    </button>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </>
            )}

            {/* Image Preview */}
            {previewUrl && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
                    <div className="w-full max-w-3xl rounded-xl bg-white p-5">
                        <div className="mb-4 flex items-center justify-between gap-3">
                            <h2 className="truncate font-semibold text-slate-800">
                                {previewName}
                            </h2>

                            <button
                                onClick={closePreview}
                                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <img
                            src={previewUrl}
                            alt={previewName}
                            className="mx-auto max-h-[70vh] max-w-full rounded-lg object-contain"
                        />
                    </div>
                </div>
            )}
        </div>
    );
}
