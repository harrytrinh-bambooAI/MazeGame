// Bus âm lượng riêng nhạc / hiệu ứng / giọng đọc (US-AUD-04): hàm thuần để test được không cần WebAudio.
import type { Settings } from '@/app/settings';

/** Đang đọc to: hạ nhạc/hiệu ứng còn 30 % để bé nghe rõ giọng (giọng giữ nguyên). */
export const SPEECH_DUCK = 0.3;

export interface BusGains {
  music: number;
  sfx: number;
  voice: number;
}

export function busGains(s: Pick<Settings, 'musicVolume' | 'sfxVolume' | 'voiceVolume' | 'muted'>, speaking: boolean): BusGains {
  if (s.muted) return { music: 0, sfx: 0, voice: 0 };
  const duck = speaking ? SPEECH_DUCK : 1;
  const clamp = (v: number) => Math.min(1, Math.max(0, Number.isFinite(v) ? v : 1));
  return { music: clamp(s.musicVolume) * duck, sfx: clamp(s.sfxVolume) * duck, voice: clamp(s.voiceVolume) };
}
