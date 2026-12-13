import {
  AlignMode,
  ExportFormat,
  QualityMultiplier,
  StitchDirection,
  StitchSettings,
} from '../types/stitcher';

interface SettingsPanelProps {
  settings: StitchSettings;
  onChange: (next: StitchSettings) => void;
}

const COLOR_PRESETS = [
  { label: '棉紙米白', value: '#FAF4E8' },
  { label: '純白畫紙', value: '#FFFFFF' },
  { label: '暖赭金黃', value: '#F3E2B8' },
  { label: '星夜靛藍', value: '#1E3A5F' },
];

export function SettingsPanel({ settings, onChange }: SettingsPanelProps) {
  const update = <K extends keyof StitchSettings>(key: K, value: StitchSettings[K]) => {
    onChange({ ...settings, [key]: value });
  };

  return (
    <section
      id="settings-section"
      className="rounded-2xl border border-[#E4D8C4] bg-[#FFFDF9] p-5 space-y-5"
    >
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-bold text-[#241E1A]">02. 拼接參數設定</h2>
        <span className="text-xs text-[#6B5D4D] font-mono tabular-nums">
          {settings.direction === 'vertical' ? '垂直長圖' : '橫向拼圖'} · {settings.qualityMultiplier}x
        </span>
      </div>

      {/* Direction & Alignment segmented controls */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <span className="block text-xs font-medium text-[#5C4E3F] mb-1.5">拼接方向</span>
          <div className="grid grid-cols-2 gap-1 rounded-xl bg-[#F3ECDD] p-1">
            {(
              [
                { value: 'vertical', label: '垂直長圖' },
                { value: 'horizontal', label: '橫向拼圖' },
              ] as { value: StitchDirection; label: string }[]
            ).map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => update('direction', opt.value)}
                className={`min-h-[36px] rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  settings.direction === opt.value
                    ? 'bg-[#FFFDF9] text-[#241E1A] shadow-xs'
                    : 'text-[#6B5D4D] hover:text-[#241E1A]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <span className="block text-xs font-medium text-[#5C4E3F] mb-1.5">尺寸對齊方式</span>
          <div className="grid grid-cols-2 gap-1 rounded-xl bg-[#F3ECDD] p-1">
            {(
              [
                { value: 'fit-max', label: '自動等比對齊' },
                { value: 'original-center', label: '原尺寸置中' },
              ] as { value: AlignMode; label: string }[]
            ).map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => update('alignMode', opt.value)}
                className={`min-h-[36px] rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  settings.alignMode === opt.value
                    ? 'bg-[#FFFDF9] text-[#241E1A] shadow-xs'
                    : 'text-[#6B5D4D] hover:text-[#241E1A]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Gap & Outer Padding sliders */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <div className="flex items-center justify-between text-xs mb-1.5">
            <label htmlFor="gapRange" className="font-medium text-[#5C4E3F]">
              圖片間距
            </label>
            <span className="font-mono font-semibold text-[#B93829] tabular-nums">
              {settings.gap} px
            </span>
          </div>
          <input
            id="gapRange"
            type="range"
            min={0}
            max={80}
            value={settings.gap}
            onChange={(e) => update('gap', Number(e.target.value))}
            className="w-full accent-[#B93829] cursor-pointer"
          />
        </div>

        <div>
          <div className="flex items-center justify-between text-xs mb-1.5">
            <label htmlFor="paddingRange" className="font-medium text-[#5C4E3F]">
              外框留白
            </label>
            <span className="font-mono font-semibold text-[#B93829] tabular-nums">
              {settings.padding} px
            </span>
          </div>
          <input
            id="paddingRange"
            type="range"
            min={0}
            max={60}
            value={settings.padding}
            onChange={(e) => update('padding', Number(e.target.value))}
            className="w-full accent-[#B93829] cursor-pointer"
          />
        </div>
      </div>

      {/* Background Color */}
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label htmlFor="bgColorText" className="text-xs font-medium text-[#5C4E3F]">
            畫布底色（間距與留白區域）
          </label>
          <div className="flex items-center gap-1.5">
            {COLOR_PRESETS.map((preset) => {
              const active = settings.bgColor.toUpperCase() === preset.value;
              return (
                <button
                  key={preset.value}
                  type="button"
                  title={preset.label}
                  aria-label={preset.label}
                  onClick={() => update('bgColor', preset.value)}
                  className={`h-5 w-5 rounded-md border transition-transform hover:scale-110 cursor-pointer ${
                    active ? 'border-[#B93829] ring-2 ring-[#B93829]/30' : 'border-[#CFC0A8]'
                  }`}
                  style={{ backgroundColor: preset.value }}
                />
              );
            })}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="color"
            aria-label="選擇背景顏色"
            value={/^#[0-9A-F]{6}$/i.test(settings.bgColor) ? settings.bgColor : '#FAF4E8'}
            onChange={(e) => update('bgColor', e.target.value.toUpperCase())}
            className="h-10 w-12 shrink-0 cursor-pointer rounded-xl border border-[#DFD1BA] bg-white p-1"
          />
          <input
            id="bgColorText"
            type="text"
            value={settings.bgColor}
            onChange={(e) => update('bgColor', e.target.value.toUpperCase())}
            placeholder="#FAF4E8"
            className="h-10 w-full rounded-xl border border-[#DFD1BA] bg-white px-3 font-mono text-xs uppercase text-[#241E1A] focus:border-[#1E3A5F] focus:outline-none"
          />
        </div>
      </div>

      {/* Quality & Format */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label htmlFor="qualitySelect" className="block text-xs font-medium text-[#5C4E3F] mb-1.5">
            輸出解析度倍率
          </label>
          <select
            id="qualitySelect"
            value={settings.qualityMultiplier}
            onChange={(e) => update('qualityMultiplier', Number(e.target.value) as QualityMultiplier)}
            className="h-10 w-full rounded-xl border border-[#DFD1BA] bg-white px-3 text-xs font-medium text-[#241E1A] focus:border-[#1E3A5F] focus:outline-none cursor-pointer"
          >
            <option value={1}>1x 原始尺寸 (標準高清)</option>
            <option value={1.5}>1.5x 晶透超高清 (推薦)</option>
            <option value={2}>2x 極致旗艦畫質</option>
          </select>
        </div>

        <div>
          <label htmlFor="formatSelect" className="block text-xs font-medium text-[#5C4E3F] mb-1.5">
            匯出檔案格式
          </label>
          <select
            id="formatSelect"
            value={settings.format}
            onChange={(e) => update('format', e.target.value as ExportFormat)}
            className="h-10 w-full rounded-xl border border-[#DFD1BA] bg-white px-3 text-xs font-medium text-[#241E1A] focus:border-[#1E3A5F] focus:outline-none cursor-pointer"
          >
            <option value="image/png">PNG (無損高畫質)</option>
            <option value="image/jpeg">JPG (檔案更輕量)</option>
            <option value="image/webp">WEBP (高壓縮高畫質)</option>
          </select>
        </div>
      </div>
    </section>
  );
}
