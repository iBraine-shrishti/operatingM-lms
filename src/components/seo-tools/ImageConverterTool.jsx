import React, { useState, useRef } from "react";
import { Upload, Download, RefreshCw, Trash2 } from "lucide-react";

const FORMATS = [
  { id: "image/webp", label: "WEBP", ext: "webp" },
  { id: "image/png", label: "PNG", ext: "png" },
  { id: "image/jpeg", label: "JPG / JPEG", ext: "jpg" },
  { id: "image/svg+xml", label: "SVG", ext: "svg" },
  { id: "image/avif", label: "AVIF", ext: "avif" },
  { id: "image/x-icon", label: "ICO (Icon)", ext: "ico" },
];

const normalizeMime = (mime) => {
  if (!mime) return "";
  if (mime === "image/jpg") return "image/jpeg";
  return mime.toLowerCase();
};

export const ImageConverterTool = () => {
  const [sourceFile, setSourceFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [targetFormat, setTargetFormat] = useState("image/webp");
  const [convertedBlob, setConvertedBlob] = useState(null);
  const [isConverting, setIsConverting] = useState(false);
  const inputRef = useRef(null);

  const sourceMime = normalizeMime(sourceFile?.type);

  const convertImage = (file, format) => {
    if (!file) return;
    setIsConverting(true);
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        if (format === "image/svg+xml") {
          const canvas = document.createElement("canvas");
          canvas.width = img.width;
          canvas.height = img.height;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0);
          const pngDataUrl = canvas.toDataURL("image/png");
          const svgContent = `<svg xmlns="http://www.w3.org/2000/svg" width="${img.width}" height="${img.height}" viewBox="0 0 ${img.width} ${img.height}">\n  <image href="${pngDataUrl}" width="${img.width}" height="${img.height}" />\n</svg>`;
          setConvertedBlob(new Blob([svgContent], { type: "image/svg+xml;charset=utf-8" }));
          setIsConverting(false);
          return;
        }

        const canvas = document.createElement("canvas");
        if (format === "image/x-icon") {
          canvas.width = 64;
          canvas.height = 64;
        } else {
          canvas.width = img.width;
          canvas.height = img.height;
        }

        const ctx = canvas.getContext("2d");
        if (format === "image/jpeg") {
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        const mimeForCanvas = format === "image/x-icon" ? "image/png" : format;
        canvas.toBlob(
          (blob) => {
            if (format === "image/avif" && (!blob || blob.type !== "image/avif")) {
              setConvertedBlob(null);
              setIsConverting(false);
              alert("AVIF encoding is not supported by this browser. Please select WEBP, PNG, or JPG.");
              return;
            }
            setConvertedBlob(blob);
            setIsConverting(false);
          },
          mimeForCanvas,
          0.92
        );
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (file) => {
    if (!file || !file.type.startsWith("image/")) return;
    const incomingMime = normalizeMime(file.type);
    const nextTarget =
      incomingMime === targetFormat
        ? FORMATS.find((f) => f.id !== incomingMime)?.id || "image/webp"
        : targetFormat;

    setSourceFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setTargetFormat(nextTarget);
    convertImage(file, nextTarget);
  };

  const handleFormatChange = (fmt) => {
    if (fmt === sourceMime) return;
    setTargetFormat(fmt);
    if (sourceFile) convertImage(sourceFile, fmt);
  };

  const handleDownload = () => {
    if (!convertedBlob || !sourceFile) return;
    const fmtObj = FORMATS.find((f) => f.id === targetFormat) || FORMATS[0];
    const baseName = sourceFile.name.replace(/\.[^/.]+$/, "");
    const url = URL.createObjectURL(convertedBlob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${baseName}.${fmtObj.ext}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleReset = () => {
    setSourceFile(null);
    setPreviewUrl("");
    setConvertedBlob(null);
  };

  return (
    <div className="space-y-5">
      {!sourceFile ? (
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
            Click or drag & drop an image to convert
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Convert between WEBP, PNG, JPG, SVG, AVIF, and ICO instantly in your browser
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
          <div className="bg-white dark:bg-[#0b1329] p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <div className="min-w-0">
                <h3 className="text-sm font-extrabold text-slate-800 dark:text-slate-100 truncate">
                  {sourceFile.name}
                </h3>
                <p className="text-[11px] font-semibold text-slate-400">
                  Original format: {sourceMime.replace("image/", "").toUpperCase()}
                </p>
              </div>
              <button
                type="button"
                onClick={handleReset}
                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 cursor-pointer shrink-0"
                title="Remove image"
              >
                <Trash2 size={16} />
              </button>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-2">
                Convert To Format
              </label>
              <div className="grid grid-cols-3 gap-2">
                {FORMATS.map((fmt) => {
                  const isOriginal = fmt.id === sourceMime;
                  const isSelected = targetFormat === fmt.id;
                  return (
                    <button
                      key={fmt.id}
                      type="button"
                      disabled={isOriginal}
                      onClick={() => handleFormatChange(fmt.id)}
                      title={isOriginal ? "Already in this format" : `Convert to ${fmt.label}`}
                      className={`py-2.5 px-2 rounded-xl text-xs font-bold border transition-all ${
                        isOriginal
                          ? "bg-slate-100 dark:bg-slate-800/60 text-slate-400 dark:text-slate-500 border-slate-200/60 dark:border-slate-800 cursor-not-allowed opacity-60"
                          : isSelected
                          ? "bg-[#003873] text-white border-[#003873] cursor-pointer"
                          : "bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-blue-400 cursor-pointer"
                      }`}
                    >
                      <span>{fmt.label}</span>
                      {isOriginal && (
                        <span className="block text-[9px] font-semibold uppercase tracking-wider">
                          (Current)
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              disabled={!convertedBlob || isConverting}
              onClick={handleDownload}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#003873] hover:bg-[#002855] disabled:opacity-50 text-white font-bold text-sm cursor-pointer"
            >
              {isConverting ? <RefreshCw size={16} className="animate-spin" /> : <Download size={16} />}
              <span>{isConverting ? "Converting..." : "Download Converted Image"}</span>
            </button>
          </div>

          <div className="bg-white dark:bg-[#0b1329] p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 flex items-center justify-center">
            {previewUrl && (
              <img
                src={previewUrl}
                alt="Preview"
                className="max-h-[280px] w-auto rounded-xl object-contain"
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
};
