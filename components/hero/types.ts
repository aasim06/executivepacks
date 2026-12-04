export interface ShowcaseBoxItem {
  id: string;
  name: string;
  desc: string;
  specPill: string;
  ctaText: string;
  img: string;
  orderProductId: string;
  categoryHref: string;
  // Stage geometry relative to 1440x760 baseline stage center
  boxSize: number;
  offsetX: number;
  offsetY: number;
  tiltDeg: number;
  zIndex: number;
  shadowWidthPct?: number;
  shadowOffsetY?: number;
}
