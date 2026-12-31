// Bộ chứa đồ cho đổi đồ (PD-477, INTERNET-PLAY §4.3): bọc lệnh domain `trade.prepare/commit/abort` của bé đang chơi và đọc `character.trades`.
// Không import services (luật phân lớp): nhận một "dịch vụ" tối thiểu (GameService thật thoả cấu trúc này).
import type { CharacterView } from '@/domain/commands/types';
import { itemToWire, whyNotTradable } from '@/domain/trade/trade';
import type { Content } from '@/content';
import type { ItemWire } from '@/net/protocol';
import type { TradeVault } from './trade';

/** Phần của GameService mà adapter cần. */
export interface TradeService {
  readonly newerData?: boolean;
  view(charId: string): CharacterView | undefined;
  dispatch<R = unknown>(cmd: { type: string; requestId: string; charId: string } & Record<string, unknown>): Promise<{ ok: boolean; value?: R; error?: { code: string } }>;
}

const sameWire = (a: ItemWire, b: ItemWire) => a.id === b.id && a.rarity === b.rarity && a.lv === b.lv && (a.star ?? 0) === (b.star ?? 0) && a.lines.length === b.lines.length && a.lines.every((l, i) => l.s === b.lines[i]!.s && l.v === b.lines[i]!.v);

/** `charId` là hàm: bé có thể đổi nhân vật trong sảnh trước khi vào phòng. */
export function createTradeVault(service: TradeService, content: Content, charId: () => string): TradeVault {
  const view = () => service.view(charId());
  const cmd = <R,>(type: string, id: string, step: string, extra: Record<string, unknown> = {}) =>
    service.dispatch<R>({ type, charId: charId(), requestId: `trade:${id}:${step}`, tradeId: id, ...extra });
  return {
    findItem(w) {
      const v = view();
      if (!v) return null;
      for (const it of v.items.values()) {
        if (whyNotTradable(content, v.character, it) === null && sameWire(itemToWire(it), w)) return it.id;
      }
      return null;
    },
    async prepare(a) {
      if (service.newerData) return false; // máy đang không lưu: đổi đồ sẽ nhân đôi hoặc mất món
      const r = await cmd('trade.prepare', a.id, 'prep', { peer: a.peer, give: a.give, get: a.get, canExpire: a.canExpire === true });
      if (service.newerData) return false; // kho vừa đóng băng ngay lúc ghi
      return r.ok ? true : r.error?.code === 'BAG_FULL' ? 'bagFull' : false;
    },
    async commit(id) {
      const r = await cmd('trade.commit', id, 'commit');
      return r.ok;
    },
    async abort(id) {
      await cmd('trade.abort', id, 'abort');
    },
    pending() {
      const t = view()?.character.trades ?? {};
      return Object.entries(t)
        .filter(([, x]) => x.state === 'prep')
        .map(([id, x]) => ({ id, peer: x.peer, at: x.at, canExpire: x.canExpire === true }));
    },
    state(id) {
      return view()?.character.trades?.[id]?.state ?? 'none';
    },
  };
}
