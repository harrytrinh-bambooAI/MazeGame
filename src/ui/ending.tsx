// US-M4X-33 · PD-455 (phương án A): cảnh kết thúc tuyến chính — 5 tranh tĩnh (5 vùng sáng lại, Đèn Trụ sáng dần, mỗi tranh
// một tiếng chuông) + tranh chào (Bơ/Sữa/Kem + pet), ~35 s. Không chữ thoại (chỉ tên vùng có sẵn). Nút Bỏ qua ≥ 44 px.
// Tranh vẽ thật (atlas `scenes_ending`, art/src/ending_scenes.mjs): mỗi tranh vùng đã vẽ sẵn 5 Đèn Trụ (sáng 1→5),
// tranh chào vẽ Bơ/Sữa/Kem + pet. Tranh phủ kín màn (cắt mép khi màn rộng hơn 16:9); chưa tải xong → nền màu vùng.
// Giảm chuyển động: chuyển tranh tức thì.
import { useEffect, useRef, useState } from 'preact/hooks';
import type { App } from '@/app/App';
import { ENDING_ART_ATLAS, endingArtName, endingDuration, endingSlides, slideAt, type EndingSlide } from '@/domain/story/ending';
import { firstFrame, reducedMotion, useGroup } from './atlasSprite';
import { CloseX } from './closeX';
import { useKeyboardNav, useStore } from './hooks';
import './ending.css';

/** Màu nền từng vùng khi tranh chưa tải xong. */
const SKY: Record<string, [string, string]> = {
  forest: ['#1f6b3a', '#c6ff8a'],
  crystal_mine: ['#3b2a7a', '#7fe8ff'],
  mist_swamp: ['#5a2a6b', '#ff9fd0'],
  gear_citadel: ['#5a3a1a', '#ffd27a'],
  sun_moon_castle: ['#7a4a10', '#fff4c2'],
};
/** Chuông Đèn Trụ — cùng 5 nốt với PILLAR_BELL (game/view/bossPurify.ts). */
const BELL = [523, 659, 784, 880, 1047];

let actx: AudioContext | null = null;
function ring(app: App, notes: number[]) {
  const s = app.store.get().settings;
  if (s.muted || s.sfxOn === false || s.sfxVolume <= 0) return;
  try {
    actx ??= new AudioContext();
    if (actx.state === 'suspended') void actx.resume();
    notes.forEach((n, k) => {
      const t = actx!.currentTime + k * 0.45;
      const o = actx!.createOscillator();
      const g = actx!.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(BELL[n] ?? 523, t);
      g.gain.setValueAtTime(0.12 * s.sfxVolume, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 1.6);
      o.connect(g).connect(actx!.destination);
      o.start(t);
      o.stop(t + 1.6);
    });
  } catch {
    // Không có âm thanh — cảnh vẫn chạy.
  }
}

/** Tranh từ atlas, phủ kín khung (background theo % để không cần đo khung). */
function SceneArt({ name }: { name: string }) {
  const ready = useGroup(ENDING_ART_ATLAS);
  const f = ready ? firstFrame(ENDING_ART_ATLAS, name) : undefined;
  if (!f) return null;
  const pos = (v: number, sheet: number, w: number) => (sheet === w ? 0 : (v / (sheet - w)) * 100);
  return (
    <div
      class="end-art"
      data-testid="ending-art"
      data-art={name}
      aria-hidden="true"
      style={{
        backgroundImage: `url(${f.url})`,
        backgroundSize: `${(f.sheetW / f.w) * 100}% ${(f.sheetH / f.h) * 100}%`,
        backgroundPosition: `${pos(f.x, f.sheetW, f.w)}% ${pos(f.y, f.sheetH, f.h)}%`,
      }}
    />
  );
}

function Slide({ s, still }: { s: EndingSlide; still: boolean }) {
  const art = endingArtName(s);
  if (s.kind === 'greet') {
    return (
      <div class={`end-slide greet${still ? ' still' : ''}`} data-testid="ending-greet" data-pillars={s.pillars}>
        <SceneArt name={art} />
      </div>
    );
  }
  const [a, b] = SKY[s.regionId!] ?? ['#222', '#fff'];
  return (
    <div class={`end-slide${still ? ' still' : ''}`} style={{ '--end-a': a, '--end-b': b }} data-testid={`ending-slide-${s.regionId}`} data-pillars={s.pillars}>
      <SceneArt name={art} />
      <div class="end-region">{s.regionName}</div>
    </div>
  );
}

export function EndingOverlay({ app }: { app: App }) {
  const e = useStore(app.store, (s) => s.ending);
  const rmSetting = useStore(app.store, (s) => s.settings.reduceMotion);
  const slides = useRef(endingSlides(app.content)).current;
  const [idx, setIdx] = useState(0);
  const skipBtn = useRef<HTMLButtonElement>(null);
  const still = !!rmSetting || reducedMotion();
  const close = () => void (e && app.finishEnding(e.id));
  const nav = useKeyboardNav(e ? close : undefined); // Esc / ○ = bỏ qua cảnh (UI-DLG-01)

  useEffect(() => {
    if (!e) return;
    setIdx(0);
    skipBtn.current?.focus();
    const t0 = performance.now();
    let last = -1;
    const total = endingDuration(slides);
    const tick = () => {
      const t = performance.now() - t0;
      const i = t >= total ? -1 : slideAt(slides, t);
      if (i < 0) return void app.finishEnding(e.id);
      if (i !== last) {
        last = i;
        setIdx(i);
        ring(app, slides[i]!.bells);
      }
    };
    tick();
    const h = setInterval(tick, 200);
    return () => clearInterval(h);
  }, [e?.id]);

  if (!e) return null;
  const s = slides[idx];
  return (
    <div ref={nav} class="ending" data-testid="ending" data-mode={e.mode} role="dialog" aria-label="Kết thúc">
      {s && <Slide key={idx} s={s} still={still} />}
      <div class="end-dots" aria-hidden="true">
        {slides.map((_, i) => (
          <i key={i} class={i <= idx ? 'on' : ''} />
        ))}
      </div>
      <CloseX onClose={close} label="Đóng" testid="ending-close" />
      <button ref={skipBtn} class="end-skip" data-nav aria-label="Bỏ qua" data-testid="ending-skip" onClick={() => void app.finishEnding(e.id)}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M2 5l8.5 7L2 19zM10.5 5l8.5 7-8.5 7z" />
          <rect x="19.5" y="5" width="2.5" height="14" rx="1" />
        </svg>
      </button>
    </div>
  );
}
