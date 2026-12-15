import React, { useState, useRef } from "react";
import { Upload, Download, Image as ImageIcon, Trash2 } from "lucide-react";

const formatBytes = (bytes) => {
  if (!bytes) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${(bytes / Math.pow(k, i)).toFixed(1)} ${sizes[i]}`;
};

export const ImageCompressorTool = () => {
  const [originalFile, setOriginalFile] = useState(null);
  const [originalPreview, setOriginalPreview] = useState("");
  const [compressedBlob, setCompressedBlob] = useState(null);
  const [compressedPreview, setCompressedPreview] = useState("");
  const [quality, setQuality] = useState(70);
  const [maxWidth, setMaxWidth] = useState(1920);
  const [isProcessing, setIsProcessing] = useState(false);
  const inputRef = useRef(null);

  const compressImage = (file, q, maxW) => {
    if (!file) return;
    setIsProcessing(true);
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        let width = img.width;
        let height = img.height;
        if (maxW && width > maxW) {
          height = Math.round((height * maxW) / width);
          width = maxW;
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);

        // JPEG and WEBP strictly honor the quality parameter; PNG ignores it
        const mime = file.type === "image/jpeg" ? "image/jpeg" : "image/webp";
        canvas.toBlob(
          (blob) => {
            if (blob) {
              setCompressedBlob(blob);
              setCompressedPreview((prev) => {
                if (prev) URL.revokeObjectURL(prev);
                return URL.createObjectURL(blob);
              });
            }
            setIsProcessing(false);
          },
          mime,
          Math.max(0.05, Math.min(1, q / 100))
        );
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (file) => {
    if (!file || !file.type.startsWith("image/")) return;
    setOriginalFile(file);
    setOriginalPreview(URL.createObjectURL(file));
    compressImage(file, quality, maxWidth);
  };

  const handleQualityChange = (newQ) => {
    setQuality(newQ);
    if (originalFile) compressImage(originalFile, newQ, maxWidth);
  };

  const handleMaxWidthChange = (newW) => {
    setMaxWidth(newW);
    if (originalFile) compressImage(originalFile, quality, newW);
  };

  const handleDownload = () => {
    if (!compressedBlob || !originalFile) return;
    const ext = compressedBlob.type.split("/")[1] || "jpg";
    const baseName = originalFile.name.replace(/\.[^/.]+$/, "");
    const a = document.createElement("a");
    a.href = compressedPreview;
    a.download = `${baseName}-compressed.${ext}`;
    a.click();
  };

  const handleReset = () => {
    setOriginalFile(null);
    setOriginalPreview("");
    setCompressedBlob(null);
    setCompressedPreview("");
  };

  const savedPercent =
    originalFile && compressedBlob
      ? Math.max(0, Math.round(((originalFile.size - compressedBlob.size) / originalFile.size) * 100))
      : 0;

  return (
    <div className="space-y-5">
      {/* Upload Dropzone */}
      {!originalFile ? (
        <div
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            handleFileChange(e.dataTransfer.files?.[0]);
          }}
          className="bg-white dark:bg-[#0b1329] p-10 rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-blue-500 text-center cursor-pointer transition-colors"
        >
          <Upload size={34} className="mx-auto text-blue-600 dark:text-cyan-400 mb-3" />
          <p className="text-sm font-bold text-slate-800 dark:text-slate-100">
            Click or drag & drop an image to compress
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Supports JPG, PNG, WEBP — 100% private in-browser compression
          </p>
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => handleFileChange(e.target.files?.[0])}
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Controls & Stats */}
          <div className="bg-white dark:bg-[#0b1329] p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-slate-800 dark:text-slate-100 truncate">
                {originalFile.name}
              </h3>
              <button
                type="button"
                onClick={handleReset}
                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 cursor-pointer"
                title="Remove image"
              >
                <Trash2 size={16} />
              </button>
            </div>

            <div>
              <div className="flex justify-between text-xs font-bold mb-1">
                <span className="text-slate-600 dark:text-slate-300">Compression Quality</span>
                <span className="text-blue-600 dark:text-cyan-400">{quality}%</span>
              </div>
              <input
                type="range"
                min="10"
                max="100"
                value={quality}
                onChange={(e) => handleQualityChange(Number(e.target.value))}
                className="w-full accent-blue-600 cursor-pointer"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                Max Width (px)
              </label>
              <select
                value={maxWidth}
                onChange={(e) => handleMaxWidthChange(Number(e.target.value))}
                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-800 dark:text-slate-100"
              >
                <option value={0}>Original Width</option>
                <option value={1920}>1920px (Full HD)</option>
                <option value={1280}>1280px (Web)</option>
                <option value={800}>800px (Blog / Thumbnail)</option>
              </select>
            </div>

            <div className="grid grid-cols-3 gap-2 pt-2">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 text-center">
                <p className="text-[10px] font-bold uppercase text-slate-400">Original</p>
                <p className="text-sm font-extrabold text-slate-800 dark:text-slate-100">
                  {formatBytes(originalFile.size)}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 text-center">
                <p className="text-[10px] font-bold uppercase text-slate-400">Compressed</p>
                <p className="text-sm font-extrabold text-blue-600 dark:text-cyan-400">
                  {isProcessing ? "..." : formatBytes(compressedBlob?.size)}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 text-center">
                <p className="text-[10px] font-bold uppercase text-emerald-600">Saved</p>
                <p className="text-sm font-extrabold text-emerald-600 dark:text-emerald-400">
                  {isProcessing ? "..." : `${savedPercent}%`}
                </p>
              </div>
            </div>

            <button
              type="button"
              disabled={!compressedBlob || isProcessing}
              onClick={handleDownload}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#003873] hover:bg-[#002855] disabled:opacity-50 text-white font-bold text-sm cursor-pointer"
            >
              <Download size={16} />
              <span>Download Compressed Image</span>
            </button>
          </div>

          {/* Preview */}
          <div className="bg-white dark:bg-[#0b1329] p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 flex flex-col items-center justify-center">
            {compressedPreview || originalPreview ? (
              <img
                src={compressedPreview || originalPreview}
                alt="Compressed preview"
                className="max-h-[300px] w-auto rounded-xl object-contain"
              />
            ) : (
              <ImageIcon size={40} className="text-slate-300" />
            )}
          </div>
        </div>
      )}
    </div>
  );
};
