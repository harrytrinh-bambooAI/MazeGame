// K-251231-931: tên + hình cho chỉ số phụ. Thiếu ở đây và ở itemization.affixes → statText.test đỏ.
import type { Content } from '@/content';

/** Chữ theo PD-853. */
const EXTRA: Record<string, { icon: string; name?: string }> = {
  manaRegen: { icon: '💧' },
  cdr: { icon: '⏱' },
  rangedDamage: { icon: '🎯', name: 'Sát thương bắn' },
  skillCost: { icon: '💧', name: 'Tốn mana' },
  elementDamage: { icon: '✨', name: 'Chiêu hệ' },
};
/** elementDamage: chỉ số của hệ bộ đồ. */
const ELEMENT: Record<string, { icon: string; name: string }> = {
  am: { icon: '🌙', name: 'Chiêu Ám' },
  doc: { icon: '🧪', name: 'Chiêu Độc dược' },
  sinhvat: { icon: '🐾', name: 'Chiêu Thú' },
};

export function statMeta(content: Content, stat: string, element?: string): { icon: string; name: string } {
  if (stat === 'elementDamage' && element && ELEMENT[element]) return ELEMENT[element];
  const name = (content.itemization.affixes as Record<string, { name: string } | undefined>)[stat]?.name;
  return { icon: EXTRA[stat]?.icon ?? '', name: EXTRA[stat]?.name ?? name ?? stat };
}

/** Trị số một dòng món: tốc độ và giảm hồi chiêu là tỉ lệ → phần trăm; còn lại là số thường. */
export function statValue(stat: string, v: number): string {
  return stat === 'speed' || stat === 'cdr' ? `${(Math.round(v * 1000) / 10).toLocaleString('vi-VN')}%` : (Math.round(v * 100) / 100).toLocaleString('vi-VN');
}
