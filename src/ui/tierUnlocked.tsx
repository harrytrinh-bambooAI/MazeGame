// Thông báo mở tầng (US-091-10, SPEC-091 mục 5): xong một Thử Luyện của Trấn Phái → "🔓 [icon tầng] <tên tầng> → 🎒📖" 3 s, tự ẩn. Cờ TALENT_LIVE tắt: không hiện.
import { useEffect, useRef, useState } from 'preact/hooks';
import type { App } from '@/app/App';
import { talentLive, talentTreeOf } from '@/domain/character/talents';
import { useStore } from './hooks';
import { elOf } from './talentModel';
import './talentQuest.css';

export function TierUnlocked({ app }: { app: App }) {
  const rev = useStore(app.store, (s) => s.rev);
  const charId = useStore(app.store, (s) => s.charId);
  const seen = useRef<Set<string> | null>(null);
  const [shown, setShown] = useState<{ n: number; laneId: string; tier: number; name: string; el: string } | null>(null);
  useEffect(() => {
    const c = charId ? app.service.view(charId)?.character : undefined;
    const content = app.content;
    if (!c || !talentLive(content)) return;
    const done = new Set(Object.keys(c.flags).filter((f) => f.startsWith('story:TL-')));
    const prev = seen.current;
    seen.current = done;
    if (!prev) return; // lần đầu thấy nhân vật: chưa phải "vừa xong"
    const tree = talentTreeOf(content, c.classId);
    for (const f of done) {
      if (prev.has(f)) continue;
      const node = tree?.branches.flatMap((b) => b.nodes.map((n) => ({ n, laneId: b.laneId }))).find((x) => `story:${x.n.gate.story}` === f);
      const lane = node && content.engines.lanes.find((l) => l.id === node.laneId);
      if (node && lane) setShown({ n: Date.now(), laneId: lane.id, tier: node.n.tier, name: lane.tiers[node.n.tier]!.name, el: elOf(lane.element) });
    }
  }, [rev, charId, app]);
  useEffect(() => {
    if (!shown) return;
    const h = setTimeout(() => setShown(null), 3000);
    return () => clearTimeout(h);
  }, [shown]);
  if (!shown) return null;
  return (
    <div class={`tp-unlock el-${shown.el}`} role="status" data-testid="tier-unlocked" key={shown.n}>
      <span style={{ fontSize: '26px' }} aria-hidden="true">🔓</span>
      <img src={`icons/talent/${shown.laneId}_t${shown.tier}.svg`} alt="" />
      <span>{shown.name}</span>
      <span style={{ fontSize: '22px' }} aria-hidden="true">→ 🎒📖</span>
    </div>
  );
}
