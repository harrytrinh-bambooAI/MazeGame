// Bảng nhiệm vụ chính theo cốt truyện (IN-22): tên nhiệm vụ + tiến độ (vd 2/5) + từng bước cần làm. Có [X], nút ≥ 44 px.
import { useEffect, useRef, useState } from 'preact/hooks';
import { TALENT_GAIN } from '@/domain/character/talents';
import { QUEST_REGION_ICON, questBoard, type QuestBoardMap, type QuestBoardTrial } from '@/app/questBoardApi';
import { RegionBadge } from './regionBadge';
import { CloseX } from './closeX';
import { useKeyboardNav, useSay } from './hooks';
import { useAutoRead } from './readAloud';
import './questBoard.css';
import './talentTab.css';
import './talentQuest.css';

/** IN-40: bản đồ màn hiện tại (vẽ lại từ điểm ảnh bản đồ nhỏ) + chấm bé + lối thoát (cột GIỮA). */
function MapPane({ m }: { m: QuestBoardMap }) {
  const cv = useRef<HTMLCanvasElement>(null);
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
  return (
    <div class="qb-map" data-testid="quest-map">
      <div class="qb-mtitle" data-testid="quest-map-title">🗺️ {m.title}</div>
      {m.badge && <div class="qb-mbadge" data-testid="quest-map-badge">{m.badge}</div>}
      <canvas ref={cv} width={m.gw} height={m.gh} class="qb-canvas" aria-label="Bản đồ màn này" style={{ aspectRatio: `${m.gw} / ${m.gh}` }} />
    </div>
  );
}

/** Cột TRÁI: cửa sang màn khác = nút chọn rồi bấm Đi. */
function Doors({ m }: { m: QuestBoardMap }) {
  const [pick, setPick] = useState<string | null>(null);
  const go = () => {
    if (!pick) return;
    questBoard.close();
    m.onGo(pick);
  };
  return (
    <div class="qb-doors" data-testid="quest-doors" role="group" aria-label="Cửa sang bản đồ khác">
      {m.doors.map((dr) => (
        <button key={dr.id} class={`btn qb-door${pick === dr.id ? ' selected' : ''}`} data-nav data-testid={`quest-door-${dr.id}`} aria-pressed={pick === dr.id} aria-label={`${dr.name} · ${dr.label}`} onClick={() => setPick(dr.id)}>
          <RegionBadge region={dr.id} icon={QUEST_REGION_ICON[dr.id] ?? '🚪'} size={22} />
          <span class="qb-dtx"><b>{dr.name}</b><small>{dr.label}</small></span>
        </button>
      ))}
      {m.doors.length > 0 && <button class="btn primary qb-go" data-nav data-testid="quest-door-go" aria-label="Đi" disabled={!pick} onClick={go}>▶ Đi</button>}
    </div>
  );
}

const trialIcon = (t: QuestBoardTrial, k = `t${t.tier}`) => `icons/talent/${t.laneId}_${k}.svg`;

/** Hộp cảnh báo trước khi vào Thử Luyện (US-093-4a, SPEC-093-D2 §2 `warn`): thua là về Làng, hạ boss được +2 / +3 / +3 / +4 điểm theo mốc; hiện mỗi lần. */
function TrialWarn({ t, onGo, onNo }: { t: QuestBoardTrial; onGo: () => void; onNo: () => void }) {
  const boss = t.boss!;
  const gain = TALENT_GAIN[Number(t.id.split('-').pop())] ?? 2;
  const say = `Thử luyện: thua là về Làng làm lại. Hạ ${boss.name} được ${gain} điểm Trấn Phái`;
  const app = questBoard.get()?.app;
  if (app) useAutoRead(app, say);
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.stopPropagation();
      onNo();
    };
    window.addEventListener('keydown', k, true);
    return () => window.removeEventListener('keydown', k, true);
  }, [onNo]);
  return (
    <div class={`tp-veil tw-veil el-${t.el}`} onPointerDown={(e) => e.target === e.currentTarget && onNo()}>
      <div class="tp-dlg tw-dlg" role="dialog" aria-label={say} data-testid="talent-trial-warn" data-quest={`TL-${t.id.slice(6)}`}>
        <div class="tw-boss">
          <span class="tw-ic" role="img" aria-label={boss.name} data-testid="trial-warn-boss">{boss.icon}</span>
          <span class="tx"><b>{boss.name}</b><small><span aria-hidden="true">👤</span> Một mình · {boss.region}</small></span>
        </div>
        <div class="tw-cells">
          <div class="tw-cell bad"><span class="ic" aria-hidden="true">💀➜🏘</span><span>thua: làm lại</span></div>
          <div class="tw-cell ok"><span class="ic" aria-hidden="true">🎁 +◆{gain}</span><span>điểm Trấn Phái</span></div>
        </div>
        <div class="btns">
          <button type="button" class="tp-btn buy tw-go" data-nav data-testid="trial-warn-go" aria-label="Vào thử luyện" onClick={onGo}>▶ Vào</button>
          <button type="button" class="tp-btn tw-no" data-nav data-testid="trial-warn-no" aria-label="Thôi, chưa vào" onClick={onNo}>✖ Thôi</button>
        </div>
      </div>
    </div>
  );
}

/** Thẻ Thử Luyện (SPEC-091 mục 5): tên, "👤 Một mình · nghề", bước, dòng thưởng "🔓 [icon tầng] tên", nút ▶ Đi / ✔ Xong. */
function TrialCard({ t }: { t: QuestBoardTrial }) {
  const [warn, setWarn] = useState(false);
  const say = useSay(questBoard.get()?.app?.store.get().settings.touchControls);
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
          <div key={i}>{t.done ? '✔' : '▶'} {say(x)}</div>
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
          <button class="tp-btn buy" data-nav data-testid="trial-go" aria-label={`Đi làm ${t.name}${t.boss ? ` · hạ ${t.boss.name}` : ''}`} disabled={!t.available || !!t.locked} data-locked={t.locked ? '1' : '0'} onClick={() => (t.locked ? undefined : t.warn ? setWarn(true) : (questBoard.close(), t.onGo()))}>{t.locked ? '🔒' : '▶ Đi'}</button>
        )}
      </div>
      {warn && <TrialWarn t={t} onGo={() => { questBoard.close(); t.onGo(); }} onNo={() => setWarn(false)} />}
    </div>
  );
}

function Panel({ onClose }: { onClose: () => void }) {
  const d = questBoard.get()!;
  const trials = d.trials ?? [];
  const say = useSay(d.app?.store.get().settings.touchControls);
  const [sel, setSel] = useState<string | null>(null);
  const picked = trials.find((t) => t.id === sel);
  const ref = useKeyboardNav(onClose);
  return (
    <div class="overlay dim center" ref={ref} data-testid="quest-board" onPointerDown={(e) => e.target === e.currentTarget && onClose()}>
      <div class={`panel qb-panel${d.map ? ' has-map' : ''}`} role="dialog" aria-label="Nhiệm vụ">
        <CloseX onClose={onClose} testid="quest-board-close" autofocus />
        <div class="qb-cols">
        {d.map && <Doors m={d.map} />}
        {d.map && <MapPane m={d.map} />}
        <div class="qb-list" data-testid="quest-list">
        <div class="qb-title">📜</div>
        {picked && <TrialCard t={picked} />}
        {d.stories.length === 0 && <div class="qb-goal">{say(d.fallback)}</div>}
        {d.stories.map((s) => {
          const done = s.steps.filter((x) => x.done).length;
          const rw = s.reward;
          return (
            <div class="qb-story" key={s.id} data-testid="quest-story">
              <div class="qb-head">
                <span class="qb-name">★ {say(s.name)}</span>
                <b class="qb-count" data-testid="quest-count">{done}/{s.steps.length}</b>
              </div>
              <div class="qb-meta">
                {s.where && <span data-testid="quest-where"><RegionBadge region={s.where.region ?? ''} icon={s.where.icon} size={18} /> {s.where.name}</span>}
                {s.giver && <span data-testid="quest-giver"><span aria-hidden="true">🧑</span> {s.giver}</span>}
                {rw && (
                  <span data-testid="quest-reward">
                    {rw.exp > 0 && <><span aria-hidden="true">⭐</span>{rw.exp}</>}
                    {rw.gold > 0 && <><span aria-hidden="true">🪙</span>{rw.gold}</>}
                    {rw.grants && <span aria-hidden="true">🎁</span>}
                  </span>
                )}
              </div>
              <div class="qb-steps" data-testid="quest-steps">
              {s.steps.map((x, i) => (
                <div class={`qb-step${x.done ? ' done' : ''}`} key={i}>
                  <span aria-hidden="true">{x.done ? '✓' : '◇'}</span> {say(x.text)}
                  {!x.done && x.target > 1 ? ` · ${Math.min(x.progress, x.target)}/${x.target}` : ''}
                </div>
              ))}
              </div>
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
