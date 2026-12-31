// K-251231-838 L4: máy đang không lưu (dữ liệu mới hơn app) không đổi đồ — kẻo món nhân đôi hoặc mất.
import { getContent } from '@/content';
import { createTradeVault, type TradeService } from './tradeVault';

const ask = { id: 't1', peer: 'B', give: { itemIds: [], gold: 0 }, get: { items: [], gold: 0 } };
const vaultOf = (newerData: () => boolean, sent: string[]) => {
  const service: TradeService = {
    get newerData() {
      return newerData();
    },
    view: () => undefined,
    dispatch: async (cmd) => (sent.push(cmd.type), { ok: true }),
  };
  return createTradeVault(service, getContent(), () => 'c1');
};

it('đang không lưu: prepare từ chối, không gửi lệnh', async () => {
  const sent: string[] = [];
  expect(await vaultOf(() => true, sent).prepare(ask as never)).toBe(false);
  expect(sent).toEqual([]);
});

it('tab vừa đóng băng ngay lúc prepare ghi: cũng từ chối', async () => {
  const sent: string[] = [];
  expect(await vaultOf(() => sent.length > 0, sent).prepare(ask as never)).toBe(false);
});

it('máy bình thường: đổi đồ như cũ', async () => {
  const sent: string[] = [];
  expect(await vaultOf(() => false, sent).prepare(ask as never)).toBe(true);
  expect(sent).toEqual(['trade.prepare']);
});
