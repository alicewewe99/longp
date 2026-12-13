import {
  DrawRect,
  StitchedImageItem,
  StitchLayoutResult,
  StitchSettings,
} from '../types/stitcher';

const MAX_CANVAS_EDGE = 16384;
const MAX_CANVAS_AREA = 268435456; // ~16384 * 16384 safe upper bound

function generateId(): string {
  return `img_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function readSingleImageFile(file: File): Promise<StitchedImageItem> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error(`無法讀取檔案：${file.name}`));
    reader.onload = () => {
      const src = typeof reader.result === 'string' ? reader.result : '';
      if (!src) {
        reject(new Error(`檔案內容為空：${file.name}`));
        return;
      }
      const img = new Image();
      img.onload = () => {
        resolve({
          id: generateId(),
          name: file.name,
          src,
          width: img.naturalWidth,
          height: img.naturalHeight,
          fileSize: file.size,
          imgObj: img,
        });
      };
      img.onerror = () => reject(new Error(`圖片格式不支援或已損毀：${file.name}`));
      img.src = src;
    };
    reader.readAsDataURL(file);
  });
}

export async function loadImagesFromFiles(
  fileList: FileList | File[]
): Promise<{ items: StitchedImageItem[]; skippedCount: number }> {
  const files = Array.from(fileList);
  const imageFiles = files.filter((file) => file.type.startsWith('image/'));
  const skippedCount = files.length - imageFiles.length;

  const settled = await Promise.allSettled(imageFiles.map((f) => readSingleImageFile(f)));
  const items: StitchedImageItem[] = [];
  let failedReads = 0;

  for (const result of settled) {
    if (result.status === 'fulfilled') {
      items.push(result.value);
    } else {
      failedReads += 1;
    }
  }

  return {
    items,
    skippedCount: skippedCount + failedReads,
  };
}

export function computeStitchLayout(
  images: StitchedImageItem[],
  settings: StitchSettings
): StitchLayoutResult {
  if (images.length === 0) {
    return {
      width: 0,
      height: 0,
      rects: [],
      exceedsBrowserLimit: false,
    };
  }

  const { direction, alignMode, gap, padding, qualityMultiplier } = settings;

  const maxWidth = Math.max(...images.map((item) => item.width));
  const maxHeight = Math.max(...images.map((item) => item.height));

  const scaledGap = Math.round(gap * qualityMultiplier);
  const scaledPadding = Math.round(padding * qualityMultiplier);

  if (direction === 'vertical') {
    const contentWidth = Math.round(maxWidth * qualityMultiplier);
    const sized = images.map((item) => {
      if (alignMode === 'fit-max') {
        const ratio = maxWidth / item.width;
        return {
          w: contentWidth,
          h: Math.round(item.height * ratio * qualityMultiplier),
          img: item.imgObj,
        };
      }
      return {
        w: Math.round(item.width * qualityMultiplier),
        h: Math.round(item.height * qualityMultiplier),
        img: item.imgObj,
      };
    });

    const innerHeight =
      sized.reduce((acc, s) => acc + s.h, 0) + scaledGap * Math.max(0, sized.length - 1);
    const totalWidth = contentWidth + scaledPadding * 2;
    const totalHeight = innerHeight + scaledPadding * 2;

    let cursorY = scaledPadding;
    const rects: DrawRect[] = sized.map((s, idx) => {
      const x = scaledPadding + Math.round((contentWidth - s.w) / 2);
      const rect: DrawRect = { x, y: cursorY, w: s.w, h: s.h, img: s.img };
      cursorY += s.h + (idx < sized.length - 1 ? scaledGap : 0);
      return rect;
    });

    const exceedsBrowserLimit =
      totalWidth > MAX_CANVAS_EDGE ||
      totalHeight > MAX_CANVAS_EDGE ||
      totalWidth * totalHeight > MAX_CANVAS_AREA;

    return { width: totalWidth, height: totalHeight, rects, exceedsBrowserLimit };
  } else {
    const contentHeight = Math.round(maxHeight * qualityMultiplier);
    const sized = images.map((item) => {
      if (alignMode === 'fit-max') {
        const ratio = maxHeight / item.height;
        return {
          w: Math.round(item.width * ratio * qualityMultiplier),
          h: contentHeight,
          img: item.imgObj,
        };
      }
      return {
        w: Math.round(item.width * qualityMultiplier),
        h: Math.round(item.height * qualityMultiplier),
        img: item.imgObj,
      };
    });

    const innerWidth =
      sized.reduce((acc, s) => acc + s.w, 0) + scaledGap * Math.max(0, sized.length - 1);
    const totalWidth = innerWidth + scaledPadding * 2;
    const totalHeight = contentHeight + scaledPadding * 2;

    let cursorX = scaledPadding;
    const rects: DrawRect[] = sized.map((s, idx) => {
      const y = scaledPadding + Math.round((contentHeight - s.h) / 2);
      const rect: DrawRect = { x: cursorX, y, w: s.w, h: s.h, img: s.img };
      cursorX += s.w + (idx < sized.length - 1 ? scaledGap : 0);
      return rect;
    });

    const exceedsBrowserLimit =
      totalWidth > MAX_CANVAS_EDGE ||
      totalHeight > MAX_CANVAS_EDGE ||
      totalWidth * totalHeight > MAX_CANVAS_AREA;

    return { width: totalWidth, height: totalHeight, rects, exceedsBrowserLimit };
  }
}

export function renderToCanvas(
  canvas: HTMLCanvasElement,
  images: StitchedImageItem[],
  settings: StitchSettings
): StitchLayoutResult {
  const layout = computeStitchLayout(images, settings);
  if (images.length === 0 || layout.width === 0 || layout.height === 0) {
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    canvas.width = 0;
    canvas.height = 0;
    return layout;
  }

  canvas.width = layout.width;
  canvas.height = layout.height;

  const ctx = canvas.getContext('2d');
  if (!ctx) return layout;

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.fillStyle = settings.bgColor;
  ctx.fillRect(0, 0, layout.width, layout.height);

  for (const rect of layout.rects) {
    ctx.drawImage(rect.img, rect.x, rect.y, rect.w, rect.h);
  }

  return layout;
}

export async function createSampleForestImages(): Promise<StitchedImageItem[]> {
  const cards = [
    {
      name: '01_星夜大廳潛行報告.png',
      bg: '#1E3A5F',
      accent: '#E9B949',
      ink: '#FAF4E8',
      subInk: 'rgba(250, 244, 232, 0.84)',
      border: 'rgba(233, 185, 73, 0.35)',
      title: '星夜大廳潛行線索',
      subtitle: '行動代號 007 · 午夜美術館穹頂',
      detail: '貓熊探員啟動單眼膠捲相機，花栗鼠副手在旋轉星雲下方確認梵谷畫框位置。',
      height: 460,
    },
    {
      name: '02_民谷花卉密室密碼.png',
      bg: '#FAF4E8',
      accent: '#B93829',
      ink: '#241E1A',
      subInk: 'rgba(36, 30, 26, 0.80)',
      border: 'rgba(185, 56, 41, 0.25)',
      title: '民谷花卉密室密碼',
      subtitle: '行動代號 007 · 水粉植物畫廊',
      detail: '暖紅與赭黃的民谷花紋壁毯後方，藏著下一幅需要拼接歸檔的長卷畫軸。',
      height: 430,
    },
    {
      name: '03_金色橡實平安歸檔.png',
      bg: '#F3E2B8',
      accent: '#9B2C1F',
      ink: '#241E1A',
      subInk: 'rgba(36, 30, 26, 0.82)',
      border: 'rgba(155, 44, 31, 0.26)',
      title: '星夜名畫平安歸檔',
      subtitle: '行動代號 007 · 晨曦安全屋',
      detail: '貓熊與花栗鼠一起捧起星夜畫作，將多張機密圖卡無損拼合成一張長卷。',
      height: 440,
    },
  ];

  const items: StitchedImageItem[] = [];

  for (const card of cards) {
    const offscreen = document.createElement('canvas');
    offscreen.width = 840;
    offscreen.height = card.height;
    const ctx = offscreen.getContext('2d');
    if (!ctx) continue;

    ctx.fillStyle = card.bg;
    ctx.fillRect(0, 0, offscreen.width, offscreen.height);

    // Double folk editorial frame
    ctx.strokeStyle = card.border;
    ctx.lineWidth = 3;
    ctx.strokeRect(24, 24, offscreen.width - 48, offscreen.height - 48);
    ctx.lineWidth = 1.5;
    ctx.strokeRect(34, 34, offscreen.width - 68, offscreen.height - 68);

    // Stylized folk floral & starry medallion on right
    ctx.save();
    ctx.translate(offscreen.width - 135, offscreen.height / 2);
    for (let i = 0; i < 8; i++) {
      ctx.save();
      ctx.rotate((Math.PI / 4) * i);
      ctx.fillStyle = card.accent;
      ctx.beginPath();
      ctx.ellipse(0, -34, 11, 20, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = card.ink;
    ctx.beginPath();
    ctx.arc(0, 0, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = card.accent;
    ctx.beginPath();
    ctx.arc(0, 0, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Subtitle
    ctx.fillStyle = card.accent;
    ctx.font = '600 21px "Noto Sans TC", sans-serif';
    ctx.fillText(card.subtitle, 64, 108);

    // Main title
    ctx.fillStyle = card.ink;
    ctx.font = '700 40px "Noto Sans TC", sans-serif';
    ctx.fillText(card.title, 64, 172);

    // Description wrapped cleanly
    ctx.fillStyle = card.subInk;
    ctx.font = '400 24px "Noto Sans TC", sans-serif';
    const maxLineWidth = 530;
    const chars = card.detail.split('');
    let line = '';
    let y = 240;
    for (const ch of chars) {
      const testLine = line + ch;
      if (ctx.measureText(testLine).width > maxLineWidth) {
        ctx.fillText(line, 64, y);
        line = ch;
        y += 38;
      } else {
        line = testLine;
      }
    }
    if (line) {
      ctx.fillText(line, 64, y);
    }

    const dataUrl = offscreen.toDataURL('image/png');
    const img = await new Promise<HTMLImageElement>((resolve) => {
      const i = new Image();
      i.onload = () => resolve(i);
      i.src = dataUrl;
    });

    items.push({
      id: generateId(),
      name: card.name,
      src: dataUrl,
      width: img.naturalWidth,
      height: img.naturalHeight,
      fileSize: Math.round(dataUrl.length * 0.75),
      imgObj: img,
    });
  }

  return items;
}
