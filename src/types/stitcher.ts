export type StitchDirection = 'vertical' | 'horizontal';

export type AlignMode = 'fit-max' | 'original-center';

export type QualityMultiplier = 1 | 1.5 | 2;

export type ExportFormat = 'image/png' | 'image/jpeg' | 'image/webp';

export interface StitchedImageItem {
  id: string;
  name: string;
  src: string;
  width: number;
  height: number;
  fileSize: number;
  imgObj: HTMLImageElement;
}

export interface StitchSettings {
  direction: StitchDirection;
  alignMode: AlignMode;
  gap: number;
  padding: number;
  bgColor: string;
  qualityMultiplier: QualityMultiplier;
  format: ExportFormat;
}

export interface DrawRect {
  x: number;
  y: number;
  w: number;
  h: number;
  img: HTMLImageElement;
}

export interface StitchLayoutResult {
  width: number;
  height: number;
  rects: DrawRect[];
  exceedsBrowserLimit: boolean;
}
