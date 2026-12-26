// Bus âm lượng riêng nhạc / hiệu ứng / giọng đọc (US-AUD-04): hàm thuần để test được không cần WebAudio.
import type { Settings } from '@/app/settings';

/** Đang đọc to: hạ nhạc/hiệu ứng còn 30 % để bé nghe rõ giọng (giọng giữ nguyên). */
export const SPEECH_DUCK = 0.3;

export interface BusGains {
  music: number;
  sfx: number;
  voice: number;
}

export function busGains(s: Pick<Settings, 'musicVolume' | 'sfxVolume' | 'voiceVolume' | 'muted'> & Partial<Pick<Settings, 'bgmOn' | 'sfxOn'>>, speaking: boolean): BusGains {
  if (s.muted) return { music: 0, sfx: 0, voice: 0 };
  const duck = speaking ? SPEECH_DUCK : 1;
  const clamp = (v: number) => Math.min(1, Math.max(0, Number.isFinite(v) ? v : 1));
  return { music: s.bgmOn === false ? 0 : clamp(s.musicVolume) * duck, sfx: s.sfxOn === false ? 0 : clamp(s.sfxVolume) * duck, voice: clamp(s.voiceVolume) };
}
