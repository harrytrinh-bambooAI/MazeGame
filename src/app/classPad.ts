// K-260101-101 DN-10: Bệ Đổi Nghề ở Làng. Chỉ có khi cờ HERO_PICK_LIVE bật; cờ tắt thì Làng không thêm gì.

export const CLASS_PAD = 'class_pad';
/** Ô của Bệ: dưới bên phải Đèn Trụ (khung V của CLASS-CHANGE-100). */
export const CLASS_PAD_AT = { tx: 16, ty: 12 } as const;
/** Đổi xong bé đứng cạnh Bệ. */
export const CLASS_PAD_STAND = { tx: 15, ty: 12 } as const;

/** Thêm Bệ vào màn Làng ở lớp game: `src/sim` và golden không đổi. */
export function withClassPad<S extends { id: string; kind: string; tx: number; ty: number }>(level: { spawns: S[] }, stand: boolean, locked: boolean) {
  const pad = { id: `npc_${CLASS_PAD}`, kind: 'npc' as const, ...CLASS_PAD_AT, npcId: CLASS_PAD, ...(locked ? { data: { locked: 'on' } } : {}) };
  return { spawns: [...level.spawns.map((s) => (stand && s.kind === 'hero' ? { ...s, ...CLASS_PAD_STAND } : s)), pad as unknown as S] };
}
