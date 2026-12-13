import { useEffect, useState } from 'react';
import { Maximize2, Minimize2, AlertTriangle, Monitor } from 'lucide-react';
import { StitchedImageItem, StitchLayoutResult, StitchSettings } from '../types/stitcher';
import { renderToCanvas } from '../utils/canvasStitcher';

interface PreviewCanvasPanelProps {
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  images: StitchedImageItem[];
  settings: StitchSettings;
  layoutInfo: StitchLayoutResult;
  onLoadSample: () => void;
  onOpenInstallModal: () => void;
  isInstalled: boolean;
}

const HERO_007_ILLUSTRATION = '/src/assets/images/hero_007_adventure_duo_1797143022915.jpg';

export function PreviewCanvasPanel({
  canvasRef,
  images,
  settings,
  layoutInfo,
  onLoadSample,
  onOpenInstallModal,
  isInstalled,
}: PreviewCanvasPanelProps) {
  const [fitToWidth, setFitToWidth] = useState(true);
  const [heroFailed, setHeroFailed] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    renderToCanvas(canvas, images, settings);
  }, [canvasRef, images, settings]);

  return (
    <section
      id="preview-section"
      className="flex h-full flex-col rounded-2xl border border-[#E4D8C4] bg-[#FFFDF9] p-5"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <h2 className="text-sm font-bold text-[#241E1A]">即時預覽合成畫布</h2>
          <span className="font-mono text-xs text-[#6B5D4D] tabular-nums">
            {images.length > 0
              ? `${layoutInfo.width} × ${layoutInfo.height} px`
              : '0 × 0 px'}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {!isInstalled && (
            <button
              type="button"
              onClick={onOpenInstallModal}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#1E3A5F]/25 bg-[#EDF2F8] px-3 py-1 text-xs font-semibold text-[#1E3A5F] hover:bg-[#DCE6F2] transition-colors whitespace-nowrap cursor-pointer md:hidden"
            >
              <Monitor className="h-3.5 w-3.5" aria-hidden="true" />
              <span>桌面圖示</span>
            </button>
          )}
          {images.length > 0 && (
            <button
              type="button"
              onClick={() => setFitToWidth((prev) => !prev)}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#DFD1BA] bg-white px-3 py-1 text-xs font-medium text-[#4A3F35] hover:bg-[#FAF4E8] transition-colors whitespace-nowrap cursor-pointer"
            >
              {fitToWidth ? (
                <>
                  <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>切換 100% 原比例</span>
                </>
              ) : (
                <>
                  <Minimize2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>自動符合視窗</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {layoutInfo.exceedsBrowserLimit && (
        <div
          role="alert"
          className="mb-3 flex items-start gap-2.5 rounded-xl border border-[#C68B2C]/50 bg-[#FDF6E4] px-3.5 py-2.5 text-xs text-[#593A0A]"
        >
          <AlertTriangle className="h-4 w-4 shrink-0 text-[#B93829] mt-0.5" aria-hidden="true" />
          <span>
            目前輸出尺寸已接近瀏覽器畫布上限（16,384 px），若下載發生空白，請將「輸出解析度倍率」調為 1x。
          </span>
        </div>
      )}

      <div className="preview-checker-bg relative flex flex-grow items-center justify-center overflow-auto rounded-xl border border-[#E4D8C4] p-4 min-h-[460px] lg:min-h-[680px]">
        {images.length === 0 ? (
          <div className="flex max-w-lg flex-col items-center text-center py-6">
            <div className="animate-gentle-float mb-5 w-full max-w-[380px] aspect-4/3 overflow-hidden rounded-2xl border border-[#DFD1BA] bg-[#FAF4E8] shadow-sm">
              {!heroFailed ? (
                <img
                  src={HERO_007_ILLUSTRATION}
                  alt="貓熊與花栗鼠扮演 007 探員在星夜水彩美術館冒險的民俗水粉插畫"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center bg-[#1E3A5F] text-[#F3E2B8] p-6">
                  <span className="font-display-story text-lg font-bold">
                    007 星夜畫廊長圖工坊
                  </span>
                  <span className="mt-1 text-xs text-[#FAF4E8]/80">
                    貓熊與花栗鼠的民谷水粉冒險
                  </span>
                </div>
              )}
            </div>
            <h3 className="font-display-story text-lg font-bold text-[#241E1A] text-balance">
              007 貓熊與花栗鼠已就位，準備拼接你的長圖故事
            </h3>
            <p className="mt-1.5 max-w-md text-sm text-[#5C4E3F] leading-relaxed">
              從左側上傳截圖或攝影作品，或是直接載入「007 星夜美術館」水粉範例圖卡，即時檢視高畫質長卷成果。
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={onLoadSample}
                className="inline-flex min-h-[42px] items-center rounded-xl bg-[#B93829] px-5 py-2 text-sm font-semibold text-white shadow-xs hover:bg-[#9B2C1F] transition-colors cursor-pointer"
              >
                載入 007 冒險範例圖卡
              </button>
              {!isInstalled && (
                <button
                  type="button"
                  onClick={onOpenInstallModal}
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#1E3A5F]/30 bg-[#FFFDF9] px-4 py-2 text-sm font-semibold text-[#1E3A5F] hover:bg-[#EDF2F8] transition-colors cursor-pointer"
                >
                  <Monitor className="h-4 w-4" aria-hidden="true" />
                  <span>檢視桌面圖示與安裝</span>
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="w-full flex justify-center">
            <canvas
              ref={canvasRef}
              className={`rounded-lg shadow-md bg-white ${
                fitToWidth ? 'max-w-full h-auto block' : 'max-w-none block'
              }`}
            />
          </div>
        )}
      </div>
    </section>
  );
}
