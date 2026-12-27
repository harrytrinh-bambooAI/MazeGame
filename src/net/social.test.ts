// SOC-2 (K-251228): tin giao thức v6 — thẻ thông tin, lời mời, cửa sổ đổi đồ. Hợp lệ / không hợp lệ + an toàn trẻ em (không chuỗi tự do).
import { describe, expect, it } from 'vitest';
import { AppMsg, INFO_CARD_MAX_EQ, parseAppMsg, PROTOCOL_VERSION, SOC_FLAG } from './protocol';
import { LanSession } from './session';
import { FakeNetwork } from './fake';

const item = { id: 'sword_1', rarity: 'rare', lv: 4, lines: [{ s: 'atk', v: 3 }] };
const card = { cls: 'guardian', g: 'm', lv: 5, pw: 120, st: { hp: 100, atk: 9 }, eq: [item] };
const ok = (d: unknown) => AppMsg.safeParse(d).success;

describe('SOC-2 · tin mới v6', () => {
  it('PROTOCOL_VERSION = 6 và cờ tính năng là "soc"', () => {
    expect(PROTOCOL_VERSION).toBe(6);
    expect(SOC_FLAG).toBe('soc');
    expect(ok({ k: 'hello', hero: { cls: 'guardian', g: 'm', lv: 1 }, f: ['mid', SOC_FLAG] })).toBe(true);
  });
  it('iAsk', () => {
    expect(ok({ k: 'iAsk' })).toBe(true);
  });
  it('iCard hợp lệ (có / không tên) và từ chối sai dạng', () => {
    expect(ok({ k: 'iCard', c: card })).toBe(true);
    expect(ok({ k: 'iCard', c: { ...card, n: 'Bơ' } })).toBe(true);
    expect(ok({ k: 'iCard', c: { ...card, eq: [] } })).toBe(true);
    expect(ok({ k: 'iCard', c: { ...card, eq: Array(INFO_CARD_MAX_EQ).fill(item) } })).toBe(true);
    expect(ok({ k: 'iCard', c: { ...card, eq: Array(INFO_CARD_MAX_EQ + 1).fill(item) } })).toBe(false); // > 10 ô
    expect(ok({ k: 'iCard', c: { ...card, n: 'x'.repeat(13) } })).toBe(false); // tên > 12
    expect(ok({ k: 'iCard', c: { ...card, lv: 0 } })).toBe(false);
    expect(ok({ k: 'iCard', c: { ...card, pw: -1 } })).toBe(false);
    expect(ok({ k: 'iCard', c: { ...card, st: { hp: Infinity } } })).toBe(false);
    expect(ok({ k: 'iCard', c: { ...card, st: Object.fromEntries(Array.from({ length: 25 }, (_, i) => [`s${i}`, 1])) } })).toBe(false);
    expect(ok({ k: 'iCard', c: { ...card, eq: [{ ...item, lv: 0 }] } })).toBe(false); // ItemWire sai
    expect(ok({ k: 'iCard' })).toBe(false);
  });
  it('iCard không nhận trường riêng tư (vàng, balo, pet, cờ cốt truyện, tên thật)', () => {
    for (const k of ['gold', 'bag', 'pet', 'flags', 'realName', 'email']) expect(ok({ k: 'iCard', c: { ...card, [k]: 1 } })).toBe(false);
  });
  it('inv / invAns', () => {
    expect(ok({ k: 'inv' })).toBe(true);
    expect(ok({ k: 'invAns', ok: true })).toBe(true);
    expect(ok({ k: 'invAns', ok: false })).toBe(true);
    expect(ok({ k: 'invAns' })).toBe(false);
    expect(ok({ k: 'invAns', ok: 'yes' })).toBe(false);
  });
  it('tOffer mở cửa sổ (give/want rỗng) và nới 20 món', () => {
    expect(ok({ k: 'tOffer', to: 1, give: { items: [], gold: 0 }, want: { items: [], gold: 0 } })).toBe(true);
    expect(ok({ k: 'tOffer', to: 1, give: { items: Array(20).fill(item), gold: 5 }, want: { items: [], gold: 0 } })).toBe(true);
    expect(ok({ k: 'tOffer', to: 1, give: { items: Array(21).fill(item), gold: 5 }, want: { items: [], gold: 0 } })).toBe(false);
  });
  it('tPut / tTake / tGold / tLock / tCount hợp lệ và không hợp lệ', () => {
    expect(ok({ k: 'tPut', id: 'R-1', item })).toBe(true);
    expect(ok({ k: 'tPut', id: 'R-1' })).toBe(false);
    expect(ok({ k: 'tPut', id: '', item })).toBe(false);
    expect(ok({ k: 'tPut', id: 'R-1', item: { ...item, lines: Array(9).fill({ s: 'atk', v: 1 }) } })).toBe(false);
    expect(ok({ k: 'tTake', id: 'R-1', key: 'sword_1:ab12' })).toBe(true);
    expect(ok({ k: 'tTake', id: 'R-1', key: '' })).toBe(false);
    expect(ok({ k: 'tTake', id: 'R-1', key: 'k'.repeat(65) })).toBe(false);
    expect(ok({ k: 'tGold', id: 'R-1', gold: 0 })).toBe(true);
    expect(ok({ k: 'tGold', id: 'R-1', gold: 999_999 })).toBe(true);
    expect(ok({ k: 'tGold', id: 'R-1', gold: 1_000_000 })).toBe(false);
    expect(ok({ k: 'tGold', id: 'R-1', gold: -1 })).toBe(false);
    expect(ok({ k: 'tGold', id: 'R-1', gold: 1.5 })).toBe(false);
    expect(ok({ k: 'tLock', id: 'R-1', on: true })).toBe(true);
    expect(ok({ k: 'tLock', id: 'R-1', on: false })).toBe(true);
    expect(ok({ k: 'tLock', id: 'R-1', on: true, rev: 3 })).toBe(true);
    expect(ok({ k: 'tLock', id: 'R-1', on: true, rev: -1 })).toBe(false);
    expect(ok({ k: 'tLock', id: 'R-1', on: 1 })).toBe(false);
    expect(ok({ k: 'tCount', id: 'R-1', ms: 10_000 })).toBe(true);
    expect(ok({ k: 'tCount', id: 'R-1', ms: -1 })).toBe(false);
    expect(ok({ k: 'tCount', id: 'R-1', ms: 1e9 })).toBe(false);
  });
  it('tin cũ vẫn hợp lệ (tương thích v5): tAns, tStop, ready', () => {
    expect(ok({ k: 'tAns', id: 'R-1', ok: true })).toBe(true);
    expect(ok({ k: 'tStop', id: 'R-1', why: 'no' })).toBe(true);
    expect(ok({ k: 'ready', on: true })).toBe(true);
  });
  it('máy v5 (bộ parse cũ không có tin mới): tin lạ → null, không ném lỗi', () => {
    expect(parseAppMsg({ k: 'iAsk' })).not.toBeNull();
    expect(parseAppMsg({ k: 'iCardX', c: card })).toBeNull();
  });
  it('AC-SOC-8-1: mọi tin mới không có trường chuỗi tự do (chỉ id/mẫu/chỉ số ngắn)', () => {
    // chuỗi dài bất thường ở id/key/cls bị từ chối → không chở được lời nhắn
    expect(ok({ k: 'tLock', id: 'x'.repeat(41), on: true })).toBe(false);
    expect(ok({ k: 'iCard', c: { ...card, cls: 'x'.repeat(25) } })).toBe(false);
    expect(ok({ k: 'iCard', c: { ...card, text: 'chào' } })).toBe(false);
    expect(ok({ k: 'inv', text: 'chào' })).toBe(true); // trường thừa bị zod bỏ (không chuyển tiếp)
    expect(AppMsg.parse({ k: 'inv', text: 'chào' })).toEqual({ k: 'inv' });
  });
  it('hello của LanSession báo cờ soc cùng cờ mid', () => {
    const net = new FakeNetwork();
    const s = new LanSession({ url: 'ws://x/lan', WebSocketCtor: net.WebSocketCtor, hero: { cls: 'guardian', g: 'm', lv: 1 } });
    expect((s as unknown as { helloMsg(): { f?: string[] } }).helloMsg().f).toEqual(['mid', 'vlg', 'soc']);
  });
});
