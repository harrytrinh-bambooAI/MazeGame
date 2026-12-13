// US-M4X-33 · PD-455 (phương án A): cảnh kết thúc tuyến chính — 5 tranh tĩnh (5 vùng sáng lại, Đèn Trụ sáng dần, mỗi tranh
// một tiếng chuông) + tranh chào (Bơ/Sữa/Kem + pet), ~35 s. Không chữ thoại (chỉ tên vùng có sẵn). Nút Bỏ qua ≥ 44 px.
// Tranh tạm ghép từ atlas sẵn có (boss đã thanh tẩy + ô nền vùng) — CẦN ART: 5 tranh vẽ thật + tranh chào (Docs M4-ART).
// Giảm chuyển động: chuyển tranh tức thì, sprite đứng yên.
import { useEffect, useRef, useState } from 'preact/hooks';
import type { App } from '@/app/App';
import { endingDuration, endingSlides, slideAt, type EndingSlide } from '@/domain/story/ending';
import { AtlasSprite, reducedMotion } from './atlasSprite';
import { useStore } from './hooks';
import './ending.css';

/** Màu trời từng vùng khi sáng lại (tạm, chờ tranh Art). */
const SKY: Record<string, [string, string]> = {
  forest: ['#1f6b3a', '#c6ff8a'],
  crystal_mine: ['#3b2a7a', '#7fe8ff'],
  mist_swamp: ['#5a2a6b', '#ff9fd0'],
  gear_citadel: ['#5a3a1a', '#ffd27a'],
  sun_moon_castle: ['#7a4a10', '#fff4c2'],
};
/** Bơ = Xạ thủ, Sữa = Hộ vệ, Kem = Pháp sư (HERO_PRESET). */
const HEROES = ['ranger_m', 'guardian_m', 'mage_f'];
const PETS = ['pet_fox', 'pet_turtle', 'pet_drone', 'pet_titach'];
/** Chuông Đèn Trụ — cùng 5 nốt với PILLAR_BELL (game/view/bossPurify.ts). */
const BELL = [523, 659, 784, 880, 1047];

let actx: AudioContext | null = null;
function ring(app: App, notes: number[]) {
  const s = app.store.get().settings;
  if (s.muted || s.sfxVolume <= 0) return;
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

function Pillars({ lit }: { lit: number }) {
  return (
    <div class="end-pillars" aria-hidden="true">
      {[0, 1, 2, 3, 4].map((i) => (
        <svg key={i} class={`end-pillar ${i < lit ? 'on' : ''}`} viewBox="0 0 20 40" data-testid={i < lit ? 'ending-pillar-on' : undefined}>
          <rect x="6" y="14" width="8" height="24" rx="2" />
          <circle cx="10" cy="9" r="6" />
        </svg>
      ))}
    </div>
  );
}

function Slide({ s, still }: { s: EndingSlide; still: boolean }) {
  if (s.kind === 'greet') {
    return (
      <div class={`end-slide greet${still ? ' still' : ''}`} data-testid="ending-greet">
        <div class="end-row heroes">
          {HEROES.map((h) => (
            <AtlasSprite key={h} group={h} names={['levelup_down', 'idle_down']} size={120} fps={8} />
          ))}
        </div>
        <div class="end-row pets">
          {PETS.map((p) => (
            <AtlasSprite key={p} group={p} names={['idle_down']} size={64} fps={6} />
          ))}
        </div>
        <Pillars lit={s.pillars} />
      </div>
    );
  }
  const [a, b] = SKY[s.regionId!] ?? ['#222', '#fff'];
  return (
    <div class={`end-slide${still ? ' still' : ''}`} style={{ '--end-a': a, '--end-b': b }} data-testid={`ending-slide-${s.regionId}`}>
      <div class="end-region">{s.regionName}</div>
      <div class="end-boss">
        <AtlasSprite group={`boss_${s.bossId}`} names={['defeat_down', 'idle_down']} size={180} fps={6} loop={false} />
      </div>
      <Pillars lit={s.pillars} />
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
    <div class="ending" data-testid="ending" data-mode={e.mode} role="dialog" aria-label="Kết thúc">
      {s && <Slide key={idx} s={s} still={still} />}
      <div class="end-dots" aria-hidden="true">
        {slides.map((_, i) => (
          <i key={i} class={i <= idx ? 'on' : ''} />
        ))}
      </div>
      <button ref={skipBtn} class="end-skip" data-nav aria-label="Bỏ qua" data-testid="ending-skip" onClick={() => void app.finishEnding(e.id)}>
        ⏭
      </button>
    </div>
  );
}
