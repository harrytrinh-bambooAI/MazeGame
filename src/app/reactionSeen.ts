// P5: phản ứng hệ nào bé đã thấy nổ (ô Cẩm nang hết mờ). Chỉ là dấu hiển thị, lưu trên máy theo nhân vật, không đụng bản lưu.
const KEY = 'mca.reactions';

function load(): Record<string, string[]> {
  try {
    const v: unknown = JSON.parse(globalThis.localStorage?.getItem(KEY) ?? '{}');
    return v && typeof v === 'object' ? (v as Record<string, string[]>) : {};
  } catch {
    return {};
  }
}

export function seenReactions(charId: string): readonly string[] {
  const v = load()[charId];
  return Array.isArray(v) ? v : [];
}

export function markReactions(charId: string, ids: readonly string[]) {
  const have = seenReactions(charId);
  if (ids.every((id) => have.includes(id))) return;
  try {
    globalThis.localStorage?.setItem(KEY, JSON.stringify({ ...load(), [charId]: [...new Set([...have, ...ids])] }));
  } catch {
    // Trình duyệt chặn lưu / đầy: ô vẫn mờ, vẫn chơi được.
  }
}
