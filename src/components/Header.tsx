import { Download } from 'lucide-react';

interface HeaderProps {
  imageCount: number;
  onDownload: () => void;
  onLoadSample: () => void;
  onOpenInstallModal: () => void;
  isExporting: boolean;
  isInstalled: boolean;
}

export function Header({
  imageCount,
  onDownload,
  onLoadSample,
  onOpenInstallModal,
  isExporting,
  isInstalled,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-[#E4D8C4] bg-[#FAF4E8]/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1380px] items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#top"
          className="font-display-story text-lg font-bold tracking-tight text-[#241E1A] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B93829]"
        >
          007 星夜長圖工坊
        </a>

        {/* Zone 2: Concise single-line navigation links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#5C4E3F]">
          <a
            href="#upload-section"
            className="hover:text-[#B93829] transition-colors whitespace-nowrap shrink-0"
          >
            上傳圖片
          </a>
          <a
            href="#settings-section"
            className="hover:text-[#B93829] transition-colors whitespace-nowrap shrink-0"
          >
            拼接設定
          </a>
          <a
            href="#list-section"
            className="hover:text-[#B93829] transition-colors whitespace-nowrap shrink-0"
          >
            排序清單
          </a>
          <button
            type="button"
            onClick={onLoadSample}
            className="hover:text-[#B93829] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            載入範例
          </button>
          {!isInstalled && (
            <button
              type="button"
              onClick={onOpenInstallModal}
              className="hover:text-[#1E3A5F] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              桌面圖示
            </button>
          )}
        </nav>

        {/* Zone 3: Single primary action button */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onDownload}
            disabled={imageCount === 0 || isExporting}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-[#B93829] px-4 py-2 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#9B2C1F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B93829] disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>{isExporting ? '輸出中…' : '下載高清長圖'}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
