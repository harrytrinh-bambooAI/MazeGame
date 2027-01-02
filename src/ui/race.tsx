// Đợt 2 · giao diện màn ngắn: chọn đường (🏁 Đường đua · ⚡ Hành lang bẫy · ⏱ Nhanh 3 phút), đồng hồ trong màn, bảng kết quả,
// tem ⏱ trên màn thắng "Nhanh". Icon trước, chữ ngắn; kỷ lục chỉ trên máy này, so với anh em cùng máy (không bảng xếp hạng chung).
import { SOON_MODE } from '@/domain/lockLines';
import { SoonTile } from './lockNote';
import { useState } from 'preact/hooks';
import type { App } from '@/app/App';
import { queueCartLane, raceLive, raceRecords, type RaceLive, type RaceOutcome, type RaceRecord } from '@/app/raceStore';
import { newRequestId } from '@/core/ids';
import { CART_REGIONS, fmtRaceMs, QUICK_GOAL_MS, quickLevelId, raceLevelId, RACE_TRACKS, type RaceKind } from '@/domain/race';
import { CLASS_ICON } from '@/domain/character/packReveal';
import { useKeyboardNav, useStore } from './hooks';
import { Icon } from './icons';
import './race.css';
import { CloseX } from './closeX';
import './uiShared.css';

const GLYPH: Record<string, string> = { guardian: '🛡', ranger: '🏹', mage: '🔮', assassin: '🌙', alchemist: '🧪', beastmaster: '🐾' };
/** Dấu nghề của đối thủ: nghề có hình riêng thì hiện hình, còn lại giữ emoji. */
const classMark = (cls: string) => (CLASS_ICON[cls] ? <Icon atlas="icons_skills" frame={CLASS_ICON[cls]} size={18} /> : (GLYPH[cls] ?? '👻'));
/** Icon + tên ngắn (aria) theo loại đường. */
const KIND: Record<RaceKind, { icon: string; name: string }> = {
  race: { icon: '🏁', name: 'Đường đua' },
  trap: { icon: '⚡', name: 'Hành lang bẫy' },
  cart: { icon: '🛤️', name: 'Xe mỏ tốc hành' },
};

function Stars({ n, big }: { n: number; big?: boolean }) {
  return (
    <span class={`race-stars${big ? ' big' : ''}`} aria-label={`${n} sao`}>
      {[1, 2, 3].map((i) => (
        <span key={i} class={i <= n ? 'on' : 'off'}>
          ★
        </span>
      ))}
    </span>
  );
}

/** Anh em cùng máy có kỷ lục trên đường này (E1): icon nghề + tên ngắn + thời gian. */
function rivalsOf(app: App, recs: Record<string, RaceRecord>, me: string) {
  const chars = app.store.get().characters;
  return Object.entries(recs)
    .filter(([id]) => id !== me)
    .map(([id, r]) => ({ id, r, c: chars.find((c) => c.id === id) }))
    .filter((x) => x.c)
    .sort((a, b) => a.r.ms - b.r.ms)
    .slice(0, 3);
}

function startRun(app: App, charId: string, levelId: string) {
  raceLive.set({ result: null });
  void app.play(charId, levelId);
}

/** Chọn đường của vùng: ⏱ Nhanh (mê cung nhỏ mới mỗi lần) + 3 đường đua + 3 hành lang bẫy (+ 3 🛤️ xe mỏ ở vùng có mỏ); đường cố định → có bóng ma. */
export function RaceHub({ app, regionId, onClose }: { app: App; regionId: string; onClose: () => void }) {
  const ref = useKeyboardNav(onClose);
  const c = app.character;
  const region = app.content.regionById.get(regionId);
  if (!c || !region) return null;
  const quick = raceRecords(`quick:${regionId}`)[c.id];
  const cart = CART_REGIONS.includes(regionId);
  const tile = (n: number, kind: RaceKind) => {
    const id = raceLevelId(regionId, n, kind);
    const recs = raceRecords(id);
    const mine = recs[c.id];
    const rivals = rivalsOf(app, recs, c.id);
    return (
      <button key={id} class={`race-tile${kind === 'race' ? '' : ` ${kind}`}`} data-nav data-testid={`race-${kind === 'race' ? 'track' : kind}-${n}`} aria-label={`${KIND[kind].name} ${n}`} onClick={() => startRun(app, c.id, id)}>
        <span class="race-tile-icon">
          {KIND[kind].icon}
          <b>{n}</b>
        </span>
        <Stars n={mine?.medal ?? 0} />
        <small>{mine ? fmtRaceMs(mine.ms) : '—'}</small>
        {rivals.length > 0 && <span class="race-rivals">{rivals.map((x) => classMark(x.c!.classId))}</span>}
      </button>
    );
  };
  return (
    <div class="overlay center" ref={ref}>
      <div class="panel race-hub" data-testid="race-hub">
        <CloseX onClose={onClose} label="Quay lại" testid="race-hub-close" />
        <div class="race-bar">
          <h2>🏁 {region.name}</h2>
          <span class="grow" />
          {/* US-103-PHAN-KHOA L7: 1.1.0. */}
          <SoonTile testid="race-record" icon={<img src="ui/modes/record_card.webp" alt="" draggable={false} />} name="Đua Kỷ Lục" line={SOON_MODE} />
          <button class="btn ghost race-icon-btn" data-nav aria-label="Quay lại" data-testid="race-back" onClick={onClose}>
            ◀
          </button>
        </div>
        <div class="race-body">
          <button class="race-quick" data-nav data-autofocus data-testid="race-quick" aria-label="Hợp đồng Nhanh, 3 phút" onClick={() => startRun(app, c.id, quickLevelId(regionId, newRequestId().slice(0, 8)))}>
            <span class="race-quick-icon">⏱</span>
            <b>3:00</b>
            <small>Nhanh</small>
            <span class="race-quick-best">{quick ? `${quick.medal ? '✅' : '⏱'} ${fmtRaceMs(quick.ms, false)}` : '—'}</span>
          </button>
          <div class={`race-grid${cart ? ' rows3' : ''}`}>
            {Array.from({ length: RACE_TRACKS }, (_, i) => tile(i + 1, 'race'))}
            {Array.from({ length: RACE_TRACKS }, (_, i) => tile(i + 1, 'trap'))}
            {cart && Array.from({ length: RACE_TRACKS }, (_, i) => tile(i + 1, 'cart'))}
          </div>
        </div>
      </div>
    </div>
  );
}

/** Lớp gắn ở Root: đồng hồ trong màn, bảng kết quả đường đua, tem ⏱ trên màn thắng "Nhanh". */
export function RaceLayer({ app }: { app: App }) {
  const screen = useStore(app.store, (s) => s.screen);
  const levelId = useStore(app.store, (s) => s.levelId);
  const live = useStore(raceLive, (s) => s);
  if (screen === 'playing' && live.result && live.result.kind !== 'quick' && live.result.levelId === levelId) return <RaceResult app={app} r={live.result} />;
  if (screen === 'playing' && live.levelId && live.levelId === levelId && !live.result)
    return live.kind === 'cart' ? (
      <>
        <RaceClock live={live} />
        <CartLanes />
      </>
    ) : (
      <RaceClock live={live} />
    );
  if (screen === 'victory' && live.result?.kind === 'quick' && live.result.levelId === levelId) return <QuickStamp app={app} r={live.result} />;
  return null;
}

// Đọc qua prop (RaceLayer đã đăng ký store): tự `useStore` ở con sẽ lỡ lần cập nhật xảy ra trước khi effect đăng ký chạy.
function RaceClock({ live }: { live: RaceLive }) {
  const quick = live.kind === 'quick';
  const frac = quick ? Math.min(1, live.ms / QUICK_GOAL_MS) : 0;
  return (
    <div class={`race-clock${quick && live.ms > QUICK_GOAL_MS ? ' over' : ''}`} data-testid="race-clock" aria-live="off">
      <span class="race-clock-icon">{quick ? '⏱' : KIND[live.kind === 'quick' || !live.kind ? 'race' : live.kind].icon}</span>
      <b data-testid="race-clock-time">{fmtRaceMs(live.ms, !quick)}</b>
      {quick ? (
        <span class="race-clock-bar" aria-label="3 phút">
          <span style={{ width: `${Math.round(frac * 100)}%` }} />
        </span>
      ) : live.goalMs > 0 ? (
        <small>👻 {fmtRaceMs(live.goalMs)}</small>
      ) : null}
      {live.kind === 'cart' && (
        <small class="race-gems" data-testid="race-gems">
          💎 {live.gems ?? 0}
        </small>
      )}
    </div>
  );
}

/** 🛤️ Xe mỏ: 2 nút to đổi làn ▲/▼ (bên phải, chỗ nút đánh); joystick / phím mũi tên cũng đổi làn được. */
function CartLanes() {
  return (
    <div class="cart-lanes" data-testid="cart-lanes">
      <button class="btn cart-lane" data-testid="cart-up" aria-label="Lên làn trên" onClick={() => queueCartLane(-1)}>
        ▲
      </button>
      <button class="btn cart-lane" data-testid="cart-down" aria-label="Xuống làn dưới" onClick={() => queueCartLane(1)}>
        ▼
      </button>
    </div>
  );
}

// Kết quả nhận qua prop từ RaceLayer (không tự đọc store: lúc `result` về null, con không được vẽ lại với dữ liệu rỗng).
function RaceResult({ app, r }: { app: App; r: RaceOutcome }) {
  const [hub, setHub] = useState(false);
  const leave = () => {
    raceLive.set({ result: null });
    if (app.character) void app.enterVillage(app.character.id);
  };
  const ref = useKeyboardNav(hub ? undefined : leave);
  const rm = useStore(app.store, (s) => s.settings.reduceMotion);
  const c = app.character;
  const region = /^race:([a-z_]+):/.exec(r.levelId)?.[1] ?? 'forest';
  if (!c) return null;
  if (hub) return <RaceHub app={app} regionId={region} onClose={() => setHub(false)} />;
  const rivals = rivalsOf(app, raceRecords(r.levelId), c.id);
  return (
    <div class="overlay center dim race-result-wrap" ref={ref}>
      <div class={`panel race-result${rm ? ' still' : ''}`} data-testid="race-result">
        <CloseX onClose={leave} label="Về làng" />
        <div class="race-res-main">
          <Stars n={r.medal} big />
          <div class="race-res-time" data-testid="race-result-time">
            {KIND[r.kind === 'quick' ? 'race' : r.kind].icon} {fmtRaceMs(r.ms)}
          </div>
          {r.kind === 'cart' && <div class="race-res-gems" data-testid="race-result-gems">💎 {r.gems ?? 0}</div>}
          {r.newBest && r.prevBest !== undefined && <div class="race-res-best" data-testid="race-newbest">👑 {fmtRaceMs(r.prevBest - r.ms)} ⬆</div>}
          {!r.newBest && r.prevBest !== undefined && <div class="race-res-prev">👻 {fmtRaceMs(r.prevBest)}</div>}
        </div>
        {rivals.length > 0 && (
          <div class="race-res-rivals" data-testid="race-rivals">
            {rivals.map((x) => (
              <div key={x.id} class={`race-rival${x.r.ms > r.ms ? ' beaten' : ''}`}>
                <span>{classMark(x.c!.classId)}</span>
                <small>{x.c!.name.slice(0, 8)}</small>
                <b>{fmtRaceMs(x.r.ms)}</b>
                {x.r.ms > r.ms && <span>✓</span>}
              </div>
            ))}
          </div>
        )}
        <div class="race-res-btns">
          <button class="btn primary race-big" data-nav data-autofocus data-testid="race-again" aria-label="Chạy lại" onClick={() => startRun(app, c.id, r.levelId)}>
            🔁
          </button>
          <button class="btn race-big" data-nav data-testid="race-tracks" aria-label="Chọn đường khác" onClick={() => setHub(true)}>
            🏁
          </button>
          <button class="btn ghost race-big" data-nav data-testid="race-village" aria-label="Về làng" onClick={() => (raceLive.set({ result: null }), void app.enterVillage(c.id))}>
            🏡
          </button>
        </div>
      </div>
    </div>
  );
}

/** Tem ⏱ trên màn thắng "Nhanh": về trong 3 phút = ✅ (thuần trang trí); nút ⏱▶ chơi một mê cung Nhanh mới cùng vùng. */
function QuickStamp({ app, r }: { app: App; r: RaceOutcome }) {
  const c = app.character;
  const region = /^quick:([a-z_]+):/.exec(r.levelId)?.[1] ?? 'forest';
  return (
    <div class={`race-stamp${r.inGoal ? ' ok' : ''}`} data-testid="quick-stamp">
      <span>{r.inGoal ? '✅' : '⏱'}</span>
      <b>{fmtRaceMs(r.ms, false)}</b>
      {r.newBest && r.prevBest !== undefined && <span>👑</span>}
      {c && (
        <button class="btn race-icon-btn" data-testid="quick-again" aria-label="Nhanh lần nữa" onClick={() => startRun(app, c.id, quickLevelId(region, newRequestId().slice(0, 8)))}>
          ⏱▶
        </button>
      )}
    </div>
  );
}
