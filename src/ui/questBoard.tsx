// Bảng nhiệm vụ chính theo cốt truyện (IN-22): tên nhiệm vụ + tiến độ (vd 2/5) + từng bước cần làm. Có [X], nút ≥ 44 px.
import { useEffect, useRef, useState } from 'preact/hooks';
import { questBoard, type QuestBoardMap, type QuestBoardTrial } from '@/app/questBoardApi';
import { CloseX } from './closeX';
import { useKeyboardNav } from './hooks';
import './questBoard.css';
import './talentTab.css';
import './talentQuest.css';

/** IN-40: bản đồ màn hiện tại (vẽ lại từ điểm ảnh bản đồ nhỏ) + chấm bé + lối thoát; cửa sang bản đồ khác = nút chọn rồi bấm Đi. */
function MapPane({ m }: { m: QuestBoardMap }) {
  const cv = useRef<HTMLCanvasElement>(null);
  const [pick, setPick] = useState<string | null>(null);
  useEffect(() => {
    const c = cv.current;
    const ctx = c?.getContext('2d');
    if (!c || !ctx) return;
    const img = ctx.createImageData(m.gw, m.gh);
    img.data.set(m.pixels);
    ctx.putImageData(img, 0, 0);
    const mark = (x: number, y: number, color: string, r: number) => {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.lineWidth = 1;
      ctx.strokeStyle = '#14122b';
      ctx.stroke();
    };
    for (const e of m.exits) mark(e.x, e.y, '#FFD23F', 2.6);
    mark(m.hero.x, m.hero.y, '#FFFFFF', 2.2);
  }, [m]);
  const go = () => {
    if (!pick) return;
    questBoard.close();
    m.onGo(pick);
  };
  return (
    <div class="qb-map" data-testid="quest-map">
      <div class="qb-mtitle" data-testid="quest-map-title">🗺️ {m.title}</div>
      {m.badge && <div class="qb-mbadge" data-testid="quest-map-badge">{m.badge}</div>}
      <canvas ref={cv} width={m.gw} height={m.gh} class="qb-canvas" aria-label="Bản đồ màn này" style={{ aspectRatio: `${m.gw} / ${m.gh}` }} />
      {m.doors.length > 0 && (
        <div class="qb-doors" role="group" aria-label="Cửa sang bản đồ khác">
          {m.doors.map((dr) => (
            <button key={dr.id} class={`btn qb-door${pick === dr.id ? ' selected' : ''}`} data-nav data-testid={`quest-door-${dr.id}`} aria-pressed={pick === dr.id} aria-label={dr.label} onClick={() => setPick(dr.id)}>
              🚪 {dr.label}
            </button>
          ))}
          <button class="btn primary qb-go" data-nav data-testid="quest-door-go" aria-label="Đi" disabled={!pick} onClick={go}>▶ Đi</button>
        </div>
      )}
    </div>
  );
}

const trialIcon = (t: QuestBoardTrial, k = `t${t.tier}`) => `icons/talent/${t.laneId}_${k}.svg`;

/** Thẻ Thử Luyện (SPEC-091 mục 5): tên, "👤 Một mình · nghề", bước, dòng thưởng "🔓 [icon tầng] tên", nút ▶ Đi / ✔ Xong. */
function TrialCard({ t }: { t: QuestBoardTrial }) {
  return (
    <div class={`qj-card el-${t.el}`} data-testid="trial-card">
      <div class="hd">
        <span class="qj-ic" aria-hidden="true">{t.icon}<img src={trialIcon(t)} alt="" /></span>
        <div>
          <h3>{t.name}</h3>
          <small class="qj-sub">👤 Một mình · {t.classLabel}</small>
        </div>
      </div>
      <div class="steps">
        {t.steps.map((x, i) => (
          <div key={i}>{t.done ? '✔' : '▶'} {x}</div>
        ))}
      </div>
      <div class="rw">
        <span aria-hidden="true">🔓</span>
        <img src={trialIcon(t)} alt="" />
        <span>{t.tierName}</span>
      </div>
      <div class="ft">
        {t.done ? (
          <span class="tp-state ok" data-testid="trial-done">✔ Xong</span>
        ) : (
          <button class="tp-btn buy" data-nav data-testid="trial-go" aria-label={`Đi làm ${t.name}`} disabled={!t.available} onClick={() => { questBoard.close(); t.onGo(); }}>▶ Đi</button>
        )}
      </div>
    </div>
  );
}

function Panel({ onClose }: { onClose: () => void }) {
  const d = questBoard.get()!;
  const trials = d.trials ?? [];
  const [sel, setSel] = useState<string | null>(null);
  const picked = trials.find((t) => t.id === sel);
  const ref = useKeyboardNav(onClose);
  return (
    <div class="overlay dim center" ref={ref} data-testid="quest-board" onPointerDown={(e) => e.target === e.currentTarget && onClose()}>
      <div class={`panel qb-panel${d.map ? ' has-map' : ''}`} role="dialog" aria-label="Nhiệm vụ">
        <CloseX onClose={onClose} testid="quest-board-close" autofocus />
        <div class="qb-cols">
        <div class="qb-list">
        <div class="qb-title">📜</div>
        {d.stories.length === 0 && <div class="qb-goal">{d.fallback}</div>}
        {d.stories.map((s) => {
          const done = s.steps.filter((x) => x.done).length;
          return (
            <div class="qb-story" key={s.id} data-testid="quest-story">
              <div class="qb-head">
                <span class="qb-name">★ {s.name}</span>
                <b class="qb-count" data-testid="quest-count">{done}/{s.steps.length}</b>
              </div>
              {s.steps.map((x, i) => (
                <div class={`qb-step${x.done ? ' done' : ''}`} key={i}>
                  <span aria-hidden="true">{x.done ? '✓' : '◇'}</span> {x.text}
                  {!x.done && x.target > 1 ? ` · ${Math.min(x.progress, x.target)}/${x.target}` : ''}
                </div>
              ))}
            </div>
          );
        })}
        {trials.map((t) => (
          <button key={t.id} type="button" class={`qj-item el-${t.el}${sel === t.id ? ' on' : ''}${t.done ? ' done' : ''}`} data-nav data-testid={t.id} aria-pressed={sel === t.id} onClick={() => setSel(sel === t.id ? null : t.id)}>
            <span class="qj-ic" aria-hidden="true">{t.icon}<img src={trialIcon(t)} alt="" /></span>
            <span class="tx"><b>{t.name}</b><small>⭐ Trấn Phái · 🔓 {t.tierName}</small></span>
            <span class="qj-tag" style={{ color: t.done ? '#6dff9a' : 'var(--eyebrow, #ffc857)' }}>{t.done ? '✔' : '▶'}</span>
          </button>
        ))}
        </div>
        {picked ? <TrialCard t={picked} /> : d.map && <MapPane m={d.map} />}
        </div>
      </div>
    </div>
  );
}

export function QuestBoard() {
  const [, tick] = useState(0);
  useEffect(() => questBoard.subscribe(() => tick((n) => n + 1)), []);
  return questBoard.get() ? <Panel onClose={() => questBoard.close()} /> : null;
}
