/** B-293: đường dẫn tài nguyên theo sổ của bản này (assets/asset-manifest.json): kèm mã băm nội dung `?h=`; không có sổ (bản dev) thì đường dẫn thuần.
 * Bộ nạp cảnh và `ensurePair` phải ra CÙNG một đường dẫn, lệch là máy không có service worker tải hai lần. */
export function hashedUrl(files: Record<string, string> | undefined, rel: string, retry = false): string {
  const h = files?.[`assets/${rel}`];
  return `assets/${rel}${h ? `?h=${h}` : ''}${retry ? `${h ? '&' : '?'}retry=1` : ''}`;
}
