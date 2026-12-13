import { useEffect } from 'react';
import { Download, X } from 'lucide-react';
import { formatBytes } from '../utils/canvasStitcher';

interface ExportModalProps {
  isOpen: boolean;
  imageUrl: string | null;
  fileName: string;
  width: number;
  height: number;
  blobSize: number;
  onClose: () => void;
}

export function ExportModal({
  isOpen,
  imageUrl,
  fileName,
  width,
  height,
  blobSize,
  onClose,
}: ExportModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !imageUrl) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="export-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#162B47]/65 backdrop-blur-xs p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[90vh] w-full max-w-xl flex-col gap-4 rounded-2xl border border-[#DFD1BA] bg-[#FFFDF9] p-5 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 id="export-modal-title" className="font-display-story text-base font-bold text-[#241E1A]">
              高清長圖已完成拼接
            </h3>
            <p className="mt-0.5 text-xs text-[#6B5D4D] font-mono tabular-nums">
              {width} × {height} px · {formatBytes(blobSize)} · 手機用戶可長按圖片儲存
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="關閉預覽視窗"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F3ECDD] text-[#4A3F35] hover:bg-[#E7DCC7] transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="preview-checker-bg flex max-h-[60vh] flex-grow items-center justify-center overflow-auto rounded-xl border border-[#E4D8C4] p-3">
          <img
            src={imageUrl}
            alt="拼接完成的長圖片預覽"
            referrerPolicy="no-referrer"
            className="max-w-full h-auto rounded shadow-sm select-none"
          />
        </div>

        <div className="flex items-center gap-3">
          <a
            href={imageUrl}
            download={fileName}
            className="inline-flex min-h-[42px] flex-grow items-center justify-center gap-2 rounded-xl bg-[#B93829] px-4 py-2 text-sm font-semibold text-white hover:bg-[#9B2C1F] transition-colors"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>儲存圖片檔案</span>
          </a>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[42px] rounded-xl border border-[#DFD1BA] bg-white px-5 py-2 text-sm font-medium text-[#4A3F35] hover:bg-[#FAF4E8] transition-colors cursor-pointer"
          >
            關閉
          </button>
        </div>
      </div>
    </div>
  );
}
