// Cẩm nang · «bánh xe hệ» (US-103-BAT-HE mục 2, AC-103E-2-5) và sáu ô phản ứng (US-103-PHAN-UNG-HE mục 2).
import { useState } from 'preact/hooks';
import { MEDIC_LINE, REACTION_NAMES, WHEEL_LINE } from '@/app/elementVoice';
import type { Content } from '@/content';
import { ELEMENT_ICON, elementMark, reactElements } from '@/domain/elementMarks';
import { SOON_PART } from '@/domain/lockLines';
import { AtlasSprite } from './atlasSprite';
import { lockAttrs } from './lockNote';
import './elementWheel.css';

/** Tên hệ theo US-103-BAT-HE mục 3 (chỉ dùng cho `aria-label`, trên màn chỉ có hình). */
const NAMES: Readonly<Record<string, string>> = { lua: 'Lửa', tho: 'Thổ', kim: 'Kim', bang: 'Băng-Nước', thucvat: 'Thực vật', gio: 'Gió', doc: 'Độc dược', sinhvat: 'Sinh Vật', am: 'Ám', set: 'Sét' };
const SIZE = 144;
const R = 50;
/** Đỉnh thứ i của ngũ giác, đỉnh đầu ở trên. */
const at = (i: number) => {
  const a = ((i * 72 - 90) * Math.PI) / 180;
  return [SIZE / 2 + Math.cos(a) * R, SIZE / 2 + Math.sin(a) * R] as const;
};

export function ElementWheel({ content, seen, hx, say }: { content: Content; seen: readonly string[]; hx: boolean; say: (line: string) => void }) {
  const [pick, setPick] = useState<{ el?: string | undefined; text: string }>({ text: '' });
  const tell = (text: string, el?: string) => {
    setPick({ el, text });
    say(text);
  };
  const reactions = [...(content.combat.reactions?.pairs.map((p) => p.id) ?? []), 'R6'];
  return (
    <div class="ew" data-testid="element-wheel">
      {content.combat.elements!.cycles.map((cycle, w) => (
        <div class="ew-ring" key={w} data-testid="ew-ring">
          <svg viewBox={`0 0 ${SIZE} ${SIZE}`} aria-hidden="true">
            <defs>
              <marker id={`ew-head${w}`} viewBox="0 0 8 8" refX="5" refY="4" markerWidth="4" markerHeight="4" orient="auto">
                <path d="M0 0L8 4L0 8Z" fill="#ffd23f" />
              </marker>
            </defs>
            {cycle.map((el, i) => {
              const [x1, y1] = at(i);
              const [x2, y2] = at(i + 1);
              const len = Math.hypot(x2 - x1, y2 - y1);
              const cut = 23 / len;
              return <line key={el} x1={x1 + (x2 - x1) * cut} y1={y1 + (y2 - y1) * cut} x2={x2 - (x2 - x1) * cut} y2={y2 - (y2 - y1) * cut} stroke="#ffd23f" stroke-width="3" marker-end={`url(#ew-head${w})`} />;
            })}
          </svg>
          {cycle.map((el, i) => {
            const [x, y] = at(i);
            return (
              <button
                key={el}
                type="button"
                data-nav
                class={`ew-node${pick.el === el ? ' on' : ''}`}
                data-testid="ew-node"
                data-el={el}
                aria-label={NAMES[el]}
                style={{ left: `${x}px`, top: `${y}px`, borderColor: elementMark({ elements: true, content }, { def: { element: el } })?.color }}
                onClick={() => tell(WHEEL_LINE, el)}
              >
                {ELEMENT_ICON[el]}
              </button>
            );
          })}
        </div>
      ))}
      {/* Y dược đứng ngoài hai vòng. */}
      <button type="button" data-nav class="ew-medic" data-testid="ew-medic" aria-label="Y dược" onClick={() => tell(MEDIC_LINE)}>
        <AtlasSprite group="icons_skills" names={['kit_line_yduoc']} size={40} still />
      </button>
      <div class="ew-reacts">
        {reactions.map((id) => {
          const els = reactElements(content, id); // đã là hình của hai hệ
          const fresh = !hx || !seen.includes(id);
          return (
            <button
              key={id}
              type="button"
              data-nav
              class={`ew-react${fresh ? ' dim' : ''}`}
              data-testid="ew-react"
              data-id={id}
              aria-label={REACTION_NAMES[id]}
              {...(hx ? { onClick: () => tell(REACTION_NAMES[id]!) } : lockAttrs(SOON_PART))}
            >
              <span class="ew-pic" aria-hidden="true">
                {/* Dùng lại hình của Dom: năm hiệu ứng nổ; «Thuốc Lâu» là khung ghép bản dài (vòng bùa + mũi tên). */}
                <AtlasSprite group="fx_react" names={[CLIPS[id]!]} size={48} at={id === 'R6' ? 0 : 3} still />
              </span>
              <span class="ew-els" aria-hidden="true">{els.join('')}</span>
              {!hx && <i aria-hidden="true">🔒</i>}
            </button>
          );
        })}
      </div>
      <p class="ew-say" data-testid="ew-say" aria-live="polite">{pick.text}</p>
      <div class="ew-foes">
        {[...content.enemies.values()].map((e) => (
          <button
            key={e.id}
            type="button"
            data-nav
            class="ew-foe"
            data-testid="ew-foe"
            data-el={e.element}
            aria-label={e.name}
            onClick={() => setPick({ el: e.element, text: e.name })}
          >
            <AtlasSprite group={e.atlas!} names={['idle_down', 'idle.down']} size={64} still />
            <span aria-hidden="true">{ELEMENT_ICON[e.element ?? '']}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

const CLIPS: Readonly<Record<string, string>> = { R1: 'r1_steam_side', R2: 'r2_fire_spin_side', R3: 'r3_chain_side', R4: 'r4_shadow_wolf_side', R5: 'r5_bubbles_side', R6: 'pair_frame_long_side' };
