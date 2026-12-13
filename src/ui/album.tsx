// Sổ Quái dán tem (đợt 3A): tem quái hiện sprite chạy lặp; chạm → tranh 2 giây "vùng cam báo trước, né ra" cho bé học né bằng hình.
// Tem chưa mở: bóng đen + vòng tiến độ (7/10). Chỉ để ngắm — không thêm chỉ số. Gần như không có chữ.
import { useEffect, useState } from 'preact/hooks';
import type { App } from '@/app/App';
import { canReplayEnding } from '@/domain/story/ending';
import { albumRegions, regionStickers, telegraphShape, type Sticker, type TelegraphShape } from '@/domain/album';
import { AtlasSprite, reducedMotion } from './atlasSprite';
import { Icon } from './icons';
import { usePhoneLand } from './hooks';
import './album.css';

const REGION_ICON: Record<string, string> = { forest: 'stamp_forest', crystal_mine: 'stamp_crystal', mist_swamp: 'stamp_mist', gear_citadel: 'stamp_gear', sun_moon_castle: 'stamp_sunmoon' };

const IDLE = ['idle_down'];
const TELE = ['telegraph_down', 'telegraph_slam_down', 'telegraph_clamp_down', 'telegraph_dive_down'];
const ATK = ['attack_down', 'attack_slam_down'];

/** Vòng tiến độ tròn có số `có/cần`. */
function Ring({ have, need }: { have: number; need: number }) {
  const r = 15;
  const c = 2 * Math.PI * r;
  return (
    <svg class="stk-ring" viewBox="0 0 40 40" width="40" height="40" data-testid="ring">
      <circle cx="20" cy="20" r="19" fill="#14122bcc" />
      <circle cx="20" cy="20" r={r} fill="none" stroke="#ffffff30" stroke-width="4" />
      <circle cx="20" cy="20" r={r} fill="none" stroke="#9bff3c" stroke-width="4" stroke-linecap="round" stroke-dasharray={`${(c * have) / need} ${c}`} transform="rotate(-90 20 20)" />
      <text x="20" y="24" text-anchor="middle" font-size="11" font-weight="800" fill="#fff" font-family="inherit">
        {have}/{need}
      </text>
    </svg>
  );
}

function Tile({ s, sel, onPick }: { s: Sticker; sel: boolean; onPick: () => void }) {
  const [wiggle, setWiggle] = useState(0);
  return (
    <button
      key={wiggle}
      class={`stk ${s.kind} ${s.unlocked ? 'on' : 'off'} ${s.gold ? 'gold' : ''} ${sel ? 'sel' : ''} ${wiggle ? 'wiggle' : ''}`}
      data-nav
      data-testid={`sticker-${s.id}`}
      data-state={s.unlocked ? 'unlocked' : 'locked'}
      data-gold={s.gold ? '1' : '0'}
      data-have={s.have}
      aria-label={s.unlocked ? s.name : `${s.have}/${s.need}`}
      title={s.unlocked ? s.name : undefined}
      onClick={() => {
        if (s.unlocked) onPick();
        else setWiggle((n) => n + 1);
      }}
    >
      <AtlasSprite group={s.atlas} names={IDLE} size={64} fps={5} silhouette={!s.unlocked} />
      {s.unlocked ? <span class="stk-badge" aria-hidden="true">{s.kind === 'boss' ? '👁' : s.gold ? '★' : ''}</span> : <Ring have={s.have} need={s.need} />}
    </button>
  );
}

const STAGE_W = 190;
const STAGE_H = 124;
/** Hình + chỗ bé đứng + chỗ né tới, theo hình vùng cam. */
const GEOM: Record<TelegraphShape | 'target', { hero: [number, number]; dodge: [number, number] }> = {
  line: { hero: [150, 100], dodge: [150, 38] },
  circle: { hero: [86, 96], dodge: [160, 96] },
  target: { hero: [140, 96], dodge: [172, 46] },
  cone: { hero: [150, 84], dodge: [150, 34] },
};

function Hero() {
  return (
    <svg viewBox="-12 -30 24 34" width="24" height="34" aria-hidden="true">
      <ellipse cx="0" cy="2" rx="9" ry="3" fill="#0007" />
      <rect x="-8" y="-16" width="16" height="17" rx="5" fill="#1a8fb3" />
      <circle cx="0" cy="-20" r="8" fill="#36d6ff" />
      <rect x="-5" y="-23" width="10" height="4" rx="2" fill="#0b1020" />
    </svg>
  );
}

function Orange({ shape, target }: { shape: TelegraphShape; target: boolean }) {
  const cls = 'hint-orange';
  if (shape === 'line') return <rect class={cls} x="62" y="72" width="126" height="36" rx="8" style={{ transformOrigin: '62px 90px' }} />;
  if (shape === 'cone') return <polygon class={cls} points="84,78 190,22 190,124" style={{ transformOrigin: '84px 78px' }} />;
  return target ? <circle class={cls} cx="140" cy="92" r="34" style={{ transformOrigin: '140px 92px' }} /> : <circle class={cls} cx="50" cy="88" r="46" style={{ transformOrigin: '50px 88px' }} />;
}

/** Tranh 2 giây: quái báo trước (vùng cam lớn dần) → đòn → bé đã né ra ngoài ✓. `run` đổi → chạy lại. */
export function DodgeHint({ s, run }: { s: Sticker; run: number }) {
  const shape = telegraphShape(s.behavior);
  const target = s.behavior === 'lob' || s.behavior === 'burrow';
  const g = GEOM[shape === 'circle' && target ? 'target' : shape];
  const [phase, setPhase] = useState<'idle' | 'tele' | 'atk'>('idle');
  const still = reducedMotion();
  useEffect(() => {
    if (!run || still) return;
    setPhase('tele');
    const a = setTimeout(() => setPhase('atk'), 1100);
    const b = setTimeout(() => setPhase('idle'), 1700);
    return () => (clearTimeout(a), clearTimeout(b));
  }, [run, still, s.id]);
  const names = still || phase === 'tele' ? [...TELE, ...IDLE] : phase === 'atk' ? [...ATK, ...IDLE] : IDLE;
  const playing = run > 0 || still;
  return (
    <div
      class={`hint-stage ${playing ? 'play' : ''} ${still ? 'still' : ''}`}
      data-testid="dodge-hint"
      data-run={run}
      data-phase={still ? 'still' : phase}
      style={{ width: `${STAGE_W}px`, height: `${STAGE_H}px` }}
    >
      <svg viewBox={`0 0 ${STAGE_W} ${STAGE_H}`} width={STAGE_W} height={STAGE_H} aria-hidden="true">
        <rect width={STAGE_W} height={STAGE_H} rx="10" fill="#1b2838" />
        <g stroke="#2a3d54" stroke-width="1" opacity=".7">
          {[25, 50, 75, 100, 125, 150, 175].map((x) => <line key={`v${x}`} x1={x} y1="0" x2={x} y2={STAGE_H} />)}
          {[26, 52, 78, 104].map((y) => <line key={`h${y}`} x1="0" y1={y} x2={STAGE_W} y2={y} />)}
        </g>
        <g key={`${run}-${s.id}`}>
          <Orange shape={shape} target={target} />
        </g>
      </svg>
      <div class="hint-mon">
        <AtlasSprite group={s.atlas} names={names} size={84} fps={8} testid="hint-sprite" />
      </div>
      <div
        key={`h${run}-${s.id}`}
        class="hint-hero"
        style={{ left: `${g.hero[0] - 12}px`, top: `${g.hero[1] - 30}px`, '--dx': `${g.dodge[0] - g.hero[0]}px`, '--dy': `${g.dodge[1] - g.hero[1]}px` }}
      >
        <Hero />
      </div>
      <div key={`c${run}-${s.id}`} class="hint-ok" style={{ left: `${g.dodge[0] + 2}px`, top: `${g.dodge[1] - 46}px` }} aria-hidden="true">
        ✓
      </div>
    </div>
  );
}

/** Nội dung tab Sổ Quái. `desktop` = bố cục rộng, không ép vừa khung. */
export function Album({ app, desktop = false }: { app: App; desktop?: boolean }) {
  const c = app.character;
  const phone = usePhoneLand();
  const regions = albumRegions(app.content);
  const [region, setRegion] = useState(regions[0]!);
  const [selId, setSelId] = useState<string | null>(null);
  const [run, setRun] = useState(0);
  if (!c) return null;
  const list = regionStickers(app.content, c, region);
  const sel = list.find((s) => s.id === selId && s.unlocked) ?? list.find((s) => s.unlocked) ?? null;
  return (
    <div class={`album ${desktop ? 'desk' : ''} ${phone ? 'phone' : ''}`} data-testid="album">
      <div class="album-main">
        <div class="album-regions" role="tablist">
          {regions.map((r) => {
            const l = regionStickers(app.content, c, r);
            const n = l.filter((x) => x.unlocked).length;
            return (
              <button key={r} role="tab" aria-selected={r === region} aria-label={app.content.regionById.get(r)?.name} class={`chip album-region ${r === region ? 'selected' : ''}`} data-nav data-testid={`album-region-${r}`} onClick={() => (setRegion(r), setSelId(null))}>
                <Icon atlas="icons_items" frame={REGION_ICON[r] ?? 'stamp_forest'} size={26} />
                <span>
                  {n}/{l.length}
                </span>
              </button>
            );
          })}
          {canReplayEnding(c.flags) && (
            // US-M4X-33: Xem lại cảnh kết thúc tuyến chính (không phát lại tự động).
            <button class="chip album-region album-ending" data-nav data-testid="album-ending" aria-label="Xem lại cảnh kết" onClick={() => app.replayEnding()}>
              🎬
            </button>
          )}
        </div>
        <div class="album-grid" data-testid="album-grid">
          {list.map((s) => (
            <Tile key={s.id} s={s} sel={sel?.id === s.id} onPick={() => (setSelId(s.id), setRun((n) => n + 1))} />
          ))}
        </div>
      </div>
      <div class="album-side">
        {sel ? (
          <>
            <DodgeHint s={sel} run={run} />
            <div class="album-cap">
              <b>{sel.name}</b>
              <button class="btn album-replay" data-nav data-testid="album-replay" aria-label="Xem lại" onClick={() => setRun((n) => n + 1)}>
                ▶
              </button>
            </div>
          </>
        ) : (
          <div class="hint-empty" data-testid="album-empty" aria-hidden="true">
            🔒
          </div>
        )}
      </div>
    </div>
  );
}
