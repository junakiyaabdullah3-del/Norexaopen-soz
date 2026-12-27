import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Download,
  FilePlus2,
  FileText,
  Loader2,
  Scissors,
  Sparkles,
  Trash2,
  Upload,
  AlertCircle,
} from 'lucide-react';
import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import { useEffect, useRef, useState } from 'react';

interface LoadedPdf {
  id: string;
  name: string;
  size: number;
  pageCount: number;
  bytes: Uint8Array;
}

interface DownloadResult {
  url: string;
  name: string;
  size: number;
  pageCount: number;
}

type PdfMode = 'merge' | 'split';
type SplitMode = 'extract' | 'every';

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function parsePageRange(input: string, maxPages: number): { pages: number[]; error?: string } {
  const cleaned = input.trim();
  if (!cleaned) return { pages: [], error: 'Enter at least one page number (for example: 1-2, 4).' };

  const result = new Set<number>();
  const segments = cleaned.split(',');

  for (const rawSeg of segments) {
    const seg = rawSeg.trim();
    if (!seg) continue;

    if (seg.includes('-')) {
      const [startStr, endStr, ...rest] = seg.split('-').map((s) => s.trim());
      if (rest.length > 0 || !startStr || !endStr) {
        return { pages: [], error: `Invalid range "${seg}". Use format like 1-3.` };
      }
      const start = Number(startStr);
      const end = Number(endStr);
      if (!Number.isInteger(start) || !Number.isInteger(end)) {
        return { pages: [], error: `Invalid numbers in "${seg}".` };
      }
      if (start < 1 || end < 1 || start > maxPages || end > maxPages) {
        return { pages: [], error: `Pages must be between 1 and ${maxPages}.` };
      }
      const step = start <= end ? 1 : -1;
      for (let p = start; step > 0 ? p <= end : p >= end; p += step) {
        result.add(p);
      }
    } else {
      const pageNum = Number(seg);
      if (!Number.isInteger(pageNum) || pageNum < 1 || pageNum > maxPages) {
        return { pages: [], error: `Page "${seg}" is out of range (1–${maxPages}).` };
      }
      result.add(pageNum);
    }
  }

  const pages = Array.from(result).sort((a, b) => a - b);
  if (pages.length === 0) {
    return { pages: [], error: 'No valid pages selected.' };
  }
  return { pages };
}

function triggerDownload(url: string, filename: string): void {
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

async function createSamplePdfBytes(
  title: string,
  pagesText: string[],
  accentHex: [number, number, number]
): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const regular = await doc.embedFont(StandardFonts.Helvetica);

  pagesText.forEach((bodyText, idx) => {
    const page = doc.addPage([595, 842]);
    const { height } = page.getSize();

    page.drawRectangle({
      x: 42,
      y: height - 130,
      width: 511,
      height: 82,
      color: rgb(accentHex[0], accentHex[1], accentHex[2]),
    });

    page.drawText('NEXORA SAMPLE PDF', {
      x: 64,
      y: height - 80,
      size: 12,
      font: bold,
      color: rgb(1, 0.96, 0.92),
    });

    page.drawText(`${title} — Page ${idx + 1} of ${pagesText.length}`, {
      x: 64,
      y: height - 108,
      size: 20,
      font: bold,
      color: rgb(1, 1, 1),
    });

    page.drawText(bodyText, {
      x: 56,
      y: height - 200,
      size: 14,
      font: regular,
      color: rgb(0.12, 0.16, 0.25),
      maxWidth: 480,
      lineHeight: 22,
    });

    page.drawRectangle({
      x: 56,
      y: 72,
      width: 483,
      height: 1,
      color: rgb(0.84, 0.87, 0.92),
    });

    page.drawText('Generated locally inside your browser for testing merge and split.', {
      x: 56,
      y: 50,
      size: 10,
      font: regular,
      color: rgb(0.42, 0.48, 0.58),
    });
  });

  return doc.save();
}

export function PdfToolPanel() {
  const [mode, setMode] = useState<PdfMode>('merge');
  const [mergeFiles, setMergeFiles] = useState<LoadedPdf[]>([]);
  const [mergeOutputName, setMergeOutputName] = useState('nexora-merged.pdf');
  const [mergeResult, setMergeResult] = useState<DownloadResult | null>(null);

  const [splitFile, setSplitFile] = useState<LoadedPdf | null>(null);
  const [splitMode, setSplitMode] = useState<SplitMode>('extract');
  const [rangeInput, setRangeInput] = useState('1');
  const [selectedPages, setSelectedPages] = useState<number[]>([1]);
  const [splitResults, setSplitResults] = useState<DownloadResult[]>([]);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const mergeInputRef = useRef<HTMLInputElement | null>(null);
  const splitInputRef = useRef<HTMLInputElement | null>(null);
  const createdUrlsRef = useRef<string[]>([]);

  const registerUrl = (url: string) => {
    createdUrlsRef.current.push(url);
    return url;
  };

  useEffect(() => {
    return () => {
      createdUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  const clearMergeResult = () => {
    if (mergeResult) {
      URL.revokeObjectURL(mergeResult.url);
      setMergeResult(null);
    }
  };

  const clearSplitResults = () => {
    splitResults.forEach((r) => URL.revokeObjectURL(r.url));
    setSplitResults([]);
  };

  const loadPdfFile = async (file: File): Promise<LoadedPdf> => {
    const buffer = await file.arrayBuffer();
    const bytes = new Uint8Array(buffer);
    const doc = await PDFDocument.load(bytes);
    return {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      name: file.name,
      size: file.size,
      pageCount: doc.getPageCount(),
      bytes,
    };
  };

  const handleMergeFilesAdded = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setError(null);
    clearMergeResult();
    setBusy(true);
    try {
      const added: LoadedPdf[] = [];
      for (const file of Array.from(fileList)) {
        if (!file.name.toLowerCase().endsWith('.pdf') && file.type !== 'application/pdf') {
          throw new Error(`"${file.name}" is not a PDF file.`);
        }
        const parsed = await loadPdfFile(file);
        added.push(parsed);
      }
      setMergeFiles((prev) => [...prev, ...added]);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Could not read PDF file.';
      setError(
        /encrypted/i.test(msg)
          ? 'One of the PDFs is password-protected. Please remove the password before merging.'
          : msg
      );
    } finally {
      setBusy(false);
      if (mergeInputRef.current) mergeInputRef.current.value = '';
    }
  };

  const handleSplitFileAdded = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setError(null);
    clearSplitResults();
    setBusy(true);
    try {
      const file = fileList[0];
      if (!file.name.toLowerCase().endsWith('.pdf') && file.type !== 'application/pdf') {
        throw new Error(`"${file.name}" is not a PDF file.`);
      }
      const parsed = await loadPdfFile(file);
      setSplitFile(parsed);
      const initialPages = parsed.pageCount >= 2 ? [1, 2] : [1];
      setSelectedPages(initialPages);
      setRangeInput(parsed.pageCount >= 2 ? '1-2' : '1');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Could not read PDF file.';
      setError(
        /encrypted/i.test(msg)
          ? 'This PDF is password-protected. Please unlock it first before splitting.'
          : msg
      );
    } finally {
      setBusy(false);
      if (splitInputRef.current) splitInputRef.current.value = '';
    }
  };

  const handleLoadSampleMerge = async () => {
    setError(null);
    clearMergeResult();
    setBusy(true);
    try {
      const docA = await createSamplePdfBytes(
        'Invoice Summary',
        [
          'Sample Document A, Page 1: Order #1042 prepared cleanly with itemized quantities and GST summary.',
          'Sample Document A, Page 2: Payment schedule and dispatch confirmation note.',
        ],
        [0.92, 0.35, 0.05]
      );
      const docB = await createSamplePdfBytes(
        'Product Sheet',
        [
          'Sample Document B, Page 1: Feature checklist and mobile-first layout specifications.',
        ],
        [0.08, 0.25, 0.56]
      );
      setMergeFiles([
        {
          id: 'sample-a',
          name: 'invoice-summary-sample.pdf',
          size: docA.byteLength,
          pageCount: 2,
          bytes: docA,
        },
        {
          id: 'sample-b',
          name: 'product-sheet-sample.pdf',
          size: docB.byteLength,
          pageCount: 1,
          bytes: docB,
        },
      ]);
    } catch {
      setError('Could not generate sample PDFs.');
    } finally {
      setBusy(false);
    }
  };

  const handleLoadSampleSplit = async () => {
    setError(null);
    clearSplitResults();
    setBusy(true);
    try {
      const bytes = await createSamplePdfBytes(
        'Project Pack',
        [
          'Page 1 — Cover Overview: Executive summary and milestone goals.',
          'Page 2 — Scope Details: Mobile screens, API routes, and testing list.',
          'Page 3 — Asset Notes: Brand typography, color palette, and icons.',
          'Page 4 — Launch Checklist: Browser verification and handover steps.',
        ],
        [0.92, 0.35, 0.05]
      );
      setSplitFile({
        id: 'sample-split',
        name: 'project-pack-4-pages.pdf',
        size: bytes.byteLength,
        pageCount: 4,
        bytes,
      });
      setSelectedPages([1, 3]);
      setRangeInput('1, 3');
    } catch {
      setError('Could not generate sample PDF.');
    } finally {
      setBusy(false);
    }
  };

  const moveMergeFile = (index: number, delta: -1 | 1) => {
    setMergeFiles((prev) => {
      const target = index + delta;
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      const [item] = copy.splice(index, 1);
      copy.splice(target, 0, item);
      return copy;
    });
    clearMergeResult();
  };

  const removeMergeFile = (id: string) => {
    setMergeFiles((prev) => prev.filter((item) => item.id !== id));
    clearMergeResult();
  };

  const handleMergeSubmit = async () => {
    if (mergeFiles.length < 2) {
      setError('Add at least 2 PDF files to merge them together.');
      return;
    }
    setError(null);
    clearMergeResult();
    setBusy(true);

    try {
      const mergedDoc = await PDFDocument.create();
      for (const file of mergeFiles) {
        const srcDoc = await PDFDocument.load(file.bytes);
        const copiedPages = await mergedDoc.copyPages(srcDoc, srcDoc.getPageIndices());
        copiedPages.forEach((p) => mergedDoc.addPage(p));
      }
      const mergedBytes = await mergedDoc.save();
      const safeName =
        (mergeOutputName.trim() || 'nexora-merged.pdf').replace(/\.pdf$/i, '') + '.pdf';
      const blob = new Blob([new Uint8Array(mergedBytes)], { type: 'application/pdf' });
      const url = registerUrl(URL.createObjectURL(blob));

      const result: DownloadResult = {
        url,
        name: safeName,
        size: blob.size,
        pageCount: mergedDoc.getPageCount(),
      };
      setMergeResult(result);
      triggerDownload(url, safeName);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to merge PDFs.');
    } finally {
      setBusy(false);
    }
  };

  const toggleSplitPage = (pageNum: number) => {
    setError(null);
    clearSplitResults();
    setSelectedPages((prev) => {
      const exists = prev.includes(pageNum);
      const next = exists ? prev.filter((n) => n !== pageNum) : [...prev, pageNum].sort((a, b) => a - b);
      setRangeInput(next.join(', '));
      return next;
    });
  };

  const handleRangeChange = (value: string) => {
    setRangeInput(value);
    setError(null);
    clearSplitResults();
    if (!splitFile) return;
    const parsed = parsePageRange(value, splitFile.pageCount);
    if (!parsed.error) {
      setSelectedPages(parsed.pages);
    }
  };

  const handleSplitSubmit = async () => {
    if (!splitFile) {
      setError('Upload a PDF file first.');
      return;
    }
    setError(null);
    clearSplitResults();
    setBusy(true);

    try {
      const srcDoc = await PDFDocument.load(splitFile.bytes);
      const baseName = splitFile.name.replace(/\.pdf$/i, '');

      if (splitMode === 'extract') {
        const parsed = parsePageRange(rangeInput, splitFile.pageCount);
        if (parsed.error) {
          setError(parsed.error);
          setBusy(false);
          return;
        }
        const outDoc = await PDFDocument.create();
        const copied = await outDoc.copyPages(
          srcDoc,
          parsed.pages.map((p) => p - 1)
        );
        copied.forEach((page) => outDoc.addPage(page));
        const outBytes = await outDoc.save();
        const blob = new Blob([new Uint8Array(outBytes)], { type: 'application/pdf' });
        const url = registerUrl(URL.createObjectURL(blob));
        const name = `${baseName}-pages-${parsed.pages.join('-')}.pdf`;
        setSplitResults([{ url, name, size: blob.size, pageCount: outDoc.getPageCount() }]);
        triggerDownload(url, name);
      } else {
        const outputs: DownloadResult[] = [];
        for (let i = 0; i < splitFile.pageCount; i += 1) {
          const singleDoc = await PDFDocument.create();
          const [copiedPage] = await singleDoc.copyPages(srcDoc, [i]);
          singleDoc.addPage(copiedPage);
          const outBytes = await singleDoc.save();
          const blob = new Blob([new Uint8Array(outBytes)], { type: 'application/pdf' });
          const url = registerUrl(URL.createObjectURL(blob));
          outputs.push({
            url,
            name: `${baseName}-page-${i + 1}.pdf`,
            size: blob.size,
            pageCount: 1,
          });
        }
        setSplitResults(outputs);
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to split PDF.');
    } finally {
      setBusy(false);
    }
  };

  const totalMergePages = mergeFiles.reduce((sum, f) => sum + f.pageCount, 0);

  return (
    <div className="space-y-5">
      {/* Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          className="inline-flex items-center p-1 rounded-full bg-orange-100/80 border border-orange-200/70"
          role="tablist"
          aria-label="PDF tool mode"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'merge'}
            onClick={() => {
              setMode('merge');
              setError(null);
            }}
            className={`min-h-[40px] px-4 rounded-full text-sm font-semibold inline-flex items-center gap-2 transition-all whitespace-nowrap cursor-pointer ${
              mode === 'merge'
                ? 'bg-[#EA580C] text-white shadow-md shadow-orange-600/25'
                : 'text-[#7C2D12] hover:bg-white/60'
            }`}
          >
            <FilePlus2 className="w-4 h-4" />
            Merge PDFs
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'split'}
            onClick={() => {
              setMode('split');
              setError(null);
            }}
            className={`min-h-[40px] px-4 rounded-full text-sm font-semibold inline-flex items-center gap-2 transition-all whitespace-nowrap cursor-pointer ${
              mode === 'split'
                ? 'bg-[#EA580C] text-white shadow-md shadow-orange-600/25'
                : 'text-[#7C2D12] hover:bg-white/60'
            }`}
          >
            <Scissors className="w-4 h-4" />
            Split / Extract
          </button>
        </div>

        <span className="text-xs font-medium text-slate-600">
          Runs 100% locally in your browser · Zero file uploads
        </span>
      </div>

      {/* Error Notice */}
      {error ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-red-50 border border-red-200 text-sm text-red-800"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
          <span>{error}</span>
        </div>
      ) : null}

      {mode === 'merge' ? (
        <div className="space-y-4">
          {/* Dropzone */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              void handleMergeFilesAdded(e.dataTransfer.files);
            }}
            className={`rounded-3xl border-2 border-dashed p-6 text-center transition-colors ${
              isDragging
                ? 'border-[#EA580C] bg-orange-50'
                : 'border-orange-200 bg-white/70 hover:border-orange-300'
            }`}
          >
            <input
              ref={mergeInputRef}
              type="file"
              accept="application/pdf,.pdf"
              multiple
              onChange={(e) => void handleMergeFilesAdded(e.target.files)}
              className="hidden"
            />
            <div className="mx-auto w-12 h-12 rounded-2xl bg-orange-100 text-[#EA580C] flex items-center justify-center mb-3">
              <Upload className="w-5 h-5" />
            </div>
            <p className="font-display font-bold text-[#0B172E] text-base">
              Drop 2 or more PDF files here
            </p>
            <p className="text-sm text-slate-600 mt-1">
              Reorder files anytime before combining them into a single clean PDF.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2.5 mt-4">
              <button
                type="button"
                disabled={busy}
                onClick={() => mergeInputRef.current?.click()}
                className="min-h-[44px] px-5 rounded-full bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
              >
                <FilePlus2 className="w-4 h-4" />
                Select PDF Files
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleLoadSampleMerge()}
                className="min-h-[44px] px-5 rounded-full bg-white hover:bg-orange-50 text-[#9A3412] border border-orange-200 text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
              >
                <Sparkles className="w-4 h-4" />
                Try 2 Sample PDFs
              </button>
            </div>
          </div>

          {/* File list */}
          {mergeFiles.length > 0 ? (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-xs font-medium text-slate-600 px-1">
                <span>
                  {mergeFiles.length} {mergeFiles.length === 1 ? 'file' : 'files'} ·{' '}
                  <span className="tabular-nums">{totalMergePages}</span> total pages
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setMergeFiles([]);
                    clearMergeResult();
                    setError(null);
                  }}
                  className="text-[#C2410C] hover:underline cursor-pointer"
                >
                  Clear all
                </button>
              </div>

              <ul className="space-y-2">
                {mergeFiles.map((file, index) => (
                  <li
                    key={file.id}
                    className="flex items-center gap-3 p-3 rounded-2xl bg-white/90 border border-slate-200/80 shadow-sm"
                  >
                    <div className="w-10 h-10 rounded-xl bg-orange-100 text-[#EA580C] font-display font-bold text-sm flex items-center justify-center shrink-0 tabular-nums">
                      {index + 1}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-[#0B172E] truncate">{file.name}</p>
                      <p className="text-xs text-slate-500 tabular-nums">
                        {file.pageCount} {file.pageCount === 1 ? 'page' : 'pages'} · {formatBytes(file.size)}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        aria-label={`Move ${file.name} up`}
                        disabled={index === 0}
                        onClick={() => moveMergeFile(index, -1)}
                        className="w-9 h-9 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-600 disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowUp className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Move ${file.name} down`}
                        disabled={index === mergeFiles.length - 1}
                        onClick={() => moveMergeFile(index, 1)}
                        className="w-9 h-9 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-600 disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowDown className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Remove ${file.name}`}
                        onClick={() => removeMergeFile(file.id)}
                        className="w-9 h-9 rounded-full hover:bg-red-50 flex items-center justify-center text-slate-500 hover:text-red-600 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <input
                  type="text"
                  value={mergeOutputName}
                  onChange={(e) => setMergeOutputName(e.target.value)}
                  aria-label="Output PDF file name"
                  placeholder="nexora-merged.pdf"
                  className="flex-1 min-h-[46px] px-4 rounded-2xl bg-white border border-slate-200 text-sm text-[#0B172E] focus:outline-none focus:ring-2 focus:ring-[#EA580C]/40"
                />
                <button
                  type="button"
                  disabled={busy || mergeFiles.length < 2}
                  onClick={() => void handleMergeSubmit()}
                  className="min-h-[46px] px-6 rounded-full bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 shadow-lg shadow-orange-600/25 transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap"
                >
                  {busy ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Merging...
                    </>
                  ) : (
                    <>
                      <Download className="w-4 h-4" />
                      Merge & Download PDF
                    </>
                  )}
                </button>
              </div>
            </div>
          ) : null}

          {mergeResult ? (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-emerald-50 border border-emerald-200">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-emerald-900">
                    Merged PDF ready: {mergeResult.name}
                  </p>
                  <p className="text-xs text-emerald-700 tabular-nums">
                    {mergeResult.pageCount} pages · {formatBytes(mergeResult.size)}
                  </p>
                </div>
              </div>
              <a
                href={mergeResult.url}
                download={mergeResult.name}
                className="min-h-[40px] px-4 rounded-full bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                Download Again
              </a>
            </div>
          ) : null}
        </div>
      ) : (
        <div className="space-y-4">
          {/* Split Dropzone */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              void handleSplitFileAdded(e.dataTransfer.files);
            }}
            className={`rounded-3xl border-2 border-dashed p-6 text-center transition-colors ${
              isDragging
                ? 'border-[#EA580C] bg-orange-50'
                : 'border-orange-200 bg-white/70 hover:border-orange-300'
            }`}
          >
            <input
              ref={splitInputRef}
              type="file"
              accept="application/pdf,.pdf"
              onChange={(e) => void handleSplitFileAdded(e.target.files)}
              className="hidden"
            />
            <div className="mx-auto w-12 h-12 rounded-2xl bg-orange-100 text-[#EA580C] flex items-center justify-center mb-3">
              <FileText className="w-5 h-5" />
            </div>
            <p className="font-display font-bold text-[#0B172E] text-base">
              {splitFile ? splitFile.name : 'Choose a PDF to split or extract pages'}
            </p>
            <p className="text-sm text-slate-600 mt-1 tabular-nums">
              {splitFile
                ? `${splitFile.pageCount} pages · ${formatBytes(splitFile.size)}`
                : 'Pick specific pages like 1-3, 5 or separate every page into individual PDFs.'}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2.5 mt-4">
              <button
                type="button"
                disabled={busy}
                onClick={() => splitInputRef.current?.click()}
                className="min-h-[44px] px-5 rounded-full bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
              >
                <Upload className="w-4 h-4" />
                {splitFile ? 'Replace PDF' : 'Select PDF File'}
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleLoadSampleSplit()}
                className="min-h-[44px] px-5 rounded-full bg-white hover:bg-orange-50 text-[#9A3412] border border-orange-200 text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
              >
                <Sparkles className="w-4 h-4" />
                Try 4-Page Sample
              </button>
            </div>
          </div>

          {splitFile ? (
            <div className="p-4 sm:p-5 rounded-3xl bg-white/90 border border-slate-200/80 space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setSplitMode('extract');
                    clearSplitResults();
                  }}
                  className={`min-h-[40px] px-4 rounded-full text-sm font-semibold transition-colors cursor-pointer ${
                    splitMode === 'extract'
                      ? 'bg-[#0B172E] text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  Extract Selected Pages
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSplitMode('every');
                    clearSplitResults();
                  }}
                  className={`min-h-[40px] px-4 rounded-full text-sm font-semibold transition-colors cursor-pointer ${
                    splitMode === 'every'
                      ? 'bg-[#0B172E] text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  Split Every Page Separately
                </button>
              </div>

              {splitMode === 'extract' ? (
                <div className="space-y-3">
                  <label className="block">
                    <span className="text-xs font-semibold text-slate-600 block mb-1.5">
                      Pages to extract (e.g. 1-2, 4)
                    </span>
                    <input
                      type="text"
                      value={rangeInput}
                      onChange={(e) => handleRangeChange(e.target.value)}
                      placeholder="1-2, 4"
                      className="w-full min-h-[44px] px-4 rounded-2xl bg-slate-50 border border-slate-200 text-sm text-[#0B172E] focus:outline-none focus:ring-2 focus:ring-[#EA580C]/40"
                    />
                  </label>

                  <div>
                    <p className="text-xs font-medium text-slate-500 mb-2">
                      Or tap pages to toggle:
                    </p>
                    <div className="flex flex-wrap gap-2 max-h-36 overflow-y-auto pr-1">
                      {Array.from({ length: Math.min(splitFile.pageCount, 60) }, (_, idx) => {
                        const pageNum = idx + 1;
                        const active = selectedPages.includes(pageNum);
                        return (
                          <button
                            key={pageNum}
                            type="button"
                            onClick={() => toggleSplitPage(pageNum)}
                            className={`min-w-[42px] h-10 px-2.5 rounded-xl text-xs font-bold tabular-nums transition-all cursor-pointer ${
                              active
                                ? 'bg-[#EA580C] text-white shadow-sm'
                                : 'bg-slate-100 text-slate-700 hover:bg-orange-100'
                            }`}
                          >
                            {pageNum}
                          </button>
                        );
                      })}
                      {splitFile.pageCount > 60 ? (
                        <span className="text-xs text-slate-500 self-center pl-1">
                          Type range above for pages 61–{splitFile.pageCount}
                        </span>
                      ) : null}
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-slate-600">
                  Creates <strong className="tabular-nums">{splitFile.pageCount}</strong> separate
                  single-page PDF files ready for instant download below.
                </p>
              )}

              <button
                type="button"
                disabled={busy}
                onClick={() => void handleSplitSubmit()}
                className="min-h-[46px] px-6 rounded-full bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 shadow-lg shadow-orange-600/25 transition-colors cursor-pointer disabled:opacity-50"
              >
                {busy ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <Scissors className="w-4 h-4" />
                    {splitMode === 'extract'
                      ? 'Extract & Download PDF'
                      : `Split into ${splitFile.pageCount} PDFs`}
                  </>
                )}
              </button>
            </div>
          ) : null}

          {splitResults.length > 0 ? (
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm font-semibold text-emerald-900">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>
                    {splitResults.length} {splitResults.length === 1 ? 'file' : 'files'} ready
                  </span>
                </div>
                {splitResults.length > 1 ? (
                  <button
                    type="button"
                    onClick={() => {
                      splitResults.forEach((item, i) => {
                        setTimeout(() => triggerDownload(item.url, item.name), i * 180);
                      });
                    }}
                    className="min-h-[36px] px-3.5 rounded-full bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer"
                  >
                    Download All
                  </button>
                ) : null}
              </div>
              <ul className="space-y-2 max-h-52 overflow-y-auto pr-1">
                {splitResults.map((resItem) => (
                  <li
                    key={resItem.url}
                    className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-white border border-emerald-100"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#0B172E] truncate">{resItem.name}</p>
                      <p className="text-[11px] text-slate-500 tabular-nums">
                        {resItem.pageCount} {resItem.pageCount === 1 ? 'page' : 'pages'} ·{' '}
                        {formatBytes(resItem.size)}
                      </p>
                    </div>
                    <a
                      href={resItem.url}
                      download={resItem.name}
                      className="min-h-[34px] px-3 rounded-full bg-emerald-100 hover:bg-emerald-200 text-emerald-900 text-xs font-semibold inline-flex items-center gap-1 shrink-0"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Save
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
