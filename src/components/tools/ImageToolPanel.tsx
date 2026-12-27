import {
  AlertCircle,
  CheckCircle2,
  Download,
  ImageIcon,
  Loader2,
  Lock,
  Sparkles,
  Trash2,
  Unlock,
  Upload,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

type OutputFormat = 'image/webp' | 'image/jpeg' | 'image/png';

interface ImageEntry {
  id: string;
  name: string;
  originalUrl: string;
  originalSize: number;
  originalWidth: number;
  originalHeight: number;
  processedUrl: string | null;
  processedSize: number | null;
  processedWidth: number | null;
  processedHeight: number | null;
  file: Blob;
}

const FORMAT_OPTIONS: { value: OutputFormat; label: string; ext: string }[] = [
  { value: 'image/webp', label: 'WebP', ext: 'webp' },
  { value: 'image/jpeg', label: 'JPEG', ext: 'jpg' },
  { value: 'image/png', label: 'PNG', ext: 'png' },
];

const WIDTH_PRESETS = [
  { label: 'Original', width: 0 },
  { label: '1920px', width: 1920 },
  { label: '1200px', width: 1200 },
  { label: '1080px', width: 1080 },
  { label: '640px', width: 640 },
];

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function loadHtmlImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not decode image file.'));
    img.src = src;
  });
}

function triggerDownload(url: string, filename: string): void {
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

async function generateDemoImageBlob(): Promise<Blob> {
  const canvas = document.createElement('canvas');
  canvas.width = 1600;
  canvas.height = 1000;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unavailable in this browser.');

  const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
  grad.addColorStop(0, '#091E42');
  grad.addColorStop(0.52, '#0D9488');
  grad.addColorStop(1, '#5EEAD4');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle geometric studio shapes for realistic photo compression delta
  for (let i = 0; i < 6; i += 1) {
    ctx.beginPath();
    ctx.arc(280 + i * 210, 520 + Math.sin(i) * 140, 170 + (i % 3) * 45, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255,255,255,${0.08 + i * 0.025})`;
    ctx.fill();
  }

  // Fine subtle grain pattern so compression savings are visibly realistic
  const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const d = imgData.data;
  for (let i = 0; i < d.length; i += 4) {
    const noise = ((i * 2654435761) & 15) - 8;
    d[i] = Math.min(255, Math.max(0, d[i] + noise));
    d[i + 1] = Math.min(255, Math.max(0, d[i + 1] + noise));
    d[i + 2] = Math.min(255, Math.max(0, d[i + 2] + noise));
  }
  ctx.putImageData(imgData, 0, 0);

  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.font = 'bold 68px system-ui, sans-serif';
  ctx.fillText('NEXORA Image Lab', 120, 480);
  ctx.fillStyle = 'rgba(255,255,255,0.78)';
  ctx.font = '500 32px system-ui, sans-serif';
  ctx.fillText('1600 × 1000 px sample photo — drag the quality slider to compare size', 120, 540);

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('Could not create demo image.'))),
      'image/png'
    );
  });
}

async function processSingleImage(
  entry: ImageEntry,
  format: OutputFormat,
  quality: number,
  targetWidth: number,
  targetHeight: number,
  lockAspect: boolean
): Promise<{ blob: Blob; width: number; height: number }> {
  const img = await loadHtmlImage(entry.originalUrl);

  let outW = entry.originalWidth;
  let outH = entry.originalHeight;

  if (targetWidth > 0 && targetHeight > 0 && !lockAspect) {
    outW = targetWidth;
    outH = targetHeight;
  } else if (targetWidth > 0) {
    outW = Math.min(targetWidth, 8000);
    outH = Math.max(1, Math.round((entry.originalHeight / entry.originalWidth) * outW));
  } else if (targetHeight > 0) {
    outH = Math.min(targetHeight, 8000);
    outW = Math.max(1, Math.round((entry.originalWidth / entry.originalHeight) * outH));
  }

  const canvas = document.createElement('canvas');
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context is not available.');

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  // Paint white backdrop for JPEG so transparent PNGs never turn black
  if (format === 'image/jpeg') {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, outW, outH);
  }

  ctx.drawImage(img, 0, 0, outW, outH);

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (result) => {
        if (result) resolve(result);
        else reject(new Error('Failed to encode output image.'));
      },
      format,
      format === 'image/png' ? undefined : quality / 100
    );
  });

  return { blob, width: outW, height: outH };
}

export function ImageToolPanel() {
  const [images, setImages] = useState<ImageEntry[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [format, setFormat] = useState<OutputFormat>('image/webp');
  const [quality, setQuality] = useState(76);
  const [widthInput, setWidthInput] = useState('');
  const [heightInput, setHeightInput] = useState('');
  const [lockAspect, setLockAspect] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const urlsRef = useRef<string[]>([]);

  const trackUrl = (url: string) => {
    urlsRef.current.push(url);
    return url;
  };

  useEffect(() => {
    return () => {
      urlsRef.current.forEach((u) => URL.revokeObjectURL(u));
    };
  }, []);

  const activeImage = images.find((img) => img.id === activeId) ?? images[0] ?? null;

  const runCompression = async (
    entries: ImageEntry[],
    nextFormat: OutputFormat,
    nextQuality: number,
    nextW: number,
    nextH: number,
    nextLock: boolean
  ) => {
    if (entries.length === 0) return;
    setBusy(true);
    setError(null);
    try {
      const updated = await Promise.all(
        entries.map(async (entry) => {
          const { blob, width, height } = await processSingleImage(
            entry,
            nextFormat,
            nextQuality,
            nextW,
            nextH,
            nextLock
          );
          if (entry.processedUrl) {
            URL.revokeObjectURL(entry.processedUrl);
          }
          const processedUrl = trackUrl(URL.createObjectURL(blob));
          return {
            ...entry,
            processedUrl,
            processedSize: blob.size,
            processedWidth: width,
            processedHeight: height,
          };
        })
      );
      setImages(updated);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Image processing failed.');
    } finally {
      setBusy(false);
    }
  };

  // Re-run automatically when controls change (debounced gently)
  useEffect(() => {
    if (images.length === 0) return;
    const w = Math.max(0, parseInt(widthInput, 10) || 0);
    const h = Math.max(0, parseInt(heightInput, 10) || 0);
    const timer = window.setTimeout(() => {
      void runCompression(images, format, quality, w, h, lockAspect);
    }, 180);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [format, quality, widthInput, heightInput, lockAspect]);

  const addFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setError(null);
    setBusy(true);
    try {
      const newEntries: ImageEntry[] = [];
      for (const file of Array.from(fileList)) {
        if (!file.type.startsWith('image/')) {
          throw new Error(`"${file.name}" is not a supported image file.`);
        }
        const originalUrl = trackUrl(URL.createObjectURL(file));
        const img = await loadHtmlImage(originalUrl);
        newEntries.push({
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          name: file.name,
          originalUrl,
          originalSize: file.size,
          originalWidth: img.naturalWidth,
          originalHeight: img.naturalHeight,
          processedUrl: null,
          processedSize: null,
          processedWidth: null,
          processedHeight: null,
          file,
        });
      }
      const combined = [...images, ...newEntries];
      setImages(combined);
      if (!activeId && newEntries[0]) {
        setActiveId(newEntries[0].id);
      }
      const w = Math.max(0, parseInt(widthInput, 10) || 0);
      const h = Math.max(0, parseInt(heightInput, 10) || 0);
      await runCompression(combined, format, quality, w, h, lockAspect);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Could not load image.');
      setBusy(false);
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleLoadDemo = async () => {
    setError(null);
    setBusy(true);
    try {
      const blob = await generateDemoImageBlob();
      const originalUrl = trackUrl(URL.createObjectURL(blob));
      const entry: ImageEntry = {
        id: `demo-${Date.now()}`,
        name: 'nexora-sample-photo.png',
        originalUrl,
        originalSize: blob.size,
        originalWidth: 1600,
        originalHeight: 1000,
        processedUrl: null,
        processedSize: null,
        processedWidth: null,
        processedHeight: null,
        file: blob,
      };
      setImages([entry]);
      setActiveId(entry.id);
      setWidthInput('1200');
      setHeightInput('750');
      await runCompression([entry], format, quality, 1200, 750, lockAspect);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Could not generate demo image.');
      setBusy(false);
    }
  };

  const handleWidthChange = (val: string) => {
    setWidthInput(val);
    const num = parseInt(val, 10);
    if (lockAspect && activeImage && num > 0) {
      setHeightInput(String(Math.round((activeImage.originalHeight / activeImage.originalWidth) * num)));
    } else if (!val && lockAspect) {
      setHeightInput('');
    }
  };

  const handleHeightChange = (val: string) => {
    setHeightInput(val);
    const num = parseInt(val, 10);
    if (lockAspect && activeImage && num > 0) {
      setWidthInput(String(Math.round((activeImage.originalWidth / activeImage.originalHeight) * num)));
    } else if (!val && lockAspect) {
      setWidthInput('');
    }
  };

  const removeEntry = (id: string) => {
    const target = images.find((i) => i.id === id);
    if (target) {
      URL.revokeObjectURL(target.originalUrl);
      if (target.processedUrl) URL.revokeObjectURL(target.processedUrl);
    }
    const next = images.filter((i) => i.id !== id);
    setImages(next);
    if (activeId === id) {
      setActiveId(next[0]?.id ?? null);
    }
  };

  const getDownloadFilename = (originalName: string): string => {
    const ext = FORMAT_OPTIONS.find((f) => f.value === format)?.ext ?? 'webp';
    const base = originalName.replace(/\.[^.]+$/, '');
    return `${base}-nexora.${ext}`;
  };

  const savingsPercent =
    activeImage && activeImage.processedSize !== null && activeImage.originalSize > 0
      ? Math.round(((activeImage.originalSize - activeImage.processedSize) / activeImage.originalSize) * 100)
      : null;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-semibold text-[#0F766E]">
          Compress & resize JPEG, PNG, and WebP images
        </p>
        <span className="text-xs font-medium text-slate-600">
          Runs 100% locally in your browser · Zero file uploads
        </span>
      </div>

      {error ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-red-50 border border-red-200 text-sm text-red-800"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
          <span>{error}</span>
        </div>
      ) : null}

      {/* Upload Dropzone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          void addFiles(e.dataTransfer.files);
        }}
        className={`rounded-3xl border-2 border-dashed p-6 text-center transition-colors ${
          isDragging
            ? 'border-[#0D9488] bg-teal-50'
            : 'border-teal-200 bg-white/70 hover:border-teal-300'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/*"
          multiple
          onChange={(e) => void addFiles(e.target.files)}
          className="hidden"
        />
        <div className="mx-auto w-12 h-12 rounded-2xl bg-teal-100 text-[#0D9488] flex items-center justify-center mb-3">
          <ImageIcon className="w-5 h-5" />
        </div>
        <p className="font-display font-bold text-[#0B172E] text-base">
          Drop one or multiple images here
        </p>
        <p className="text-sm text-slate-600 mt-1">
          Convert format, dial down file weight, or resize exact pixel dimensions.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-2.5 mt-4">
          <button
            type="button"
            disabled={busy}
            onClick={() => fileInputRef.current?.click()}
            className="min-h-[44px] px-5 rounded-full bg-[#0D9488] hover:bg-[#0F766E] text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
          >
            <Upload className="w-4 h-4" />
            Select Images
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => void handleLoadDemo()}
            className="min-h-[44px] px-5 rounded-full bg-white hover:bg-teal-50 text-[#115E59] border border-teal-200 text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
          >
            <Sparkles className="w-4 h-4" />
            Try Sample Photo
          </button>
        </div>
      </div>

      {/* Controls & Preview */}
      {activeImage ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Controls Column */}
          <div className="lg:col-span-5 p-5 rounded-3xl bg-white/90 border border-slate-200/80 space-y-5">
            {/* Output format */}
            <div>
              <span className="text-xs font-semibold text-slate-600 block mb-2">
                Output Format
              </span>
              <div className="grid grid-cols-3 gap-1.5 p-1 rounded-full bg-teal-50 border border-teal-100">
                {FORMAT_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setFormat(opt.value)}
                    className={`min-h-[38px] rounded-full text-xs font-bold transition-all cursor-pointer ${
                      format === opt.value
                        ? 'bg-[#0D9488] text-white shadow-sm'
                        : 'text-[#115E59] hover:bg-white/70'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Quality slider */}
            <div>
              <div className="flex items-center justify-between text-xs font-semibold mb-2">
                <span className="text-slate-600">Compression Quality</span>
                <span className="tabular-nums text-[#0D9488] font-bold">{quality}%</span>
              </div>
              <input
                type="range"
                min={10}
                max={100}
                step={2}
                value={quality}
                disabled={format === 'image/png'}
                onChange={(e) => setQuality(Number(e.target.value))}
                className="w-full accent-[#0D9488] cursor-pointer disabled:opacity-40"
              />
              <p className="text-[11px] text-slate-500 mt-1">
                {format === 'image/png'
                  ? 'PNG is lossless—switch to WebP or JPEG to reduce file weight with quality.'
                  : 'Lower quality shrinks file size faster; 70–82% keeps photos crisp.'}
              </p>
            </div>

            {/* Resize dimensions */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-600">Resize (px)</span>
                <button
                  type="button"
                  onClick={() => setLockAspect((v) => !v)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F766E] hover:underline cursor-pointer"
                >
                  {lockAspect ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                  {lockAspect ? 'Ratio locked' : 'Free ratio'}
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  type="number"
                  min={1}
                  max={8000}
                  value={widthInput}
                  onChange={(e) => handleWidthChange(e.target.value)}
                  placeholder={`W (${activeImage.originalWidth})`}
                  aria-label="Target width in pixels"
                  className="min-h-[42px] px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm tabular-nums text-[#0B172E] focus:outline-none focus:ring-2 focus:ring-[#0D9488]/40"
                />
                <input
                  type="number"
                  min={1}
                  max={8000}
                  value={heightInput}
                  onChange={(e) => handleHeightChange(e.target.value)}
                  placeholder={`H (${activeImage.originalHeight})`}
                  aria-label="Target height in pixels"
                  className="min-h-[42px] px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm tabular-nums text-[#0B172E] focus:outline-none focus:ring-2 focus:ring-[#0D9488]/40"
                />
              </div>

              <div className="flex flex-wrap gap-1.5 mt-2.5">
                {WIDTH_PRESETS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => {
                      if (preset.width === 0) {
                        setWidthInput('');
                        setHeightInput('');
                      } else {
                        handleWidthChange(String(preset.width));
                      }
                    }}
                    className={`min-h-[32px] px-3 rounded-full text-[11px] font-semibold border transition-colors cursor-pointer ${
                      (preset.width === 0 && !widthInput) || widthInput === String(preset.width)
                        ? 'bg-[#0B172E] text-white border-[#0B172E]'
                        : 'bg-white text-slate-600 border-slate-200 hover:border-teal-300'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Download CTAs */}
            <div className="flex flex-col gap-2 pt-1">
              {activeImage.processedUrl ? (
                <a
                  href={activeImage.processedUrl}
                  download={getDownloadFilename(activeImage.name)}
                  className="min-h-[46px] px-5 rounded-full bg-[#0D9488] hover:bg-[#0F766E] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 shadow-lg shadow-teal-700/20 transition-colors"
                >
                  <Download className="w-4 h-4" />
                  Download Optimized Image
                </a>
              ) : null}

              {images.length > 1 ? (
                <button
                  type="button"
                  onClick={() => {
                    images.forEach((item, idx) => {
                      if (item.processedUrl) {
                        setTimeout(
                          () => triggerDownload(item.processedUrl!, getDownloadFilename(item.name)),
                          idx * 180
                        );
                      }
                    });
                  }}
                  className="min-h-[42px] px-4 rounded-full bg-slate-100 hover:bg-slate-200 text-[#0B172E] text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download All ({images.length} images)
                </button>
              ) : null}
            </div>
          </div>

          {/* Preview Column */}
          <div className="lg:col-span-7 p-4 sm:p-5 rounded-3xl bg-white/90 border border-slate-200/80 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-sm font-bold text-[#0B172E] truncate">{activeImage.name}</p>
                <p className="text-xs text-slate-500 tabular-nums">
                  {activeImage.originalWidth}×{activeImage.originalHeight} px →{' '}
                  {activeImage.processedWidth ?? activeImage.originalWidth}×
                  {activeImage.processedHeight ?? activeImage.originalHeight} px
                </p>
              </div>
              {busy ? (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F766E]">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  Updating...
                </span>
              ) : savingsPercent !== null ? (
                <span
                  className={`inline-flex items-center gap-1.5 text-xs font-bold tabular-nums ${
                    savingsPercent > 0 ? 'text-emerald-700' : 'text-amber-700'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {savingsPercent > 0
                    ? `${savingsPercent}% smaller`
                    : `${Math.abs(savingsPercent)}% larger (try WebP/lower quality)`}
                </span>
              ) : null}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-2xl overflow-hidden bg-slate-100 border border-slate-200">
                <div className="px-3 py-2 flex items-center justify-between text-[11px] font-semibold text-slate-600 border-b border-slate-200/80 bg-white/80">
                  <span>Original</span>
                  <span className="tabular-nums">{formatBytes(activeImage.originalSize)}</span>
                </div>
                <div className="aspect-[16/10] bg-slate-100 flex items-center justify-center overflow-hidden">
                  <img
                    src={activeImage.originalUrl}
                    alt={`Original ${activeImage.name}`}
                    className="w-full h-full object-contain"
                  />
                </div>
              </div>

              <div className="rounded-2xl overflow-hidden bg-slate-100 border border-teal-200">
                <div className="px-3 py-2 flex items-center justify-between text-[11px] font-semibold text-[#0F766E] border-b border-teal-100 bg-teal-50/70">
                  <span>Optimized</span>
                  <span className="tabular-nums">
                    {activeImage.processedSize !== null
                      ? formatBytes(activeImage.processedSize)
                      : '—'}
                  </span>
                </div>
                <div className="aspect-[16/10] bg-slate-100 flex items-center justify-center overflow-hidden">
                  <img
                    src={activeImage.processedUrl ?? activeImage.originalUrl}
                    alt={`Optimized ${activeImage.name}`}
                    className="w-full h-full object-contain"
                  />
                </div>
              </div>
            </div>

            {/* Batch queue strip */}
            {images.length > 0 ? (
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pt-1">
                {images.map((item) => (
                  <div
                    key={item.id}
                    className={`flex items-center gap-2 pl-2 pr-1.5 py-1.5 rounded-2xl border shrink-0 transition-colors ${
                      activeImage.id === item.id
                        ? 'bg-teal-50 border-teal-300'
                        : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setActiveId(item.id)}
                      className="flex items-center gap-2 cursor-pointer"
                    >
                      <img
                        src={item.originalUrl}
                        alt={item.name}
                        className="w-8 h-8 rounded-lg object-cover"
                      />
                      <span className="text-xs font-medium text-[#0B172E] max-w-[110px] truncate">
                        {item.name}
                      </span>
                    </button>
                    <button
                      type="button"
                      aria-label={`Remove ${item.name}`}
                      onClick={() => removeEntry(item.id)}
                      className="w-7 h-7 rounded-full hover:bg-red-50 flex items-center justify-center text-slate-400 hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
