// S6-a phần hình · lõi ngực NPC ở làng (US-M4X-23/24): màu lõi theo `data.core` do sim ghi.
import { describe, expect, it } from 'vitest';
import { getContent } from '@/content';
import { villageLevel } from '@/sim/village';
import { hexColor, npcCoreLook, NPC_CORE } from './npcCore';

const content = getContent();
const all = ['forest', 'crystal_mine', 'mist_swamp', 'gear_citadel', 'sun_moon_castle'];
const npcSpawn = (flags: Record<string, true>, id: string) =>
  villageLevel(content, { unlockedRegions: all, flags }).spawns.find((s) => s.kind === 'npc' && s.npcId === id);
const gate = (id: string) => content.regionById.get(content.npcs.get(id)!.region!)!.gateColor;

describe('npcCoreLook', () => {
  it('TC-M4X-23-1 · Thợ mỏ Đá chưa cứu → lõi xám, không quầng, không nhấp nháy', () => {
    const look = npcCoreLook(npcSpawn({}, 'da')!, gate('da'))!;
    expect(look).toEqual({ lit: false, color: NPC_CORE.offColor, alpha: NPC_CORE.offAlpha, glowAlpha: 0, blink: false });
  });
  it('TC-M4X-23-2 · Thợ mỏ Đá đã cứu → lõi sáng màu cổng Mỏ (cyan) + quầng', () => {
    const look = npcCoreLook(npcSpawn({ 'npc:da_rescued': true }, 'da')!, gate('da'))!;
    expect(look.lit).toBe(true);
    expect(look.color).toBe(0x2de2ff);
    expect(look.glowAlpha).toBeGreaterThan(0);
    expect(look.blink).toBe(false);
  });
  it('TC-M4X-24-1 · Ốc Vít: tắt khi chưa cứu, sáng màu cổng Thành Cổ khi đã cứu', () => {
    expect(npcCoreLook(npcSpawn({}, 'ocvit')!, gate('ocvit'))!.lit).toBe(false);
    const on = npcCoreLook(npcSpawn({ 'npc:ocvit_rescued': true }, 'ocvit')!, gate('ocvit'))!;
    expect(on.lit).toBe(true);
    expect(on.color).toBe(hexColor(gate('ocvit')));
  });
  it('NPC không có lõi (Bà Sậy) và bản đồ không có người chơi → không vẽ', () => {
    expect(npcCoreLook(npcSpawn({}, 'say')!, gate('say'))).toBeNull();
    const noWho = villageLevel(content).spawns.find((s) => s.npcId === 'da')!;
    expect(npcCoreLook(noWho, gate('da'))).toBeNull();
  });
  it('thiếu/sai màu cổng → cyan dự phòng; data.core lạ → null', () => {
    expect(npcCoreLook({ data: { core: 'on' } })!.color).toBe(NPC_CORE.fallbackColor);
    expect(npcCoreLook({ data: { core: 'on' } }, 'xanh')!.color).toBe(NPC_CORE.fallbackColor);
    expect(npcCoreLook({ data: { core: 'maybe' } })).toBeNull();
  });
});
