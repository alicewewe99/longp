import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Monitor, WifiOff, X } from 'lucide-react';
import { Header } from './components/Header';
import { ImageListPanel } from './components/ImageListPanel';
import { SettingsPanel } from './components/SettingsPanel';
import { PreviewCanvasPanel } from './components/PreviewCanvasPanel';
import { ExportModal } from './components/ExportModal';
import { PWAInstallModal } from './components/PWAInstallModal';
import { useOnlineStatus, usePWAInstall } from './hooks/usePWAInstall';
import { StitchedImageItem, StitchSettings } from './types/stitcher';
import {
  computeStitchLayout,
  createSampleForestImages,
  loadImagesFromFiles,
  renderToCanvas,
} from './utils/canvasStitcher';

const SETTINGS_STORAGE_KEY = 'folk_007_stitcher_settings_v1';
const FOLK_BANNER_IMAGE = '/src/assets/images/folk_starry_backdrop_1797143024143.jpg';
const DESKTOP_ICON_PREVIEW = '/pwa-512x512.png';

const DEFAULT_SETTINGS: StitchSettings = {
  direction: 'vertical',
  alignMode: 'fit-max',
  gap: 0,
  padding: 0,
  bgColor: '#FAF4E8',
  qualityMultiplier: 1.5,
  format: 'image/png',
};

function loadSavedSettings(): StitchSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<StitchSettings>;
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export default function App() {
  const [images, setImages] = useState<StitchedImageItem[]>([]);
  const [settings, setSettings] = useState<StitchSettings>(loadSavedSettings);
  const [notice, setNotice] = useState<{ kind: 'info' | 'warning'; text: string } | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [isInstallModalOpen, setIsInstallModalOpen] = useState(false);
  const [bannerImgFailed, setBannerImgFailed] = useState(false);
  const [iconImgFailed, setIconImgFailed] = useState(false);

  const [exportResult, setExportResult] = useState<{
    url: string;
    fileName: string;
    width: number;
    height: number;
    blobSize: number;
  } | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const isOnline = useOnlineStatus();

  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // Ignore storage quota issues
    }
  }, [settings]);

  useEffect(() => {
    return () => {
      if (exportResult?.url) {
        URL.revokeObjectURL(exportResult.url);
      }
    };
  }, [exportResult]);

  const layoutInfo = useMemo(
    () => computeStitchLayout(images, settings),
    [images, settings]
  );

  const handleFilesAdded = useCallback(async (fileList: FileList | File[]) => {
    const { items, skippedCount } = await loadImagesFromFiles(fileList);
    if (items.length > 0) {
      setImages((prev) => [...prev, ...items]);
    }
    if (skippedCount > 0) {
      setNotice({
        kind: 'warning',
        text: `已略過 ${skippedCount} 個非圖片或無法讀取的檔案。`,
      });
    } else if (items.length > 0) {
      setNotice({
        kind: 'info',
        text: `已成功加入 ${items.length} 張圖片。`,
      });
    }
  }, []);

  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      const imageFiles: File[] = [];
      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        if (item.type.startsWith('image/')) {
          const file = item.getAsFile();
          if (file) {
            const ext = item.type.split('/')[1] || 'png';
            const renamed = new File(
              [file],
              `clipboard_${Date.now()}_${i + 1}.${ext}`,
              { type: item.type }
            );
            imageFiles.push(renamed);
          }
        }
      }
      if (imageFiles.length > 0) {
        e.preventDefault();
        void handleFilesAdded(imageFiles);
      }
    };

    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, [handleFilesAdded]);

  const handleMoveItem = useCallback((index: number, direction: -1 | 1) => {
    setImages((prev) => {
      const target = index + direction;
      if (target < 0 || target >= prev.length) return prev;
      const next = [...prev];
      const temp = next[index];
      next[index] = next[target];
      next[target] = temp;
      return next;
    });
  }, []);

  const handleReorderItem = useCallback((fromIndex: number, toIndex: number) => {
    setImages((prev) => {
      if (
        fromIndex < 0 ||
        toIndex < 0 ||
        fromIndex >= prev.length ||
        toIndex >= prev.length ||
        fromIndex === toIndex
      ) {
        return prev;
      }
      const next = [...prev];
      const [moved] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, moved);
      return next;
    });
  }, []);

  const handleRemoveItem = useCallback((index: number) => {
    setImages((prev) => prev.filter((_, idx) => idx !== index));
  }, []);

  const handleReverseAll = useCallback(() => {
    setImages((prev) => [...prev].reverse());
  }, []);

  const handleClearAll = useCallback(() => {
    setImages([]);
    setNotice(null);
  }, []);

  const handleLoadSample = useCallback(async () => {
    const samples = await createSampleForestImages();
    setImages(samples);
    setNotice({
      kind: 'info',
      text: '已載入 3 張 007 星夜美術館水粉圖卡，可自由調整間距、底色與方向。',
    });
  }, []);

  const handleDownload = useCallback(() => {
    if (images.length === 0) return;
    setIsExporting(true);

    const exportCanvas = canvasRef.current ?? document.createElement('canvas');
    const renderedLayout = renderToCanvas(exportCanvas, images, settings);

    if (renderedLayout.width === 0 || renderedLayout.height === 0) {
      setIsExporting(false);
      return;
    }

    const extension =
      settings.format === 'image/jpeg'
        ? 'jpg'
        : settings.format === 'image/webp'
          ? 'webp'
          : 'png';
    const qualityArg = settings.format === 'image/png' ? 1.0 : 0.94;

    exportCanvas.toBlob(
      (blob) => {
        setIsExporting(false);
        if (!blob) {
          setNotice({
            kind: 'warning',
            text: '圖片匯出失敗，請嘗試降低解析度倍率為 1x 後再試一次。',
          });
          return;
        }
        const url = URL.createObjectURL(blob);
        setExportResult({
          url,
          fileName: `007_starry_stitched_${Date.now()}.${extension}`,
          width: renderedLayout.width,
          height: renderedLayout.height,
          blobSize: blob.size,
        });
      },
      settings.format,
      qualityArg
    );
  }, [images, settings]);

  return (
    <div id="top" className="folk-paper-bg min-h-screen flex flex-col text-[#241E1A]">
      <Header
        imageCount={images.length}
        onDownload={handleDownload}
        onLoadSample={handleLoadSample}
        onOpenInstallModal={() => setIsInstallModalOpen(true)}
        isExporting={isExporting}
        isInstalled={isInstalled}
      />

      <main className="mx-auto w-full max-w-[1380px] flex-grow px-4 py-6 sm:px-6 lg:px-8 space-y-5">
        {/* Folk Pattern Gouache & Starry Night Atelier Banner */}
        <section className="relative overflow-hidden rounded-2xl border border-[#DFD1BA] bg-[#1E3A5F] text-[#FAF4E8]">
          {!bannerImgFailed && (
            <img
              src={FOLK_BANNER_IMAGE}
              alt="民谷圖案水粉童話與星夜水彩花卉背景"
              referrerPolicy="no-referrer"
              onError={() => setBannerImgFailed(true)}
              className="absolute inset-0 h-full w-full object-cover opacity-35"
            />
          )}
          <div className="relative flex flex-col gap-4 bg-gradient-to-r from-[#162B47]/92 via-[#1E3A5F]/82 to-[#162B47]/70 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4 min-w-0">
              <button
                type="button"
                onClick={() => setIsInstallModalOpen(true)}
                title="檢視並安裝花栗鼠與貓熊梵谷桌面圖示"
                className="h-16 w-16 shrink-0 overflow-hidden rounded-2xl border-2 border-[#E9B949]/75 bg-[#FAF4E8] shadow-md transition-transform hover:scale-105 cursor-pointer"
              >
                {!iconImgFailed ? (
                  <img
                    src={DESKTOP_ICON_PREVIEW}
                    alt="花栗鼠與貓熊拿著梵谷名畫的桌面圖示"
                    referrerPolicy="no-referrer"
                    onError={() => setIconImgFailed(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className="flex h-full w-full items-center justify-center text-xs font-bold text-[#1E3A5F]">
                    007
                  </span>
                )}
              </button>
              <div className="min-w-0">
                <p className="text-xs font-medium text-[#F3E2B8]">
                  Folk Pattern Gouache Tale · Starry Night Watercolour Whimsy
                </p>
                <h1 className="font-display-story mt-0.5 text-lg sm:text-xl font-bold text-[#FAF4E8] text-balance">
                  貓熊與花栗鼠的 007 星夜美術館拼接任務
                </h1>
              </div>
            </div>

            {!isInstalled && (
              <div className="shrink-0">
                <button
                  type="button"
                  onClick={() => setIsInstallModalOpen(true)}
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-[#F3E2B8]/40 bg-[#FAF4E8] px-4 py-2 text-xs font-bold text-[#162B47] shadow-xs hover:bg-[#F3E2B8] transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Monitor className="h-4 w-4 text-[#B93829]" aria-hidden="true" />
                  <span>{isInstallable ? '安裝桌面 App' : '取得桌面圖示'}</span>
                </button>
              </div>
            )}
          </div>
        </section>

        {notice && (
          <div
            role="status"
            className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-2.5 text-xs font-medium ${
              notice.kind === 'warning'
                ? 'border-[#C68B2C]/50 bg-[#FDF6E4] text-[#593A0A]'
                : 'border-[#E4D8C4] bg-[#FFFDF9] text-[#4A3F35]'
            }`}
          >
            <span>{notice.text}</span>
            <button
              type="button"
              onClick={() => setNotice(null)}
              aria-label="關閉提示"
              className="rounded-md p-1 text-[#6B5D4D] hover:bg-[#F3ECDD] hover:text-[#241E1A] cursor-pointer"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
          <div className="flex flex-col gap-4 lg:col-span-5">
            <ImageListPanel
              images={images}
              onFilesAdded={handleFilesAdded}
              onMoveItem={handleMoveItem}
              onReorderItem={handleReorderItem}
              onRemoveItem={handleRemoveItem}
              onReverseAll={handleReverseAll}
              onClearAll={handleClearAll}
              onLoadSample={handleLoadSample}
            />
            <SettingsPanel settings={settings} onChange={setSettings} />
          </div>

          <div className="lg:col-span-7">
            <PreviewCanvasPanel
              canvasRef={canvasRef}
              images={images}
              settings={settings}
              layoutInfo={layoutInfo}
              onLoadSample={handleLoadSample}
              onOpenInstallModal={() => setIsInstallModalOpen(true)}
              isInstalled={isInstalled}
            />
          </div>
        </div>
      </main>

      <footer className="border-t border-[#E4D8C4] bg-[#FFFDF9]/80 py-4 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-[1380px] flex-wrap items-center justify-between gap-2 text-xs text-[#6B5D4D]">
          <span>007 星夜畫廊長圖工坊 · 所有圖片皆於本機瀏覽器端無損處理</span>
          <span className="font-mono tabular-nums">支援拖曳排序 · Ctrl+V 貼上 · PWA 離線安裝</span>
        </div>
      </footer>

      {!isOnline && (
        <div
          role="status"
          className="fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-xl bg-[#1E3A5F] px-3.5 py-2 text-xs font-medium text-[#FAF4E8] shadow-lg"
        >
          <WifiOff className="h-3.5 w-3.5 text-[#E9B949]" aria-hidden="true" />
          <span>離線模式運行中 · 本機圖片拼接功能完全可用</span>
        </div>
      )}

      <ExportModal
        isOpen={exportResult !== null}
        imageUrl={exportResult?.url ?? null}
        fileName={exportResult?.fileName ?? '007_starry_stitched.png'}
        width={exportResult?.width ?? 0}
        height={exportResult?.height ?? 0}
        blobSize={exportResult?.blobSize ?? 0}
        onClose={() => setExportResult(null)}
      />

      <PWAInstallModal
        isOpen={isInstallModalOpen}
        isInstallable={isInstallable}
        isIOS={isIOS}
        onTriggerNativeInstall={install}
        onClose={() => setIsInstallModalOpen(false)}
      />
    </div>
  );
}
