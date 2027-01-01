// US-AUD-01..05: nhạc theo cảnh, crossfade ngày/đêm 8 s, tiếng hiệu ứng theo sự kiện, 3 bus âm lượng, giới hạn số tiếng.
// WebAudio giả (ghi lại lịch gain/oscillator) — nghe thật (âm sắc) vẫn cần người nghe.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import classes from '@/content/data/classes.json';
import { RANGED_WEAPONS } from '@/sim/hero';
import { busGains, SPEECH_DUCK } from './audioBus';
import { DAY_NIGHT_FADE_MS, pickMazeMusic, screenTrack, type MusicInput } from './musicSelect';
import { eventSfx, MAX_SFX_VOICES, SFX_CATEGORY, SfxVoicePool, sfxPriority, type SfxCue } from './sfxCues';
import { TRACKS } from './tracks';

const H = vi.hoisted(() => {
  type Ev = [string, number, number];
  class Param {
    value = 0;
    ev: Ev[] = [];
    setValueAtTime(v: number, t: number) {
      this.value = v;
      this.ev.push(['set', v, t]);
    }
    linearRampToValueAtTime(v: number, t: number) {
      this.ev.push(['lin', v, t]);
    }
    exponentialRampToValueAtTime(v: number, t: number) {
      this.ev.push(['exp', v, t]);
    }
    setTargetAtTime(v: number, t: number) {
      this.value = v;
      this.ev.push(['target', v, t]);
    }
    cancelScheduledValues() {}
  }
  class Node {
    gain = new Param();
    frequency = new Param();
    Q = new Param();
    type = '';
    stopped = 0;
    onended: (() => void) | null = null;
    connect<T>(n: T) {
      return n;
    }
    start() {}
    stop() {
      this.stopped++;
    }
  }
  class Ctx {
    currentTime = 10;
    state = 'running';
    sampleRate = 64;
    destination = new Node();
    oscs: Node[] = [];
    gains: Node[] = [];
    createGain() {
      const g = new Node();
      this.gains.push(g);
      return g;
    }
    createOscillator() {
      const o = new Node();
      this.oscs.push(o);
      return o;
    }
    createBiquadFilter() {
      return new Node();
    }
    createBufferSource() {
      return Object.assign(new Node(), { buffer: null as unknown, playbackRate: new Param() });
    }
    createBuffer() {
      return { getChannelData: () => new Float32Array(64) };
    }
    resume() {
      return Promise.resolve();
    }
  }
  class WebAudioSoundManager {
    constructor(public context: Ctx) {}
  }
  const speech = { speaking: false, volume: 1, onChange: () => () => {} };
  return { Ctx, Node, WebAudioSoundManager, speech };
});

vi.mock('phaser', () => ({ default: { Sound: { WebAudioSoundManager: H.WebAudioSoundManager } } }));
vi.mock('@/app/speech', () => ({ speech: H.speech }));

const { Music } = await import('./Music');
const { Sfx } = await import('./Sfx');
const { AudioDirector } = await import('./AudioDirector');

const resetMusic = () => ((Music as unknown as { inst: unknown }).inst = null);
const base = (over: Partial<MusicInput> = {}): MusicInput => ({ village: false, regionId: 'forest', night: false, boss: null, current: null, ...over });

/** AudioDirector với game/app giả: trả về hàm đổi màn/cài đặt + ctx để đọc lịch gain. */
function director(settings: Record<string, unknown> = {}) {
  const ctx = new H.Ctx();
  const listeners: Record<string, () => void> = {};
  vi.stubGlobal('window', { addEventListener: (ev: string, fn: () => void) => (listeners[ev] = fn) });
  let state = { screen: 'title', settings: { musicVolume: 0.6, sfxVolume: 0.9, voiceVolume: 1, muted: false, ...settings } };
  const subs: (() => void)[] = [];
  const app = { store: { get: () => state, subscribe: (f: () => void) => subs.push(f) }, bus: { on: () => {} } };
  const a = new AudioDirector({ sound: new H.WebAudioSoundManager(ctx) } as never, app as never);
  listeners.click!(); // thao tác đầu tiên → mở khoá WebAudio, tạo Music
  const set = (patch: Partial<typeof state>) => {
    state = { ...state, ...patch, settings: { ...state.settings, ...(patch.settings ?? {}) } };
    subs.forEach((f) => f());
  };
  return { a, ctx, set };
}

beforeEach(() => {
  vi.useFakeTimers();
  resetMusic();
  H.speech.speaking = false;
  Sfx.pool = new SfxVoicePool();
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('US-AUD-01 nhạc tổng hợp theo cảnh', () => {
  const SPEC: Record<string, number> = { title: 100, forest_day: 108, forest_night: 84, boss: 120, village: 90 };

  it('đủ 5 bài (tiêu đề, Rừng ngày, Rừng đêm, boss Rừng, làng) với BPM riêng', () => {
    for (const [id, bpm] of Object.entries(SPEC)) {
      expect(TRACKS[id], id).toBeTruthy();
      expect(TRACKS[id]!.bpm, id).toBe(bpm);
      expect(Object.keys(TRACKS[id]!.parts).length, id).toBeGreaterThanOrEqual(3);
    }
    expect(new Set(Object.values(SPEC)).size).toBe(5);
  });

  it('mỗi cảnh chọn đúng bài: tiêu đề/đang tải, làng, Rừng ngày/đêm, boss Rừng', () => {
    expect(screenTrack('title', 'forest_day')).toBe('title');
    expect(screenTrack('loading', 'forest_day')).toBe('title');
    expect(screenTrack('base', 'forest_day')).toBe('village');
    expect(pickMazeMusic(base({ village: true })).track).toBe('village');
    expect(pickMazeMusic(base()).track).toBe('forest_day');
    expect(pickMazeMusic(base({ night: true })).track).toBe('forest_night');
    expect(pickMazeMusic(base({ boss: { awake: true, distTiles: 5, phase: 1, night: false } })).track).toBe('boss');
    expect(screenTrack('maze', 'forest_night')).toBe('forest_night');
  });

  it('AudioDirector phát thật đúng bài khi đổi màn: tiêu đề → làng → mê cung Rừng đêm', () => {
    const { a, set } = director();
    expect(a.playing).toBe('title');
    set({ screen: 'base' });
    expect(a.playing).toBe('village');
    set({ screen: 'maze' });
    a.setMazeTrack('forest_night', DAY_NIGHT_FADE_MS);
    expect(a.playing).toBe('forest_night');
    a.setMazeTrack('boss', 1500);
    expect([a.playing, TRACKS[a.playing!]!.bpm]).toEqual(['boss', 120]);
  });
});

describe('US-AUD-02 crossfade ngày/đêm 8 s', () => {
  it('Rừng ngày → đêm: chọn fade 8000 ms; bài cũ nhỏ dần về 0 và bài mới to dần trong đúng 8 s', () => {
    expect(pickMazeMusic(base({ night: true, current: 'forest_day' })).fadeMs).toBe(8000);
    expect(pickMazeMusic(base({ night: false, current: 'forest_night' })).fadeMs).toBe(8000);
    const { a, ctx, set } = director();
    set({ screen: 'maze' });
    a.setMazeTrack('forest_day', DAY_NIGHT_FADE_MS);
    const before = ctx.gains.length;
    ctx.currentTime = 50;
    a.setMazeTrack('forest_night', DAY_NIGHT_FADE_MS);
    expect(a.lastFadeMs).toBe(8000);
    const fresh = ctx.gains[before]!; // gain của bài đêm
    expect(fresh.gain.ev).toEqual([
      ['set', 0, 50],
      ['lin', TRACKS.forest_night!.gain, 58],
    ]);
    // Mọi bài cũ (tiêu đề + ngày) đều có dốc về 0 kết thúc ở 58 s.
    const fades = ctx.gains.slice(0, before).filter((g) => g.gain.ev.some(([k, v, t]) => k === 'lin' && v === 0 && t === 58));
    expect(fades.length).toBeGreaterThanOrEqual(1);
    expect(a.playing).toBe('forest_night');
  });

  it('bài cũ bị gỡ sau khi fade xong (không chồng tiếng mãi)', () => {
    const { a, set } = director();
    set({ screen: 'maze' });
    a.setMazeTrack('forest_night', DAY_NIGHT_FADE_MS);
    const voices = () => (Music as unknown as { inst: { voices: unknown[] } }).inst.voices.length;
    expect(voices()).toBeGreaterThanOrEqual(2); // tiêu đề/ngày đang fade ra + đêm
    vi.advanceTimersByTime(8200);
    expect(voices()).toBe(1);
  });
});

describe('US-AUD-03 tiếng hiệu ứng kiểu năng lượng/kim loại', () => {
  it('sự kiện → đúng tiếng: đánh, trúng, nhặt, cảnh báo', () => {
    expect(eventSfx('heroAttack', false)).toBe('swing');
    expect(eventSfx('heroShot', true)).toBe('shoot');
    expect(eventSfx('enemyHit', false)).toBe('hit');
    expect(eventSfx('keyTaken', false)).toBe('key');
    expect(eventSfx('chestOpened', true)).toBe('chest');
    expect(eventSfx('supplyTaken', false)).toBe('coin');
    expect(eventSfx('telegraph', false)).toBe('telegraph');
    expect(eventSfx('heroHurt', true)).toBe('hurt');
    expect(eventSfx('exitReached', false)).toBeNull();
  });

  it('cả 6 lớp nhân vật, mọi vũ khí: có tiếng đánh và tiếng trúng (bắn xa kêu khi bắn, không kêu "vút" hai lần)', () => {
    expect(classes.map((c) => c.id).sort()).toEqual(['alchemist', 'assassin', 'beastmaster', 'guardian', 'mage', 'ranger']);
    expect(classes.find((c) => c.id === 'alchemist')!.weapons).toEqual(['flask', 'cauldron', 'bubbler']);
    for (const c of classes) {
      for (const w of c.weapons as string[]) {
        const ranged = (RANGED_WEAPONS as readonly string[]).includes(w);
        const attack = ranged ? eventSfx('heroShot', ranged) : eventSfx('heroAttack', ranged);
        expect(SFX_CATEGORY.attack, `${c.id}/${w}`).toContain(attack);
        if (ranged) expect(eventSfx('heroAttack', ranged), `${c.id}/${w}`).toBeNull();
        expect(SFX_CATEGORY.hit).toContain(eventSfx('enemyHit', ranged));
      }
    }
  });

  it('mỗi nhóm có tiếng thật (tạo oscillator) và có âm sắc năng lượng/kim loại (square/sawtooth/triangle)', () => {
    const ctx = new H.Ctx();
    const sfx = new Sfx({ sound: new H.WebAudioSoundManager(ctx) } as never);
    for (const [cat, cues] of Object.entries(SFX_CATEGORY)) {
      const types = new Set<string>();
      for (const cue of cues) {
        const n = ctx.oscs.length;
        sfx.play(cue as SfxCue);
        const made = ctx.oscs.slice(n);
        expect(made.length, `${cat}/${cue}`).toBeGreaterThan(0);
        made.forEach((o) => types.add(o.type));
        made.forEach((o) => o.onended?.()); // phát xong → trả chỗ
      }
      expect([...types].some((t) => ['square', 'sawtooth', 'triangle'].includes(t)), cat).toBe(true);
    }
    expect(Sfx.pool.active).toHaveLength(0);
  });

  it('tắt tiếng → không tạo oscillator', () => {
    const ctx = new H.Ctx();
    const sfx = new Sfx({ sound: new H.WebAudioSoundManager(ctx) } as never);
    Sfx.muted = true;
    sfx.play('hit');
    Sfx.muted = false;
    expect(ctx.oscs).toHaveLength(0);
  });
});

describe('US-AUD-04 âm lượng riêng nhạc / hiệu ứng / giọng', () => {
  it('busGains: 3 bus độc lập; đọc to hạ nhạc + hiệu ứng (giọng giữ); tắt tiếng = 0 cả 3', () => {
    const s = { musicVolume: 0.4, sfxVolume: 0.8, voiceVolume: 0.5, muted: false };
    expect(busGains(s, false)).toEqual({ music: 0.4, sfx: 0.8, voice: 0.5 });
    expect(busGains({ ...s, musicVolume: 0 }, false)).toEqual({ music: 0, sfx: 0.8, voice: 0.5 });
    const d = busGains(s, true);
    expect(d.music).toBeCloseTo(0.4 * SPEECH_DUCK);
    expect(d.sfx).toBeCloseTo(0.8 * SPEECH_DUCK);
    expect(d.voice).toBe(0.5);
    expect(busGains({ ...s, muted: true }, false)).toEqual({ music: 0, sfx: 0, voice: 0 });
    // IN-10: tắt nhạc nền vẫn giữ hiệu ứng (và ngược lại)
    expect(busGains({ ...s, bgmOn: false }, false)).toEqual({ music: 0, sfx: 0.8, voice: 0.5 });
    expect(busGains({ ...s, sfxOn: false }, false)).toEqual({ music: 0.4, sfx: 0, voice: 0.5 });
    // Cài đặt cũ chưa có voiceVolume → giọng 100 %.
    expect(busGains({ ...s, voiceVolume: undefined as never }, false).voice).toBe(1);
  });

  it('AudioDirector áp vào bus thật: nhạc → Music.bus, hiệu ứng → Sfx.volume, giọng → speech.volume', () => {
    const { a, set } = director({ musicVolume: 0.3, sfxVolume: 0.7, voiceVolume: 0.2 });
    set({});
    const m = (Music as unknown as { inst: { volume: number; bus: InstanceType<typeof H.Node> } }).inst;
    expect(m.volume).toBeCloseTo(0.3);
    expect(Sfx.volume).toBeCloseTo(0.7);
    expect(H.speech.volume).toBeCloseTo(0.2);
    set({ settings: { voiceVolume: 0.9 } as never });
    expect([m.volume, Sfx.volume, H.speech.volume].map((x) => +x.toFixed(2))).toEqual([0.3, 0.7, 0.9]);
    expect(a.gains).toEqual(busGains({ musicVolume: 0.3, sfxVolume: 0.7, voiceVolume: 0.9, muted: false }, false));
  });
});

describe('US-AUD-05 giới hạn số tiếng cùng lúc', () => {
  it(`tối đa ${MAX_SFX_VOICES} tiếng; tiếng thường thứ 9 bị bỏ`, () => {
    const p = new SfxVoicePool();
    for (let i = 0; i < 12; i++) p.acquire('hit');
    expect(MAX_SFX_VOICES).toBe(8);
    expect(p.active).toHaveLength(8);
  });

  it('cảnh báo luôn được nghe: chiếm chỗ tiếng cũ nhất ưu tiên thấp (bước chân trước), dừng tiếng bị chiếm', () => {
    const p = new SfxVoicePool();
    const stopped: string[] = [];
    p.acquire('hit', () => stopped.push('hit0'));
    p.acquire('step', () => stopped.push('step'));
    for (let i = 1; i < 7; i++) p.acquire('hit', () => stopped.push(`hit${i}`));
    expect(p.active).toHaveLength(8);
    expect(p.acquire('telegraph')).not.toBeNull();
    expect(stopped).toEqual(['step']);
    expect(p.acquire('hurt')).not.toBeNull();
    expect(stopped).toEqual(['step', 'hit0']);
    expect(p.active).toHaveLength(8);
    // Đầy toàn cảnh báo → cảnh báo mới bị bỏ, không ngắt cảnh báo cũ.
    const q = new SfxVoicePool();
    for (let i = 0; i < 8; i++) q.acquire('telegraph');
    expect(q.acquire('telegraph')).toBeNull();
    expect(sfxPriority('telegraph')).toBeGreaterThan(sfxPriority('hit'));
  });

  it('Sfx thật khi đông quái: 30 tiếng trúng cùng lúc → chỉ 8 tiếng; cảnh báo vẫn phát; phát xong trả chỗ', () => {
    const ctx = new H.Ctx();
    const a = new Sfx({ sound: new H.WebAudioSoundManager(ctx) } as never);
    const ui = new Sfx({ sound: new H.WebAudioSoundManager(ctx) } as never); // bể dùng chung với tiếng giao diện
    for (let i = 0; i < 30; i++) (i % 2 ? a : ui).play('hit');
    expect(Sfx.pool.active).toHaveLength(8);
    expect(ctx.oscs).toHaveLength(8 * 2); // tiếng "hit" = 2 dao động
    const n = ctx.oscs.length;
    a.play('telegraph');
    expect(ctx.oscs.length).toBe(n + 1);
    expect(ctx.oscs.slice(0, 2).every((o) => o.stopped >= 2)).toBe(true); // tiếng cũ nhất bị ngắt
    expect(Sfx.pool.active.map((v) => v.cue)).toContain('telegraph');
    ctx.oscs.forEach((o) => o.onended?.());
    expect(Sfx.pool.active).toHaveLength(0);
  });
});
