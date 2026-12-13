import { useEffect, useState } from 'react';
import { Download, Smartphone, Monitor, X } from 'lucide-react';

interface PWAInstallModalProps {
  isOpen: boolean;
  isInstallable: boolean;
  isIOS: boolean;
  onTriggerNativeInstall: () => Promise<boolean>;
  onClose: () => void;
}

const DESKTOP_ICON_PREVIEW = '/pwa-512x512.png';

export function PWAInstallModal({
  isOpen,
  isInstallable,
  isIOS,
  onTriggerNativeInstall,
  onClose,
}: PWAInstallModalProps) {
  const [iconFailed, setIconFailed] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pwa-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#162B47]/65 backdrop-blur-xs p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md rounded-2xl border border-[#DFD1BA] bg-[#FFFDF9] p-6 shadow-2xl space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 id="pwa-modal-title" className="text-lg font-bold text-[#241E1A] font-display-story">
              桌面圖示與 App 安裝
            </h3>
            <p className="mt-0.5 text-xs text-[#6B5D4D]">
              花栗鼠與貓熊捧著梵谷《星夜》的專屬桌面捷徑圖示
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="關閉視窗"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F3ECDD] text-[#4A3F35] hover:bg-[#E7DCC7] transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Desktop Icon Showcase */}
        <div className="flex items-center gap-4 rounded-xl border border-[#E4D8C4] bg-[#FAF4E8] p-4">
          <div className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl border border-[#D4C3A3] bg-white shadow-sm">
            {!iconFailed ? (
              <img
                src={DESKTOP_ICON_PREVIEW}
                alt="花栗鼠與貓熊拿著梵谷星夜名畫的桌面圖示"
                referrerPolicy="no-referrer"
                onError={() => setIconFailed(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-[#1E3A5F] text-xs font-semibold text-[#F3E2B8]">
                007長圖工坊
              </div>
            )}
          </div>
          <div className="min-w-0 space-y-1">
            <p className="text-sm font-bold text-[#241E1A]">007長圖工坊</p>
            <p className="text-xs text-[#6B5D4D] leading-relaxed">
              支援獨立視窗啟動與離線快取，隨時開啟長圖拼接工作台。
            </p>
            <p className="font-mono text-[11px] text-[#8A765F] tabular-nums">
              192×192 · 512×512 PNG · Apple Touch Icon
            </p>
          </div>
        </div>

        {/* Platform Install Instructions / Action */}
        <div className="space-y-3 text-xs text-[#4A3F35] leading-relaxed">
          {isInstallable ? (
            <button
              type="button"
              onClick={async () => {
                const ok = await onTriggerNativeInstall();
                if (ok) onClose();
              }}
              className="flex w-full min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#B93829] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#9B2C1F] transition-colors cursor-pointer"
            >
              <Monitor className="h-4 w-4" aria-hidden="true" />
              <span>立即安裝到桌面</span>
            </button>
          ) : isIOS ? (
            <div className="rounded-xl border border-[#E4D8C4] bg-white p-3.5 space-y-1.5">
              <div className="flex items-center gap-1.5 font-semibold text-[#1E3A5F]">
                <Smartphone className="h-4 w-4" aria-hidden="true" />
                <span>iPhone / iPad Safari 安裝步驟</span>
              </div>
              <p>1. 點擊 Safari 下方工具列的「分享」圖示。</p>
              <p>2. 往下滑動並選擇「加入主畫面」，即可顯示花栗鼠與貓熊桌面圖示。</p>
            </div>
          ) : (
            <div className="rounded-xl border border-[#E4D8C4] bg-white p-3.5 space-y-1.5">
              <div className="flex items-center gap-1.5 font-semibold text-[#1E3A5F]">
                <Monitor className="h-4 w-4" aria-hidden="true" />
                <span>桌面瀏覽器安裝方式</span>
              </div>
              <p>
                若目前於預覽框架中開啟，請先在新分頁開啟應用程式網址，再點擊瀏覽器網址列右側的「安裝 007長圖工坊」圖示，即可固定至桌面或 Dock。
              </p>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2.5">
          <a
            href={DESKTOP_ICON_PREVIEW}
            download="007_vangogh_chipmunk_panda_icon.png"
            className="inline-flex min-h-[40px] flex-grow items-center justify-center gap-2 rounded-xl border border-[#D4C3A3] bg-[#FAF4E8] px-4 py-2 text-xs font-semibold text-[#241E1A] hover:bg-[#F1E6D2] transition-colors"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>下載 512px 桌面圖示</span>
          </a>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] rounded-xl border border-[#E4D8C4] bg-white px-4 py-2 text-xs font-medium text-[#4A3F35] hover:bg-[#FAF4E8] transition-colors cursor-pointer"
          >
            關閉
          </button>
        </div>
      </div>
    </div>
  );
}
