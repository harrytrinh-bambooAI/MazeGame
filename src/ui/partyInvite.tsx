// K-223 (MIDJOIN): đội trưởng đang chơi thấy bạn ⏳ (vào phòng sau khi đội đã bắt đầu) → nút ➕ ở mỗi bạn; bấm = đưa bạn vào đúng ván đang chạy.
// Chỉ hiện khi bạn đó có cờ `mid` (máy v4 cũ bỏ qua tin `seat`) và đội còn chỗ. Không chữ, nút ≥ 44 px. Thẻ thông tin bạn (SOC-5) ngoài phạm vi.
import { useEffect, useState } from 'preact/hooks';
import type { App } from '@/app/App';
import { useStore } from './hooks';
import { Icon } from './icons';
import './partyInvite.css';

const MAX_TEAM = 3;

export function PartyInvite({ app }: { app: App }) {
  const screen = useStore(app.store, (s) => s.screen);
  const party = app.party;
  const [, force] = useState(0);
  useEffect(() => {
    if (!party) return;
    return party.session.subscribe(() => force((n) => n + 1));
  }, [party]);
  const host = party?.host;
  if (screen !== 'playing' || !party || !host) return null;
  const r = party.session.room;
  if (r.phase !== 'started' || party.info.party.length >= MAX_TEAM) return null;
  const waiting = r.members.filter((m) => !m.away && m.hero && m.sum && m.f?.includes('mid') && !party.info.party.includes(m.seat));
  if (!waiting.length) return null;
  const invite = async (seat: number) => {
    const m = party.session.room.members.find((x) => x.seat === seat);
    if (!m?.sum) return;
    const { baseOf, seatFromSummary } = await import('@/party/summary');
    if (!host.addMember(seat, seatFromSummary(m.sum), baseOf(m.sum), m.sum)) app.toast('😕', 'warn');
  };
  return (
    <div class="party-invite" data-testid="party-invite" role="group" aria-label="Bạn đang chờ vào đội">
      {waiting.map((m) => (
        <button key={m.seat} class="pinv-btn" data-nav data-testid={`party-invite-${m.seat}`} aria-label={`Mời ${m.hero!.n ?? 'bạn'} vào ván`} title="Mời vào ván" onClick={() => void invite(m.seat)}>
          <Icon atlas="icons_portraits" frame={`${m.hero!.cls}_${m.hero!.g === 'f' ? 'female' : 'male'}`} size={32} />
          <i aria-hidden="true">➕</i>
        </button>
      ))}
    </div>
  );
}
