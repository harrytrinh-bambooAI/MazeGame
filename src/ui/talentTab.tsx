// Tab "Trấn Phái ⭐" trong Balo → Sách (US-091-12, SPEC-091 v1.00 mục 5): hàng tab, ô điểm 8 kim cương, thẻ Lối, cây ngang T0–T4,
// dòng chi tiết, hộp tẩy điểm / đổi Lối (US-092-4, 092-5: 2 Lối mỗi nghề, chip chọn Lối xem, Đổi Lối chỉ ở Làng), thông báo từ chối. Luật ở domain/character/talents; lệnh talent.buy / talent.respec / talent.pick.
import type { ComponentChildren } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import type { App } from '@/app/App';
import { talentBuyCheck, talentT4Live } from '@/domain/character/talents';
import type { CharacterRecord } from '@/domain/records';
import { hintSetOf } from './laneHintModel';
import { LaneHint } from './laneHint';
import { talentModel, type LaneChip, type LoiView, type TierView } from './talentModel';
import './talentTab.css';

export const loiIcon = (key: string, k: string) => `icons/talent/${key}_${k}.svg`;
export const elClass = (el: string) => `el-${el}`;

export function Stars({ n }: { n: number }) {
  return (
    <span class="tp-stars" role="img" aria-label={`Thuần thục ${n} trên 5 sao`}>
      {[0, 1, 2, 3, 4].map((i) => (
        <i key={i} class={i < n ? 'on' : ''}>★</i>
      ))}
    </span>
  );
}

type RejectReason = 'prev' | 'points' | 'locked' | 'place';
const REJECT: Record<RejectReason, string> = { prev: '⬅ Mở tầng trước đã', points: '◆ Hết điểm', locked: '🔒', place: '🏘 Mở ở Làng' };

function Points({ v }: { v: LoiView }) {
  const done = v.free === 0;
  return (
    <div class="tp-pts" role="img" aria-label={`Điểm Trấn Phái: đã dùng ${v.spent} trên 8${done ? ', đã trọn Lối' : `, còn ${v.free} điểm mở được`}`} data-testid="talent-points">
      <span class="tp-pips">
        {Array.from({ length: v.spent }, (_, i) => <i key={`s${i}`} class="tp-pip spent" />)}
        {Array.from({ length: v.free }, (_, i) => <i key={`f${i}`} class="tp-pip free" />)}
        {v.later > 0 && <span class="sep" />}
        {Array.from({ length: v.later }, (_, i) => <i key={`l${i}`} class="tp-pip later" />)}
      </span>
      {done ? <span class="tp-done">✔</span> : <span class="tp-num" aria-hidden="true">◆{v.free}</span>}
    </div>
  );
}

function Badge({ t, noLv }: { t: TierView; noLv: boolean }) {
  if (t.state === 'owned') return <span class="bd ok">✔</span>;
  if (t.state === 'lock') return <span class="bd">🔒{noLv ? '' : t.lockLevel}</span>;
  if (t.state === 'quest') return <span class="bd q">📜</span>;
  if (t.state === 'prev') return <span class="bd">⬅</span>;
  return null;
}

const nodeLabel = (t: TierView, noLv: boolean) =>
  t.idx === 0 && t.state !== 'owned' ? `${t.name} · tầng 0 · Đổi Lối để dùng` : `${t.name} · tầng ${t.idx} · ${t.state === 'owned' ? 'đã mở' : t.state === 'lock' ? (noLv ? 'chưa mở' : `cần cấp ${t.lockLevel}`) : t.state === 'quest' ? `cần ${t.trial}` : t.state === 'prev' ? 'cần tầng trước' : 'mở được'}`;

function detailText(v: LoiView, t: TierView, t4Live: boolean): string {
  if (t.idx === 0 && t.state !== 'owned') return '⇄ Đổi Lối để dùng';
  if (t.state === 'owned') return t.idx === 0 ? '🗡 Gắn vào đòn thường' : t.bigSkill ? '✨ Chiêu lớn · 📖 gắn ô K L ␣' : '⚙ Cỗ máy mạnh thêm';
  if (t.state === 'can') return t.idx === 4 && t4Live && v.stars >= 4 ? '⭐4 → mở sớm ở cấp 35' : t.bigSkill ? '✨ Chiêu lớn' : '⚙ Cỗ máy mạnh thêm';
  if (t.state === 'lock') return t.idx === 4 ? (t4Live ? '⭐4 → mở sớm ở cấp 35' : '') : `📜 Rồi làm ${t.trial}`;
  if (t.state === 'quest') return '📒 Xem ở Nhật ký nhiệm vụ';
  return '⬅ Mở tầng trước đã';
}

/** Ở Làng (Căn cứ ngoài ván, hoặc Balo mở trong ván Làng) mới mua tầng / tẩy điểm (DQ-8). */
const inVillageNow = (app: App, inMaze: boolean) => !inMaze || app.store.get().inVillage;

/** Hộp xác nhận 1 bước: tẩy điểm (`to` rỗng) hoặc đổi Lối (`to` = Lối mới); cả hai miễn phí, giữ ⭐ và đồ (US-091-8, US-092-5). */
function ResetDialog({ v, to, onOk, onCancel }: { v: LoiView; to?: LaneChip; onOk: () => void; onCancel: () => void }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.stopPropagation();
      onCancel();
    };
    window.addEventListener('keydown', k, true);
    return () => window.removeEventListener('keydown', k, true);
  }, [onCancel]);
  const from = v.lanes.find((l) => l.chosen) ?? v.lanes[0]!;
  return (
    <div class={`tp-veil ${elClass(v.el)}`} onPointerDown={(e) => e.target === e.currentTarget && onCancel()}>
      <div class="tp-dlg" role="dialog" aria-label={to ? 'Đổi Lối Trấn Phái' : 'Tẩy điểm Trấn Phái'} data-testid={to ? 'talent-swap-confirm' : 'talent-reset-confirm'}>
        <div class="row">
          {to ? (
            <>
              <img src={loiIcon(from.key, 'loi')} alt="" />
              <span class="big" aria-hidden="true">⇄</span>
              <img src={loiIcon(to.key, 'loi')} alt="" />
            </>
          ) : (
            <>
              <span class="big" aria-hidden="true">↺</span>
              <img src={loiIcon(v.key, 'loi')} alt="" />
              <span class="tp-pips" aria-hidden="true">
                {Array.from({ length: Math.min(3, v.spent) }, (_, i) => <i key={i} class="tp-pip spent" />)}
                <span class="arrow">→</span>
                {Array.from({ length: Math.min(3, v.spent) }, (_, i) => <i key={i} class="tp-pip free" />)}
              </span>
            </>
          )}
        </div>
        <h3>{to ? 'Đổi Lối?' : 'Tẩy điểm?'}</h3>
        <div class="keep">
          <span>🪙 Miễn phí</span>
          <span>⭐ Giữ nguyên</span>
          <span>🎒 Giữ đồ</span>
        </div>
        <div class="btns">
          <button class="tp-btn buy" data-nav data-testid={to ? 'talent-swap-ok' : 'talent-reset-ok'} aria-label={to ? 'Đổi Lối' : 'Tẩy điểm'} onClick={onOk}>{to ? '⇄ Đổi' : '↺ Tẩy'}</button>
          <button class="tp-btn" data-nav data-testid={to ? 'talent-swap-cancel' : 'talent-reset-cancel'} aria-label="Thôi" onClick={onCancel}>✖ Thôi</button>
        </div>
      </div>
    </div>
  );
}

function TalentBody({ app, c, v, inMaze, onSwapped }: { app: App; c: CharacterRecord; v: LoiView; inMaze: boolean; onSwapped: () => void }) {
  const [picked, setPicked] = useState<number | null>(null);
  const [toast, setToast] = useState<{ n: number; text: string; icon: string } | null>(null);
  const [confirm, setConfirm] = useState<'reset' | 'swap' | null>(null);
  const [hint, setHint] = useState(false);
  const village = inVillageNow(app, inMaze);
  const t4Live = talentT4Live(app.content);
  const sel = picked ?? (v.tiers.find((t) => t.state !== 'owned')?.idx ?? 4);
  const t = v.tiers[sel]!;
  useEffect(() => {
    if (!toast) return;
    const h = setTimeout(() => setToast(null), 2000);
    return () => clearTimeout(h);
  }, [toast]);
  const say = (text: string, idx: number) => setToast({ n: Date.now(), text, icon: loiIcon(v.key, `t${idx}`) });
  const buy = () => {
    if (!village) return say(REJECT.place, t.idx);
    if (t.state === 'prev') return say(REJECT.prev, t.idx);
    if (t.noPoints) return say(REJECT.points, t.idx);
    const r = talentBuyCheck(app.content, c.classId, t.nodeId, c.level, c.flags);
    if (!r.ok) return say(REJECT.locked, t.idx);
    void app.cmd('talent.buy', { nodeId: t.nodeId });
  };
  const wire = Math.max(0, ...v.tiers.filter((x) => x.state === 'owned').map((x) => x.idx)) / 4;
  const swapOk = !v.chosen;
  const dim = t.state === 'prev' || !village;
  return (
    <>
      <div class="tp-loi" data-testid="talent-loi">
        <div class="tp-loi-ic">
          <img src={loiIcon(v.key, 'loi')} alt="" />
          <Stars n={v.stars} />
        </div>
        <div class="tp-loi-tx">
          <b>{v.name}</b>
          <small>{v.desc}</small>
        </div>
        {village && hintSetOf(app.content, c.classId) && (
          <button type="button" class="tp-btn lh-open" data-nav data-testid="lane-hint-open" aria-label="Gợi ý Lối" onClick={() => setHint(true)}>💡</button>
        )}
      </div>
      <div class="tp-tree" data-testid="talent-tree">
        <div class="tp-wire">
          <i style={{ width: `${wire * 100}%` }} />
        </div>
        {v.tiers.map((x) => (
          <div class="tp-cell" key={x.idx}>
            <button type="button" class={`tp-node ${x.state}${x.idx === sel ? ' sel' : ''}`} data-nav data-testid={`talent-node-t${x.idx}`} aria-label={nodeLabel(x, x.idx === 4 && !t4Live)} aria-pressed={x.idx === sel} onClick={() => setPicked(x.idx)}>
              <img src={loiIcon(v.key, `t${x.idx}`)} alt="" />
              <Badge t={x} noLv={x.idx === 4 && !t4Live} />
              {x.bigSkill && <span class="big">✨</span>}
            </button>
            <span class={`tp-cost${x.price ? '' : ' zero'}`} aria-hidden="true">
              {Array.from({ length: x.price || 1 }, (_, i) => <i key={i} />)}
            </span>
          </div>
        ))}
      </div>
      <div class="tp-detail" data-testid="talent-detail">
        <img src={loiIcon(v.key, `t${sel}`)} alt="" />
        <div class="tx">
          <b>{t.name}</b>
          <small>{detailText(v, t, t4Live)}</small>
        </div>
        {t.state === 'owned' && <span class="tp-state ok">✔</span>}
        {t.state === 'lock' && <span class="tp-state">{t.idx === 4 && !t4Live ? '🔒' : `🔒 Cấp ${t.lockLevel}`}</span>}
        {t.state === 'quest' && <span class="tp-state q">📜 {t.trial}</span>}
        {(t.state === 'can' || t.state === 'prev') && t.idx > 0 && (
          <button type="button" class={`tp-btn buy${dim ? ' dim' : ''}`} data-nav data-testid="talent-buy" aria-label={t.state === 'prev' ? `Mở ${t.name}: cần tầng trước` : `Mở ${t.name}, tốn ${t.price} điểm`} onClick={buy}>
            ◆{t.price} Mở
          </button>
        )}
        {village && (
          <button type="button" class="tp-btn reset" data-nav data-testid="talent-reset" aria-disabled={v.spent === 0} aria-label="Tẩy điểm, miễn phí" onClick={() => v.spent > 0 && setConfirm('reset')}>
            ↺
          </button>
        )}
        {village && v.lanes.length > 1 && (
          <button type="button" class="tp-btn swap" data-nav data-testid="talent-swap" aria-disabled={!swapOk} aria-label={swapOk ? `Đổi Lối sang ${v.name}, miễn phí` : 'Đổi Lối: xem Lối kia rồi bấm'} onClick={() => swapOk && setConfirm('swap')}>
            ⇄
          </button>
        )}
      </div>
      {toast && (
        <div class="tp-toast" role="status" data-testid="talent-reject" key={toast.n} onPointerDown={() => setToast(null)}>
          <span aria-hidden="true">✖</span>
          <img src={toast.icon} alt="" />
          {toast.text}
        </div>
      )}
      {hint && <LaneHint app={app} c={c} onClose={() => setHint(false)} onPicked={onSwapped} />}
      {confirm && (
        <ResetDialog
          v={v}
          to={confirm === 'swap' ? v.lanes.find((l) => l.laneId === v.laneId) : undefined}
          onCancel={() => setConfirm(null)}
          onOk={() => {
            const swap = confirm === 'swap';
            setConfirm(null);
            if (swap) {
              void app.cmd('talent.pick', { laneId: v.laneId, levelId: 'village' });
              onSwapped();
            } else void app.cmd('talent.respec', { levelId: 'village' });
            setPicked(null);
          }}
        />
      )}
    </>
  );
}

/** Hàng tab Sách [📖 Kho chiêu] [icon Lối ⭐] + nội dung. Cờ TALENT_LIVE tắt: gọi chỗ này không bao giờ xảy ra (Sách y như 0.9.0). */
export function BookWithTalent({ app, c, inMaze, children }: { app: App; c: CharacterRecord; inMaze: boolean; children: ComponentChildren }) {
  const [sub, setSub] = useState<'kit' | 'talent'>('kit');
  const [view, setView] = useState<string | null>(null); // Lối đang xem; rỗng = Lối đang chọn
  const v = talentModel(app.content, c, view);
  if (!v) return <>{children}</>; // dữ liệu Lối hỏng / nghề không có Lối → ẩn tab (DQ-7)
  const on = sub === 'talent';
  return (
    <div class={`tp-book ${elClass(v.el)}`}>
      <div class="tp-head">
        <div class="tp-sub" role="tablist" aria-label="Sách">
          <button type="button" role="tab" aria-selected={!on} aria-label="Kho chiêu" data-nav data-testid="book-sub-kit" onClick={() => setSub('kit')}>📖</button>
          <button type="button" role="tab" aria-selected={on} aria-label="Trấn Phái ⭐" data-nav data-testid="book-sub-talent" onClick={() => setSub('talent')}>
            <img src={loiIcon(v.key, 'loi')} alt="" />⭐
          </button>
        </div>
        {on && v.lanes.length > 1 && (
          <div class="tp-lanes" role="tablist" aria-label="Lối" data-testid="talent-lanes">
            {v.lanes.map((l) => (
              <button type="button" key={l.laneId} role="tab" class={`tp-lane ${elClass(l.el)}`} aria-selected={l.laneId === v.laneId} data-nav data-testid={`talent-lane-${l.laneId}`} data-chosen={l.chosen} aria-label={`Lối ${l.name}${l.chosen ? ', đang dùng' : ''}`} onClick={() => setView(l.laneId)}>
                <img src={loiIcon(l.key, 'loi')} alt="" />
                {l.chosen && <span class="bd ok">✔</span>}
              </button>
            ))}
          </div>
        )}
        {on && <Points v={v} />}
      </div>
      {on ? <TalentBody key={v.laneId} app={app} c={c} v={v} inMaze={inMaze} onSwapped={() => setView(null)} /> : children}
    </div>
  );
}
