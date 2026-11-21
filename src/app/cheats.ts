// Bảng cheat (chế độ kiểm thử): đọc một dòng lệnh → lệnh domain `cheat.apply` (lưu vào nhân vật) hoặc cheat trong mê cung.
// Tên lệnh có cả tiếng Việt không dấu và tiếng Anh. Gõ "giup" để xem danh sách.
import type { Content, RarityId, StatId } from '@/content';
import type { CheatOp } from '@/domain/commands/cheatCommands';

export type CheatAction =
  | { kind: 'domain'; ops: CheatOp[] }
  | { kind: 'maze'; op: string; arg?: number | string }
  | { kind: 'help' }
  | { kind: 'error'; message: string };

/** Mã nhanh kiểu cổ điển. */
export const CHEAT_CODES: Record<string, { desc: string; line: string[] }> = {
  GIAUCO: { desc: '+10.000 vàng', line: ['vang 10000'] },
  LENCAP: { desc: '+1 cấp', line: ['cap +1'] },
  SIEUNHAN: { desc: '+500 máu, +100 tấn công, +100 phòng thủ', line: ['mau 500', 'tancong 100', 'phongthu 100'] },
  MOTSACH: { desc: '20 trang sách + 2 sách biến thể', line: ['trang 20', 'sach 1', 'sach 2'] },
  BATTU: { desc: 'Bật/tắt bất tử trong mê cung', line: ['battu'] },
  DOXIN: { desc: 'Bộ đồ huyền thoại hợp nghề theo cấp hiện tại', line: ['doxin'] },
  SANGBUNG: { desc: 'Thấy toàn bộ mê cung', line: ['sang'] },
};

export const CHEAT_HELP: { cmd: string; desc: string }[] = [
  { cmd: 'vang 1000 | vang =500', desc: 'cộng / đặt vàng' },
  { cmd: 'exp 5000', desc: 'cộng EXP' },
  { cmd: 'cap 30 | cap +1', desc: 'đặt / tăng cấp' },
  { cmd: 'mau|mana|tancong|phongthu|tocdo 100 (=100 để đặt)', desc: 'chỉ số cộng thêm (lưu vào nhân vật)' },
  { cmd: 'bochiso', desc: 'bỏ mọi chỉ số cộng thêm' },
  { cmd: 'do <tên hoặc id> [cấp] [thường|tốt|hiếm|sử thi|huyền thoại] [số lượng]', desc: 'triệu hồi trang bị' },
  { cmd: 'doxin', desc: 'đủ bộ đồ huyền thoại hợp nghề' },
  { cmd: 'vatpham <tên hoặc khóa> 5', desc: 'bình thuốc, nguyên liệu… (số âm để bớt)' },
  { cmd: 'trang 10 | sach 1|2|0 [n] | an stun|heal|thrift|wide [n] | manh 8', desc: 'trang sách, sách biến thể, Ấn, mảnh boss mọi vùng' },
  { cmd: 'co <cờ> | boco <cờ> | xong <mã nhiệm vụ> | movung', desc: 'tiến trình: cờ, xong nhiệm vụ, mở mọi vùng' },
  { cmd: 'hoi', desc: 'hồi đầy máu/mana' },
  { cmd: 'battu | giet | giet boss | boss 0 | chia 3 | sang | loira | thang', desc: 'trong mê cung: bất tử, hạ quái, hạ boss, chìa, thấy hết, tới lối ra, thắng màn' },
  { cmd: 'ngay | dem | nhanh 2 | trieuhoi <id quái> [n]', desc: 'trong mê cung: đổi giờ, tua nhanh, gọi quái' },
  { cmd: Object.keys(CHEAT_CODES).join(' · '), desc: 'mã nhanh' },
];

/** Bỏ dấu tiếng Việt + chữ thường (so khớp tên đồ/vật phẩm). */
export const fold = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim();

const STAT: Record<string, StatId> = { mau: 'hp', hp: 'hp', mana: 'mana', tancong: 'atk', atk: 'atk', phongthu: 'def', def: 'def', tocdo: 'speed', speed: 'speed' };

function rarityOf(content: Content, word: string | undefined): RarityId | null {
  if (!word) return null;
  const w = fold(word);
  const r = content.rarities.find((x) => fold(x.id) === w || fold(x.name) === w || fold(x.name).replace(/\s/g, '') === w.replace(/\s/g, ''));
  return r ? r.id : null;
}

/** Tìm mẫu đồ theo id hoặc tên (không dấu, chứa chuỗi). */
export function findTemplate(content: Content, q: string) {
  const f = fold(q);
  const list = [...content.itemTemplates.values()].filter((t) => !t.questOnly);
  return list.find((t) => t.id === q) ?? list.find((t) => fold(t.name) === f) ?? list.find((t) => fold(t.name).includes(f) || t.id.includes(f));
}

/** Tìm khóa vật phẩm đếm (use:/mat:/book:/page:/rune:) theo khóa hoặc tên. */
export function findStackKey(content: Content, q: string): string | null {
  if (/^[a-z]+:/.test(q)) return q;
  const f = fold(q);
  for (const c of content.consumables.values()) if (fold(c.name).includes(f) || c.id === q) return `use:${c.id}`;
  for (const m of content.materials.values()) if (fold(m.name).includes(f) || m.id === q) return `mat:${m.id}`;
  return null;
}

export function parseCheat(content: Content, raw: string, classId: string, level: number, fromCode = false): CheatAction[] {
  const line = raw.trim();
  if (!line) return [];
  const code = fromCode ? undefined : CHEAT_CODES[line.toUpperCase().replace(/\s/g, '')];
  if (code) return code.line.flatMap((l) => parseCheat(content, l, classId, level, true));
  const [head0, ...rest] = line.split(/\s+/);
  const head = fold(head0!);
  const a = rest.join(' ');
  const n = (s: string | undefined, d = 0) => {
    const v = Number(String(s ?? '').replace(/^[=+]/, ''));
    return Number.isFinite(v) ? v : d;
  };
  const isSet = (s: string | undefined) => !!s && s.startsWith('=');
  const dom = (...ops: CheatOp[]): CheatAction[] => [{ kind: 'domain', ops }];
  const maze = (op: string, arg?: number | string): CheatAction[] => [{ kind: 'maze', op, arg }];
  switch (head) {
    case 'giup':
    case 'help':
    case '?':
      return [{ kind: 'help' }];
    case 'vang':
    case 'gold':
      return dom({ op: 'gold', mode: isSet(rest[0]) ? 'set' : 'add', value: n(rest[0], 1000) });
    case 'exp':
      return dom({ op: 'exp', value: n(rest[0], 1000) });
    case 'cap':
    case 'level':
      return dom({ op: 'level', value: rest[0]?.startsWith('+') || rest[0]?.startsWith('-') ? level + Number(rest[0]) : n(rest[0], level + 1) });
    case 'bochiso':
      return dom({ op: 'resetStats' });
    case 'hoi':
    case 'heal':
      return [...dom({ op: 'heal' }), ...maze('heal')];
    case 'do':
    case 'item': {
      // do <tên…> [cấp] [độ hiếm] [số lượng] — tách số/độ hiếm ở cuối.
      const words = [...rest];
      let count = 1;
      let lv = level;
      let rarity: RarityId = content.rarities[content.rarities.length - 1]!.id;
      const nums: number[] = [];
      while (words.length && /^\d+$/.test(words[words.length - 1]!)) nums.unshift(Number(words.pop()));
      for (let i = words.length; i > 0; i--) {
        const r = rarityOf(content, words.slice(i - 1).join(' '));
        if (r) {
          rarity = r;
          words.splice(i - 1);
          break;
        }
      }
      while (words.length && /^\d+$/.test(words[words.length - 1]!)) nums.unshift(Number(words.pop()));
      if (nums[0]) lv = nums[0];
      if (nums[1]) count = nums[1];
      const t = findTemplate(content, words.join(' '));
      if (!t) return [{ kind: 'error', message: `Không tìm thấy đồ "${words.join(' ')}"` }];
      return dom({ op: 'item', templateId: t.id, level: lv, rarity, count });
    }
    case 'doxin': {
      const top = content.rarities[content.rarities.length - 1]!.id;
      const cls = content.classes.get(classId as never);
      const weapons = new Set(cls?.weapons ?? []);
      const ops: CheatOp[] = [];
      for (const slot of content.slots) {
        const t = [...content.itemTemplates.values()].find(
          (x) => !x.questOnly && x.slot === slot.id && (!x.weaponType || weapons.has(x.weaponType)) && x.minLevel <= level && x.maxLevel >= level,
        );
        if (t) ops.push({ op: 'item', templateId: t.id, level, rarity: top, count: 1 });
      }
      return dom(...ops);
    }
    case 'vatpham':
    case 'stack': {
      const qty = /^-?\d+$/.test(rest[rest.length - 1] ?? '') ? Number(rest.pop()) : 1;
      const key = findStackKey(content, rest.join(' '));
      if (!key) return [{ kind: 'error', message: `Không tìm thấy vật phẩm "${rest.join(' ')}"` }];
      return dom({ op: 'stack', key, value: qty });
    }
    case 'trang':
      return dom({ op: 'stack', key: 'page:skill', value: n(rest[0], 10) });
    case 'sach': {
      const which = rest[0] === '1' ? 'book:variant_1' : rest[0] === '2' ? 'book:variant_2' : 'book:variant';
      return dom({ op: 'stack', key: which, value: n(rest[1], 1) });
    }
    case 'an':
    case 'rune': {
      const r = content.progression.skillBooks.runes.find((x) => x.id === rest[0] || fold(x.name).includes(fold(rest[0] ?? '')));
      if (!r) return [{ kind: 'error', message: 'Ấn: stun | heal | thrift | wide' }];
      return dom({ op: 'stack', key: `rune:${r.id}`, value: n(rest[1], 1) });
    }
    case 'manh': {
      const q = n(rest[0], 8);
      const ops: CheatOp[] = [];
      for (const m of content.materials.values()) if (m.kind === 'shard' || m.kind === 'badge') ops.push({ op: 'stack', key: `mat:${m.id}`, value: q });
      return dom(...ops);
    }
    case 'co':
    case 'flag':
      return dom({ op: 'flag', flag: a });
    case 'boco':
      return dom({ op: 'flag', flag: a, remove: true });
    case 'xong':
      return dom(...rest.map((id) => ({ op: 'story' as const, storyId: id.toUpperCase() })));
    case 'movung':
      return dom({ op: 'regions' });
    case 'battu':
    case 'god':
      return maze('god', rest[0] === undefined ? undefined : rest[0] === 'tat' || rest[0] === 'off' ? 0 : 1);
    case 'giet':
    case 'kill':
      return maze('kill', rest[0] === 'boss' ? 'boss' : undefined);
    case 'boss':
      return maze('boss', n(rest[0], 0));
    case 'chia':
    case 'key':
      return maze('keys', n(rest[0], 1));
    case 'sang':
    case 'reveal':
      return maze('reveal');
    case 'loira':
    case 'exit':
      return maze('exit');
    case 'thang':
    case 'win':
      return maze('win');
    case 'ngay':
    case 'day':
      return maze('day');
    case 'dem':
    case 'night':
      return maze('night');
    case 'nhanh':
    case 'speed':
      return maze('speed', n(rest[0], 2));
    case 'trieuhoi':
    case 'spawn':
      return maze('spawn', `${rest[0] ?? ''} ${n(rest[1], 1)}`);
  }
  const st = STAT[head];
  if (st) return dom({ op: 'stat', stat: st, mode: isSet(rest[0]) ? 'set' : 'add', value: n(rest[0], 10) });
  return [{ kind: 'error', message: `Lệnh lạ "${head0}" — gõ "giup" để xem danh sách.` }];
}
