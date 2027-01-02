// Hiệu ứng âm thanh (US-AUD-03, US-AUD-05): hàm thuần để test được không cần WebAudio/Phaser.
//  • eventSfx: sự kiện sim → tiếng (đánh / trúng / nhặt / cảnh báo) cho cả 3 lớp nhân vật.
//  • SfxVoicePool: giới hạn số tiếng phát cùng lúc (đông quái không ồn); tiếng cảnh báo được ưu tiên.

/** Tên tiếng hiệu ứng = tên phương thức của Sfx (không tham số). */
export type SfxCue =
  | 'swing'
  | 'shoot'
  | 'hit'
  | 'clang'
  | 'defeat'
  | 'coin'
  | 'key'
  | 'chest'
  | 'heal'
  | 'telegraph'
  | 'hurt'
  | 'step'
  | 'door'
  | 'locked'
  | 'levelUp'
  | 'win'
  | 'rescued'
  | 'charge'
  | 'sparkle'
  | 'elemUp'
  | 'elemDown'
  | 'react1'
  | 'react2'
  | 'react3'
  | 'react4'
  | 'react5'
  | 'react6';

export type SfxCategory = 'attack' | 'hit' | 'pickup' | 'warning';

/** 4 nhóm của AUD-03 → tiếng thuộc nhóm. */
export const SFX_CATEGORY: Record<SfxCategory, readonly SfxCue[]> = {
  attack: ['swing', 'shoot'],
  hit: ['hit', 'clang', 'elemUp', 'elemDown', 'react1', 'react2', 'react3', 'react4', 'react5', 'react6'],
  pickup: ['coin', 'key', 'chest', 'heal', 'charge'],
  warning: ['telegraph', 'hurt'],
};

/** Sự kiện sim chính → tiếng. `heroAttack` của lớp bắn xa không kêu "vút" (tiếng bắn đi theo `heroShot`). */
export function eventSfx(type: string, ranged: boolean): SfxCue | null {
  switch (type) {
    case 'heroAttack':
      return ranged ? null : 'swing';
    case 'heroShot':
    case 'projectileFired':
      return 'shoot';
    case 'enemyHit':
      return 'hit';
    case 'keyTaken':
      return 'key';
    case 'chestOpened':
      return 'chest';
    case 'supplyTaken':
    case 'buffTaken':
      return 'coin';
    case 'telegraph':
      return 'telegraph';
    case 'heroHurt':
      return 'hurt';
    default:
      return null;
  }
}

/** Tối đa số tiếng hiệu ứng phát cùng lúc (mọi Sfx dùng chung). */
export const MAX_SFX_VOICES = 8;

/** 2 = cảnh báo (luôn được nghe), 1 = thường, 0 = bước chân (nhường trước). */
export function sfxPriority(cue: string): 0 | 1 | 2 {
  if (cue === 'telegraph' || cue === 'hurt' || cue === 'mudBubble') return 2;
  if (cue === 'step') return 0;
  return 1;
}

export interface SfxVoice {
  cue: string;
  prio: number;
  /** Dừng mọi dao động của tiếng này (khi bị tiếng ưu tiên hơn chiếm chỗ). */
  stop: () => void;
}

export class SfxVoicePool {
  readonly active: SfxVoice[] = [];
  constructor(readonly max = MAX_SFX_VOICES) {}

  /** Xin chỗ cho tiếng mới. Đầy: chiếm chỗ tiếng cũ nhất có ưu tiên thấp hơn; không có thì bỏ tiếng mới (null). */
  acquire(cue: string, stop: () => void = () => {}): SfxVoice | null {
    const prio = sfxPriority(cue);
    if (this.active.length >= this.max) {
      let victim: SfxVoice | null = null;
      for (const v of this.active) if (v.prio < prio && (!victim || v.prio < victim.prio)) victim = v;
      if (!victim) return null;
      this.release(victim);
      victim.stop();
    }
    const v: SfxVoice = { cue, prio, stop };
    this.active.push(v);
    return v;
  }

  release(v: SfxVoice) {
    const i = this.active.indexOf(v);
    if (i >= 0) this.active.splice(i, 1);
  }
}
