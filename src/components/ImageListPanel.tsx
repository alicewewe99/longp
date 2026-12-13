import { useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  GripVertical,
  ImagePlus,
  Trash2,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { StitchedImageItem } from '../types/stitcher';
import { formatBytes } from '../utils/canvasStitcher';

interface ImageListPanelProps {
  images: StitchedImageItem[];
  onFilesAdded: (files: FileList | File[]) => void;
  onMoveItem: (index: number, direction: -1 | 1) => void;
  onReorderItem: (fromIndex: number, toIndex: number) => void;
  onRemoveItem: (index: number) => void;
  onReverseAll: () => void;
  onClearAll: () => void;
  onLoadSample: () => void;
}

export function ImageListPanel({
  images,
  onFilesAdded,
  onMoveItem,
  onReorderItem,
  onRemoveItem,
  onReverseAll,
  onClearAll,
  onLoadSample,
}: ImageListPanelProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDraggingFiles, setIsDraggingFiles] = useState(false);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onFilesAdded(e.target.files);
      e.target.value = '';
    }
  };

  const handleDropzoneDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingFiles(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onFilesAdded(e.dataTransfer.files);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      {/* 01. Upload Card */}
      <section
        id="upload-section"
        className="rounded-2xl border border-[#E4D8C4] bg-[#FFFDF9] p-5"
      >
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-bold text-[#241E1A]">01. 上傳圖片檔案</h2>
          <span className="text-xs text-[#6B5D4D] font-mono tabular-nums">
            {images.length} 張已選取
          </span>
        </div>

        <label
          htmlFor="stitch-file-input"
          onDragOver={(e) => {
            e.preventDefault();
            setIsDraggingFiles(true);
          }}
          onDragLeave={() => setIsDraggingFiles(false)}
          onDrop={handleDropzoneDrop}
          className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-6 text-center transition-colors cursor-pointer ${
            isDraggingFiles
              ? 'border-[#1E3A5F] bg-[#EDF2F8]'
              : 'border-[#CFC0A8] bg-[#FAF4E8] hover:border-[#B93829] hover:bg-[#F7EBDC]'
          }`}
        >
          <div className="mb-2.5 flex h-11 w-11 items-center justify-center rounded-xl border border-[#DFD1BA] bg-[#FFFDF9] text-[#B93829] shadow-xs">
            <ImagePlus className="h-5 w-5" aria-hidden="true" />
          </div>
          <span className="text-sm font-semibold text-[#241E1A]">
            點擊或拖曳多張圖片到此處
          </span>
          <span className="mt-1 text-xs text-[#6B5D4D]">
            支援 PNG · JPG · WEBP · 也可直接貼上剪貼簿截圖
          </span>
        </label>

        <input
          ref={fileInputRef}
          id="stitch-file-input"
          type="file"
          multiple
          accept="image/*"
          onChange={handleFileChange}
          className="sr-only"
        />
      </section>

      {/* 03. Reorderable Queue */}
      <section
        id="list-section"
        className="rounded-2xl border border-[#E4D8C4] bg-[#FFFDF9] p-5 flex flex-col"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <h2 className="text-sm font-bold text-[#241E1A]">03. 圖片排序與清單</h2>

          <div className="flex items-center gap-2">
            {images.length > 1 && (
              <button
                type="button"
                onClick={onReverseAll}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#DFD1BA] bg-white px-2.5 py-1 text-xs font-medium text-[#4A3F35] hover:bg-[#FAF4E8] transition-colors whitespace-nowrap cursor-pointer"
              >
                <ArrowUpDown className="h-3.5 w-3.5" aria-hidden="true" />
                <span>反轉順序</span>
              </button>
            )}
            {images.length > 0 && (
              <button
                type="button"
                onClick={onClearAll}
                className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-[#DFD1BA] bg-white px-2.5 py-1 text-xs font-medium text-[#6B5D4D] hover:border-[#B93829]/40 hover:bg-[#FDF2F0] hover:text-[#B93829] transition-colors whitespace-nowrap cursor-pointer"
              >
                清空全部
              </button>
            )}
          </div>
        </div>

        {images.length === 0 ? (
          <div className="rounded-xl border border-[#EDE3D2] bg-[#FAF4E8] px-4 py-7 text-center">
            <p className="text-sm font-semibold text-[#241E1A]">尚未加入任何圖片</p>
            <p className="mt-1 text-xs text-[#6B5D4D]">
              上傳截圖或照片後，可在此處拖曳或使用上下按鈕調整拼接順序。
            </p>
            <button
              type="button"
              onClick={onLoadSample}
              className="mt-4 inline-flex min-h-[40px] items-center rounded-xl border border-[#C68B2C]/40 bg-[#F3E2B8] px-4 py-2 text-xs font-semibold text-[#4A2E07] hover:bg-[#EBD399] transition-colors cursor-pointer"
            >
              載入 007 星夜冒險範例圖卡
            </button>
          </div>
        ) : (
          <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
            <AnimatePresence initial={false}>
              {images.map((item, index) => {
                const isBeingDragged = draggedIndex === index;
                const isDropTarget = dragOverIndex === index && draggedIndex !== index;

                return (
                  <motion.div
                    key={item.id}
                    layout
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                    draggable
                    onDragStart={() => setDraggedIndex(index)}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDragOverIndex(index);
                    }}
                    onDragLeave={() => {
                      if (dragOverIndex === index) setDragOverIndex(null);
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      if (draggedIndex !== null && draggedIndex !== index) {
                        onReorderItem(draggedIndex, index);
                      }
                      setDraggedIndex(null);
                      setDragOverIndex(null);
                    }}
                    onDragEnd={() => {
                      setDraggedIndex(null);
                      setDragOverIndex(null);
                    }}
                    className={`flex items-center justify-between gap-2 rounded-xl border p-2.5 transition-colors ${
                      isBeingDragged
                        ? 'opacity-50 border-[#1E3A5F] bg-[#EDF2F8]'
                        : isDropTarget
                          ? 'border-[#B93829] bg-[#FDF2F0]'
                          : 'border-[#E4D8C4] bg-[#FAF4E8] hover:border-[#CFC0A8]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="cursor-grab text-[#8A765F] hover:text-[#241E1A] shrink-0"
                        title="拖曳排序"
                      >
                        <GripVertical className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <span className="w-5 text-center font-mono text-xs font-semibold text-[#B93829] tabular-nums shrink-0">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <img
                        src={item.src}
                        alt={item.name}
                        referrerPolicy="no-referrer"
                        className="h-11 w-11 shrink-0 rounded-lg border border-[#DFD1BA] object-cover bg-white"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-[#241E1A]">
                          {item.name}
                        </p>
                        <p className="mt-0.5 text-[11px] font-mono text-[#6B5D4D] tabular-nums">
                          {item.width} × {item.height} px · {formatBytes(item.fileSize)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => onMoveItem(index, -1)}
                        disabled={index === 0}
                        aria-label={`將 ${item.name} 往上移動`}
                        title="往上移動"
                        className="flex h-9 w-9 items-center justify-center rounded-lg text-[#5C4E3F] hover:bg-white hover:text-[#241E1A] disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
                      >
                        <ArrowUp className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onMoveItem(index, 1)}
                        disabled={index === images.length - 1}
                        aria-label={`將 ${item.name} 往下移動`}
                        title="往下移動"
                        className="flex h-9 w-9 items-center justify-center rounded-lg text-[#5C4E3F] hover:bg-white hover:text-[#241E1A] disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
                      >
                        <ArrowDown className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(index)}
                        aria-label={`刪除 ${item.name}`}
                        title="刪除圖片"
                        className="flex h-9 w-9 items-center justify-center rounded-lg text-[#6B5D4D] hover:bg-[#FDF2F0] hover:text-[#B93829] transition-colors cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </section>
    </div>
  );
}
