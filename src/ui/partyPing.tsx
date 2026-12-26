// Ping chính xác khi chơi chung (IN-03): số ms của mình ("86 ms") ở một góc màn khi đang chơi. Đọc lại mỗi giây.
import { useEffect, useState } from 'preact/hooks';
import type { App } from '@/app/App';
import { useStore } from './hooks';
import './partyPing.css';

export function PartyPing({ app }: { app: App }) {
  const screen = useStore(app.store, (s) => s.screen);
  const party = app.party;
  const live = screen === 'playing' && !!party;
  const [ms, setMs] = useState<number | undefined>(undefined);
  useEffect(() => {
    if (!live || !party) return;
    const f = () => setMs(party.pingOf(party.info.mySeat));
    f();
    const t = setInterval(f, 1000);
    return () => clearInterval(t);
  }, [live, party]);
  if (!live) return null;
  return <div class="party-ping" data-testid="hud-ping" aria-label={ms === undefined ? 'Chưa đo độ trễ' : `Độ trễ ${ms} ms`}>{ms === undefined ? '… ms' : `${ms} ms`}</div>;
}
