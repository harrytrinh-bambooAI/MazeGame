// PD-475 / AC-PARTY-21: kho chung đội (thuần).
import { describe, expect, it } from 'vitest';
import { doorNeedsKey, pickupChip, teamBag, type TeamBagWorld } from './teamBag';

const q = (id: string, templateId: string, progress: number, target: number, step = '…') => ({ id, templateId, progress, target, step });
const world = (partyKeys: number, quests: TeamBagWorld['quests'] = []): TeamBagWorld => ({ partyKeys, quests });

describe('teamBag', () => {
  it('chìa = partyKeys (AC-21-1): bé A nhặt, cả đội thấy 1', () => {
    expect(teamBag(world(1)).keys).toBe(1);
    expect(teamBag(world(0)).keys).toBe(0);
  });
  it('n=1: partyKeys bằng chìa của bé → số hiển thị như cũ', () => {
    expect(teamBag(world(3)).keys).toBe(3);
  });
  it('tiến độ gom 2/3 (AC-21-2): nhiệm vụ mở, đích > 1', () => {
    const b = teamBag(world(0, [q('a', 'supplies', 2, 3)]));
    expect(b.quests).toEqual([{ id: 'a', icon: 'quest_marker', n: 2, of: 3 }]);
  });
  it('bỏ nhiệm vụ đã xong, đích 1, và mẫu không phải gom/nhặt', () => {
    const b = teamBag(world(0, [q('a', 'supplies', 3, 3, 'Hoàn thành!'), q('b', 'supplies', 0, 1), q('c', 'st_boss', 0, 3)]));
    expect(b.quests).toEqual([]);
  });
  it('tiến độ không vượt đích', () => {
    expect(teamBag(world(0, [q('a', 'st_pickup', 5, 3)])).quests[0]!.n).toBe(3);
  });
});

describe('doorNeedsKey (sửa HudScene ~1061)', () => {
  it('bé B tay không nhưng bé A giữ chìa → KHÔNG báo cửa khoá', () => {
    expect(doorNeedsKey({ partyKeys: 1 })).toBe(false);
  });
  it('cả đội hết chìa → báo', () => {
    expect(doorNeedsKey({ partyKeys: 0 })).toBe(true);
  });
});

describe('pickupChip (AC-21-3)', () => {
  const profiles = [{ cls: 'guardian' }, { cls: 'ranger' }, { cls: 'mage' }];
  it('chìa: icon nghề của bé nhặt + icon chìa', () => {
    expect(pickupChip({ type: 'keyTaken', seat: 1 }, profiles, 3)).toEqual({ seat: 1, cls: 'ranger', icon: 'key_leaf' });
  });
  it('mảnh nhiệm vụ: icon nhiệm vụ', () => {
    expect(pickupChip({ type: 'questProgress', seat: 2, step: 'Còn 1' }, profiles, 3)).toEqual({ seat: 2, cls: 'mage', icon: 'quest_marker' });
  });
  it('một mình không hiện (n=1 như cũ); sai thứ tự và sự kiện khác không hiện', () => {
    expect(pickupChip({ type: 'keyTaken', seat: 0 }, profiles, 1)).toBeNull();
    expect(pickupChip({ type: 'questProgress', seat: 0, step: 'Sai thứ tự!' }, profiles, 3)).toBeNull();
    expect(pickupChip({ type: 'chestOpened', seat: 0 }, profiles, 3)).toBeNull();
    expect(pickupChip({ type: 'keyTaken' }, profiles, 3)).toBeNull();
  });
});
