// Tab Trấn Phái dạng cây vòng tròn (TRAN-PHAI-RING v1.02, TRAN-PHAI-ASCENDANCY v1.07): mỗi nghề một hình, vẽ từ dữ liệu cây (nhánh, chuỗi, rẽ),
// vị trí nút theo `RING_LAYOUT` của nghề. Luật ở domain/character/talents (`talentBuyCheck`), state đổi tên ở `ringModel`; chỗ này không tự tính luật.
import { SOON_PART } from '@/domain/lockLines';
import { lockAttrs } from './lockNote';
import { kidOf, portraitFrame } from '@/domain/character/look';
import type { ComponentChildren } from 'preact';
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import type { App } from '@/app/App';
import { talentBuyCheck } from '@/domain/character/talents';
import type { CharacterRecord } from '@/domain/records';
import { Icon } from './icons';
import { LaneHint } from './laneHint';
import { hintSetOf } from './laneHintModel';
import { RING_LAYOUT, RING_T4 } from './talentRingLayout';
import { ResetDialog, elClass, loiIcon } from './talentShared';
import type { LoiView, RingNode, RingState, RingT4, RingView } from './talentModel';
import './talentRing.css';

type Reason = 'quest' | 'level' | 'points' | 'prev' | 'lock' | 'village';
/** Icon đầu tiên của lý do (6 icon, AC-E2-3-13) + chữ ngắn của thông báo. */
const REASON: Record<Reason, { icon: string; text: (n?: RingNode) => string }> = {
  quest: { icon: '📜', text: () => 'Thử Luyện' },
  level: { icon: '🔒', text: (n) => `Cấp ${n?.lvl ?? ''}` },
  points: { icon: '◆', text: () => 'Hết điểm' },
  prev: { icon: '⛓', text: () => 'Mở nút trước' },
  lock: { icon: '🚫', text: () => 'Đã chọn nút kia' },
  village: { icon: '🏘', text: () => 'Ở Làng' },
};
const REASON_OF: Partial<Record<RingState, Reason>> = { excl: 'lock', level: 'level', quest: 'quest', prev: 'prev', points: 'points' };
const STATE_VI: Record<RingState, string> = { owned: 'đã mở', can: 'mở được', prev: 'thiếu nút trước', level: 'thiếu cấp', quest: 'thiếu thử luyện', points: 'thiếu điểm', excl: 'bị khoá' };
/** 7 data-state vẽ thành 5 nhóm (chỉ class CSS, không phải giá trị data-state; RING §5a). */
const VIS: Record<RingState, string> = { owned: 'v-owned', excl: 'v-excl', level: 'v-gate', quest: 'v-gate', prev: 'v-dim', points: 'v-dim', can: 'v-can' };
const TYPE_ICON = { L: '⚙', F: '✨', V: '🗡', H: '✦' } as const;
const WEAPON_NAME: Record<string, string> = { sword: 'Kiếm', hammer: 'Búa', wand: 'Gậy phép', scepter: 'Quyền trượng', bow: 'Cung', crossbow: 'Nỏ', beam_cannon: 'Pháo tia sáng', gun: 'Súng ánh sáng' };

type Pt = readonly [number, number];
type Sizes = { small: number; big: number; not: number; core: number; t4: number };
const graphemes = (s: string): string[] => (typeof Intl !== 'undefined' && 'Segmenter' in Intl ? [...new Intl.Segmenter('vi', { granularity: 'grapheme' }).segment(s)].map((x) => x.segment) : Array.from(s));
/** Cỡ nút (px) theo khổ: khớp @media (min-height: 420px) trong talentRing.css. */
const sizesOf = (): Sizes => (window.matchMedia('(min-height: 420px)').matches ? { small: 48, big: 64, not: 72, core: 68, t4: 36 } : { small: 44, big: 56, not: 62, core: 60, t4: 30 });
const sizeOf = (n: RingNode, z: Sizes) => (n.cost === 3 ? z.not : n.kind === 'minor' ? z.small : z.big);
const sizeClass = (n: RingNode) => (n.cost === 3 ? 'not' : n.kind === 'minor' ? 'small' : 'big');

function NodeIcon({ n, px }: { n: RingNode; px?: number }) {
  if (n.frame) return <Icon atlas="icons_skills" frame={n.frame} size={px ?? 36} />;
  if (n.laneId) return <img src={loiIcon(n.laneId, n.kind === 'minor' ? 't2' : 't3')} alt="" style={px ? { width: px, height: px } : undefined} />;
  if (n.type === 'V' && n.weapon) return <Icon atlas="icons_skills" frame={`atk_${n.weapon}`} size={px ?? 36} />;
  return <span class="e1">{graphemes(n.icon)[0]}</span>;
}
const secondIcon = (n: RingNode) => {
  const g = graphemes(n.icon);
  if (n.frame) return '';
  return n.laneId || (n.type === 'V' && n.weapon) ? g[g.length - 1] : (g[1] ?? '');
};

function Points({ v }: { v: RingView }) {
  let i = 0;
  const freeEnd = v.spent + v.free;
  return (
    <div class="tr-pts" role="img" aria-label={`Điểm Trấn Phái: đã dùng ${v.spent} trên ${v.total}, còn ${v.free} điểm mở được`} data-testid="talent-points">
      {v.groups.map((g) => (
        <span class="grp" key={g.level}>
          <span class="row">
            {Array.from({ length: g.n }, () => {
              const k = i++;
              return <span key={k} class={`pip ${k < v.spent ? 'spent' : k < freeEnd ? 'free' : 'later'}`} />;
            })}
          </span>
          <small>{g.level}</small>
        </span>
      ))}
      <b aria-hidden="true">◆{v.free}</b>
      <span class="of" aria-hidden="true">/12</span>
    </div>
  );
}

const seg = (a: Pt, b: Pt, on: boolean, el: string, key: string) => <line key={key} class={on ? `w on el-${el}` : 'w'} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />;

/** Đường nối + vạch rẽ: chuỗi nối liền từ Tâm; rẽ từ Tâm qua điểm rẽ (chấm), rẽ cuối chuỗi từ nút cuối; 🚫 trong chữ Y khi còn chỗ thoáng ≥ 20 px. */
function Wires({ v, W, H, P, J, c0, z }: { v: RingView; W: number; H: number; P: (id: string) => Pt; J: (branchId: string) => Pt; c0: Pt; z: Sizes }) {
  const lines: ComponentChildren[] = [];
  const marks: { x: number; y: number; k: string }[] = [];
  const branches = [...new Set(v.nodes.map((n) => n.branchId))];
  const clear = (x: number, y: number) => Math.min(...v.nodes.map((n) => Math.hypot(P(n.id)[0] - x, P(n.id)[1] - y) - sizeOf(n, z) / 2));
  for (const id of branches) {
    const ns = v.nodes.filter((n) => n.branchId === id);
    const chain = ns.filter((n) => !n.excl.length);
    const forks = ns.filter((n) => n.excl.length);
    let prev: Pt = c0;
    for (const n of chain) {
      lines.push(seg(prev, P(n.id), n.state === 'owned', n.el, `c-${n.id}`));
      prev = P(n.id);
    }
    if (!forks.length) continue;
    let j: Pt = prev;
    const picked = forks.find((n) => n.state === 'owned');
    if (!chain.length) {
      j = J(id);
      lines.push(seg(c0, j, !!picked, (picked ?? forks[0]!).el, `j-${id}`));
      lines.push(<circle key={`d-${id}`} class={picked ? `dot on el-${picked.el}` : 'dot'} cx={j[0]} cy={j[1]} r={5} />);
    }
    for (const n of forks) lines.push(seg(j, P(n.id), n.state === 'owned', n.el, `f-${n.id}`));
    for (let i = 0; i + 1 < forks.length; i++) {
      const A = P(forks[i]!.id);
      const B = P(forks[i + 1]!.id);
      lines.push(<line key={`x-${forks[i]!.id}`} class="excl" x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} />);
      const M: Pt = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
      for (let k = 0; k <= 16; k++) {
        const t = 1 - k * 0.05;
        const X = j[0] + (M[0] - j[0]) * t;
        const Y = j[1] + (M[1] - j[1]) * t;
        if (X < 12 || Y < 12 || X > W - 12 || Y > H - 12) continue;
        if (clear(X, Y) >= 20) {
          marks.push({ x: X, y: Y, k: `${forks[i]!.id}` });
          break;
        }
      }
    }
  }
  return (
    <>
      <svg class="wires" aria-hidden="true" width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <ellipse class="rim" cx={c0[0]} cy={c0[1]} rx={Math.max(0, W / 2 - 4)} ry={Math.max(0, H / 2 - 4)} />
        <circle class="rimcore" cx={c0[0]} cy={c0[1]} r={z.core / 2 + 10} />
        {lines}
      </svg>
      {marks.map((m) => (
        <span key={m.k} class="xpair" aria-hidden="true" style={{ left: m.x, top: m.y }}>
          🚫
        </span>
      ))}
    </>
  );
}
function Detail({ v, n, village, onBuy }: { v: RingView; n: RingNode; village: boolean; onBuy: () => void }) {
  const dim = n.state === 'excl' || n.state === 'level' || n.state === 'quest';
  const rows: ComponentChildren[] = [];
  if (n.type === 'V') {
    rows.push(
      <div class={`wp${dim ? ' dim' : ''}`} key="wp">
        <span>{n.weapon ? <Icon atlas="icons_skills" frame={n.frame ?? `atk_${n.weapon}`} size={20} /> : graphemes(n.icon)[0]}</span>
        <em>khi cầm {n.weaponName ?? WEAPON_NAME[n.weapon ?? ''] ?? ''}</em>
      </div>,
    );
  }
  if (n.type === 'H') {
    rows.push(
      <div class={`hc${dim ? ' dim' : ''}`} key="hc">
        <span>✦</span>
        <em>mọi vũ khí</em>
      </div>,
    );
  }
  n.fx.forEach((f, i) => {
    const sp = f.indexOf(' ');
    rows.push(
      <div class={dim ? 'dim' : ''} key={`fx${i}`}>
        <span>{sp > 0 ? f.slice(0, sp) : ''}</span>
        <em>{sp > 0 ? f.slice(sp + 1) : f}</em>
      </div>,
    );
  });
  const byId = new Map(v.nodes.map((x) => [x.id, x]));
  const why = (r: Reason, body: ComponentChildren) => (
    <div class="why" data-testid="talent-reason" data-reason={r}>
      <span class="ico">{REASON[r].icon}</span>
      {body}
    </div>
  );
  let foot: ComponentChildren;
  if (n.state === 'owned') foot = <div class="done" data-testid="talent-owned">✔ Đã mở</div>;
  else if (n.state === 'can' && !village) foot = why('village', 'ở Làng');
  else if (n.state === 'can') {
    foot = (
      <button type="button" class="buy" data-nav data-testid="talent-buy" aria-label={`Mở ${n.name}, ${n.cost} điểm`} onClick={onBuy}>
        ◆{n.cost} Mở
      </button>
    );
  } else if (n.state === 'excl') {
    const o = n.lockedBy ? byId.get(n.lockedBy) : undefined;
    foot = why('lock', <>{o && <span class="mini"><NodeIcon n={o} px={24} /></span>}<span class="ico">↺🏘</span></>);
  } else if (n.state === 'level') foot = why('level', `${n.lvl}`);
  else if (n.state === 'quest') foot = why('quest', <>{n.lvl}<span class="ico">👑</span></>);
  else if (n.state === 'prev') {
    const o = n.req ? byId.get(n.req) : undefined;
    foot = why('prev', o ? <span class="mini"><NodeIcon n={o} px={24} /></span> : null);
  } else foot = why('points', '✖ hết điểm');
  return (
    <div class={`tr-detail el-${n.el}`} data-testid="talent-detail">
      <div class="dh">
        <span class="ic"><NodeIcon n={n} px={30} /></span>
        <span class="nm">
          <b data-testid="talent-node-name">{n.name}</b>
          <small>{TYPE_ICON[n.type]} {n.branchLabel}{n.excl.length ? ' · chọn 1' : ''}</small>
        </span>
        <span class={`price${n.state === 'owned' ? ' ok' : ''}`}>{n.state === 'owned' ? '✔' : `◆${n.cost}`}</span>
      </div>
      <div class="fx" data-testid="talent-fx">{rows.slice(0, 3)}</div>
      {foot}
    </div>
  );
}

const T4_VIS: Record<RingT4['state'], string> = { owned: 'v-owned', level: 'v-gate', quest: 'v-gate', prev: 'v-dim', soon: 'v-dim' };
const t4Badge = (t: RingT4) => (t.state === 'owned' ? '✔' : t.state === 'level' ? `🔒${t.lvl}` : t.state === 'quest' ? `📜${t.lvl}` : t.state === 'soon' ? '🔒' : '⛓');

/** Bảng chi tiết nút T4: 2 điều kiện mở (✔ = đã đạt), không có nút Mở (T4 tự mở). */
function T4Detail({ t }: { t: RingT4 }) {
  const row = (ico: string, text: string, done: boolean) => (
    <div class={done ? '' : 'dim'}>
      <span>{done ? '✔' : ico}</span>
      <em>{text}</em>
    </div>
  );
  return (
    <div class="tr-detail" data-testid="talent-detail">
      <div class="dh">
        <span class="ic"><Icon atlas="icons_skills" frame={`tal_${t.laneId}_t4`} size={30} /></span>
        <span class="nm">
          <b data-testid="talent-node-name">{t.name}</b>
          <small>⚙ {t.laneName}</small>
        </span>
        {t.state === 'owned' && <span class="price ok">✔</span>}
      </div>
      <div class="fx" data-testid="talent-fx">
        <div>
          <span>✨</span>
          <em>Chiêu lớn</em>
        </div>
        {row('📜', `${t.trial} ${t.lvl}`, t.trialDone)}
        {row('⛓', '2 nút Lối', t.nodesOk)}
      </div>
      {t.state === 'owned' ? (
        <div class="done" data-testid="talent-owned">✔ Đã mở</div>
      ) : t.state === 'soon' ? null : (
        <div class="why" data-testid="talent-reason" data-reason={t.state}>
          <span class="ico">{REASON[t.state].icon}</span>
          {t.state === 'prev' ? '2 nút Lối' : t.lvl}
          {t.state === 'quest' && <span class="ico">👑</span>}
        </div>
      )}
    </div>
  );
}

export interface RingBookProps {
  app: App;
  c: CharacterRecord;
  /** Mô hình cũ chỉ dùng cho hộp xác nhận (icon Lối, số điểm). */
  v: LoiView;
  rv: RingView;
  village: boolean;
  subTabs: ComponentChildren;
  onSwapped: () => void;
}

/** Toàn bộ tab (hàng đầu + khung cây + bảng chi tiết); `subTabs` = hàng tab 📖 / 🏯 do Sách vẽ. */
export function RingBook({ app, c, v, rv, village, subTabs, onSwapped }: RingBookProps) {
  const ringRef = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<{ W: number; H: number }>({ W: 0, H: 0 });
  const first = rv.nodes.find((n) => n.state === 'can') ?? rv.nodes.find((n) => n.state === 'owned') ?? rv.nodes[0]!;
  const [sel, setSel] = useState<string | null>(null);
  const [toast, setToast] = useState<{ n: number; reason: Reason; node?: RingNode } | null>(null);
  const [confirm, setConfirm] = useState<'reset' | 'swap' | null>(null);
  const [hint, setHint] = useState(() => !!app.hintReturn);
  useLayoutEffect(() => {
    const el = ringRef.current;
    if (!el) return;
    const read = () => setBox({ W: el.clientWidth, H: el.clientHeight });
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  useEffect(() => {
    if (!toast) return;
    const h = setTimeout(() => setToast(null), 2000);
    return () => clearTimeout(h);
  }, [toast]);
  const layout = RING_LAYOUT[rv.classId]!;
  const z = sizesOf();
  const { W, H } = box;
  const b = H / 2 - z.not / 2 - 6;
  const a = Math.min(W / 2 - z.not / 2 - 6, b * 2);
  const c0: Pt = [W / 2, H / 2];
  const at = (p: readonly [number, number]): Pt => [c0[0] + p[0] * a, c0[1] + p[1] * b];
  const t4Pos = rv.t4 ? RING_T4[rv.t4.laneId] : undefined;
  const P = (id: string): Pt => at(t4Pos?.nodes?.[id] ?? layout.nodes[id] ?? [0, 0]);
  const J = (id: string): Pt => {
    const p = layout.joints[id] ?? [0, 0];
    return [c0[0] + p[0] * a, c0[1] + p[1] * b];
  };
  const t4Sel = sel === 't4' && !!rv.t4;
  const cur = rv.nodes.find((n) => n.id === sel) ?? first;
  const say = (reason: Reason, node?: RingNode) => setToast({ n: Date.now(), reason, ...(node ? { node } : {}) });
  const tryBuy = (n: RingNode) => {
    if (n.state === 'owned') return;
    if (n.state !== 'can') return say(REASON_OF[n.state] ?? 'prev', n);
    if (!village) return say('village', n);
    const r = talentBuyCheck(app.content, c.classId, n.id, c.level, c.flags);
    if (!r.ok) return say('prev', n);
    void app.cmd('talent.buy', { nodeId: n.id });
  };
  const tap = (n: RingNode) => (n.id === cur.id && sel !== null ? tryBuy(n) : setSel(n.id));
  const hasHint = village && !!hintSetOf(app.content, c.classId);
  return (
    <div class={`tp-book tr-book c-${rv.classId}`}>
      <div class="tp-head">
        {subTabs}
        <Points v={rv} />
        <span class="grow" />
        {hasHint && (
          <button type="button" class="hbtn" data-nav data-testid="lane-hint-open" aria-label="Gợi ý Lối" onClick={() => setHint(true)}>💡</button>
        )}
        {rv.otherLane && (
          <button type="button" class="hbtn" data-nav data-testid="talent-swap" aria-label={`Đổi Lối sang ${rv.otherLane.name}, miễn phí`} onClick={() => (village ? setConfirm('swap') : say('village'))}>
            ⇄
          </button>
        )}
        <button type="button" class="hbtn" data-nav data-testid="talent-reset" aria-disabled={rv.spent === 0} aria-label="Tẩy điểm, miễn phí" onClick={() => (village ? rv.spent > 0 && setConfirm('reset') : say('village'))}>
          ↺
        </button>
      </div>
      <div class="tr-body">
        <div class="tr-ring" ref={ringRef} data-testid="talent-ring" data-class={rv.classId}>
          {W > 0 && H > 0 && (
            <>
              <Wires v={rv} W={W} H={H} P={P} J={J} c0={c0} z={z} />
              {rv.nodes.map((n) => {
                const at = P(n.id);
                const e2 = secondIcon(n);
                return (
                  <button
                    type="button"
                    key={n.id}
                    class={`nd ${sizeClass(n)} ${VIS[n.state]} el-${n.el}${!t4Sel && n.id === cur.id ? ' sel' : ''}`}
                    style={{ left: at[0], top: at[1] }}
                    data-nav
                    data-testid={`talent-node-${n.id}`}
                    data-state={n.state}
                    data-kind={n.kind}
                    data-cost={n.cost}
                    data-type={n.type}
                    aria-pressed={!t4Sel && n.id === cur.id}
                    aria-label={`${n.name} · ${n.kind === 'minor' ? 'nhỏ' : 'lớn'} · ${STATE_VI[n.state]} · giá ${n.cost}`}
                    onClick={() => tap(n)}
                  >
                    <span class="face">
                      <NodeIcon n={n} />
                      {e2 && <span class="e2" aria-hidden="true">{e2}</span>}
                    </span>
                    {n.type === 'H' && <span class="ht" aria-hidden="true">✦</span>}
                    <span class="cost" aria-hidden="true">{Array.from({ length: n.cost }, (_, i) => <i key={i} />)}</span>
                    {n.state === 'owned' && <span class="bd ok" aria-hidden="true">✔</span>}
                    {n.state === 'excl' && <span class="bd no" aria-hidden="true">🚫</span>}
                    {n.state === 'level' && <span class="bd lv" aria-hidden="true">🔒{n.lvl}</span>}
                    {n.state === 'quest' && <span class="bd lv" aria-hidden="true">📜{n.lvl}</span>}
                  </button>
                );
              })}
              {rv.t4 && (
                <button
                  type="button"
                  class={`nd t4${(t4Pos?.at[1] ?? 0) < 0 ? ' up' : ''} ${T4_VIS[rv.t4.state]} el-${rv.nodes.find((n) => n.laneId === rv.t4!.laneId)?.el ?? 'kim'}${t4Sel ? ' sel' : ''}${rv.t4.state === 'soon' ? ' is-locked' : ''}`}
                  style={{ left: at(t4Pos?.at ?? [0, 0])[0], top: at(t4Pos?.at ?? [0, 0])[1] }}
                  data-nav
                  data-testid="talent-node-t4"
                  data-state={rv.t4.state}
                  data-lane={rv.t4.laneId}
                  aria-pressed={t4Sel}
                  aria-label={`${rv.t4.name} · tầng 4 · ${rv.t4.state === 'owned' ? 'đã mở' : rv.t4.state === 'level' ? `cần cấp ${rv.t4.lvl}` : rv.t4.state === 'quest' ? `cần ${rv.t4.trial}` : rv.t4.state === 'soon' ? 'chưa mở' : 'cần 2 nút Lối'}`}
                  {...(rv.t4.state === 'soon' ? lockAttrs(SOON_PART) : { onClick: () => setSel('t4') })}
                >
                  <span class="face lock-dim-face">
                    <Icon atlas="icons_skills" frame={`tal_${rv.t4.laneId}_t4`} size={z.t4} />
                  </span>
                  <span class={`bd ${rv.t4.state === 'owned' ? 'ok' : 'lv'}`} aria-hidden="true">{t4Badge(rv.t4)}</span>
                </button>
              )}
              <div class="core" style={{ left: c0[0], top: c0[1] }} aria-hidden="true">
                <Icon atlas="icons_portraits" frame={portraitFrame(rv.classId, c.gender, kidOf(c))} size={z.core} />
              </div>
            </>
          )}
        </div>
        {t4Sel ? <T4Detail t={rv.t4!} /> : <Detail v={rv} n={cur} village={village} onBuy={() => tryBuy(cur)} />}
      </div>
      {toast && (
        <div class="tp-toast" role="status" data-testid="talent-reject" data-reason={toast.reason} key={toast.n} onPointerDown={() => setToast(null)}>
          <span aria-hidden="true">{REASON[toast.reason].icon}</span>
          {REASON[toast.reason].text(toast.node)}
        </div>
      )}
      {hint && <LaneHint app={app} c={c} onClose={() => setHint(false)} onPicked={onSwapped} />}
      {confirm && (
        <ResetDialog
          v={v}
          to={confirm === 'swap' ? v.lanes.find((l) => l.laneId === rv.otherLane?.laneId) : undefined}
          onCancel={() => setConfirm(null)}
          onOk={() => {
            const swap = confirm === 'swap';
            setConfirm(null);
            if (swap && rv.otherLane) {
              void app.cmd('talent.pick', { laneId: rv.otherLane.laneId, levelId: 'village' });
              onSwapped();
            } else void app.cmd('talent.respec', { levelId: 'village' });
          }}
        />
      )}
    </div>
  );
}

export { elClass };
