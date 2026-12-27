// Thưởng boss chọn 1 trong 3: ba thẻ lớn bằng hình (không chữ chỉ số), bấm thẻ rồi ✅. Món không chọn tô xám nhưng vẫn thấy.
import { useEffect, useState } from 'preact/hooks';
import type { App } from '@/app/App';
import type { BossPickOption } from '@/domain/loot/bossPick';
import { useAutoRead } from './readAloud';
import { useKeyboardNav, useStore } from './hooks';
import { Icon, stackIconFrame } from './icons';
import './wave1b.css';
import { CloseX } from './closeX';
import './uiShared.css';
import { PityDots } from './pityDots';

const NAME = { pages: 'Trang sách kỹ năng', shards: 'Mảnh nguyên liệu', potions: 'Bình máu và bình mana' } as const;

function Art({ app, o }: { app: App; o: BossPickOption }) {
  const keys = Object.entries(o.stacks);
  return (
    <span class="bp-art">
      {keys.map(([k, qty]) => (
        <span class="bp-item" key={k}>
          <Icon atlas="icons_items" frame={stackIconFrame(app.content, k)} size={keys.length > 1 ? 44 : 64} />
          <b class="bp-qty">×{qty}</b>
        </span>
      ))}
    </span>
  );
}

export function BossPick({ app }: { app: App }) {
  const st = useStore(app.store, (s) => s.bossPick);
  if (!st) return null;
  return <BossPickBody app={app} />;
}

function BossPickBody({ app }: { app: App }) {
  const st = useStore(app.store, (s) => s.bossPick)!;
  const rm = useStore(app.store, (s) => s.settings.reduceMotion);
  const [sel, setSel] = useState<string | null>(null);
  const ref = useKeyboardNav(st.chosen ? undefined : () => app.closeBossPick());
  const hint = !sel && !st.chosen; // gợi ý tắt ngay khi bé chạm thẻ đầu (AC-FIRE-05-3)
  useAutoRead(app, 'Chọn một món quà nhé!');
  useEffect(() => {
    if (!st.chosen) return;
    const t = setTimeout(() => app.closeBossPick(), 2200);
    return () => clearTimeout(t);
  }, [st.chosen]);
  return (
    <div class="overlay center tutorial-veil" ref={ref}>
      <div class={`panel bp-panel${rm ? ' rm' : ''}`} role="dialog" aria-label="Chọn một món quà" data-testid="boss-pick">
        {!st.chosen && <CloseX onClose={() => app.closeBossPick()} label="Để sau" />}
        <h2 class="bp-title"><span aria-hidden="true">🎁</span> 1 / 3
          {hint && <span class="bp-hint" data-testid="bp-hint" aria-hidden="true"> 👇</span>}
        </h2>
        {st.pity && <div class="bp-pity"><PityDots count={st.pity.count} need={st.pity.need} pulse={st.pity.guaranteed} reduceMotion={rm} /></div>}
        <div class="bp-row">
          {st.options.map((o, i) => {
            const rar = app.content.rarityById.get(o.rarity)!;
            const chosen = st.chosen === o.id;
            const grey = !!st.chosen && !chosen;
            return (
              <button
                key={o.id}
                class={`bp-card${hint ? ' nudge' : ''}${sel === o.id ? ' sel' : ''}${chosen ? ' chosen' : ''}${grey ? ' grey' : ''}`}
                style={{ '--rar': rar.color } as never}
                data-nav
                data-autofocus={i === 0 ? true : undefined}
                data-testid={`boss-pick-${o.id}`}
                aria-pressed={sel === o.id}
                aria-label={`${NAME[o.id]} (${rar.name})`}
                disabled={!!st.chosen}
                onClick={() => setSel(o.id)}
              >
                <span class="bp-gem"><Icon atlas="icons_core" frame={`rarity_${o.rarity}`} size={22} /></span>
                <Art app={app} o={o} />
                {(sel === o.id || chosen) && <span class="bp-tick" aria-hidden="true">✅</span>}
              </button>
            );
          })}
        </div>
        <button class="btn primary bp-ok" data-nav data-testid="boss-pick-ok" aria-label="Chọn" disabled={!sel || !!st.chosen} onClick={() => sel && void app.confirmBossPick(sel)}>
          ✅
        </button>
      </div>
    </div>
  );
}
