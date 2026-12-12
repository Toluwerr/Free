export interface VirtualRange { readonly start: number; readonly end: number; }

export function visibleRows(count: number, height: number, gap: number, viewport: number, offset: number, overscan: number): VirtualRange {
  const stride = height + gap;
  const total = Math.max(0, count * stride - gap);
  const top = Math.max(0, Math.min(offset, Math.max(0, total - viewport)));
  return {
    start: Math.max(0, Math.min(count, Math.floor(top / stride) - overscan)),
    end: Math.min(count, Math.ceil((top + viewport) / stride) + overscan)
  };
}
