// Sảnh chơi cùng (LAN): xem phòng đang mở, tạo phòng, nhập mã bằng bàn phím số, danh sách thành viên + sẵn sàng.
// Icon trước, chữ ngắn; không có ô gõ chữ; không cuộn trên điện thoại ngang. Logic ở src/net (LanSession).
import { InviteCard, ReturnButton } from './partyInvite';
import { useCallback, useEffect, useMemo, useRef, useState } from 'preact/hooks';
import type { ComponentChildren } from 'preact';
import type { App } from '@/app/App';
import { awayKids } from '@/app/accountServer';
import type { Content } from '@/content';
import type { ClassId } from '@/content/schemas';
import type { CharacterRecord } from '@/domain/records';
import { HERO_GATE } from '@/domain/commands/heroCommands';
import { defaultLanUrl, LAN_ENABLED, LanSession, LAST_KIND_KEY, netChoices, probeLanPing, type Endpoint, type RelayKind, type SavedSeat } from '@/net/session';
import { ensurePair } from '@/assets/pairs';
import { lookOf, profileAtlas, kidOf, portraitFrame, type Kid } from '@/domain/character/look';
import { CODE_LEN, CODE_LEN_INTERNET, VILLAGE_REGION, type HeroProfile, type RoomCard, type SeatSummary, type StartInfo } from '@/net/protocol';
import { createPartyContext } from '@/party/context';
import { pingLevel, PING_BARS } from '@/party/pingLevel';
import { baseOf, buildSummary, classesForParty, classHostLock, classRoomLock, cls2ForParty, cls3ForParty, cls4ForParty, coopForParty } from '@/party/summary';
import { openRegionLine, SOON_PART } from '@/domain/lockLines';
import { appModes, modeOfPick, peerCodes, modeFlags, shutNeeds, soonModes } from '@/party/modes';
import { coopAt, coopFace, coopRegions } from '@/party/coopQuest';
import { hostGroup, lackingSeats, pickNeed, regionOf, type Member, type RoomError, lobbyNo, roomSeatLook } from '@/net/room';
import { partyStoryQuest, stageOf, storyIndex } from '@/domain/story/partyStory';
import { useKeyboardNav, useStore } from './hooks';
import { speech } from '@/app/speech';
import { NetChooser, ModeChip, SwitchButton, KIND_ICON } from './lobbyNet';
import { useAutoRead, useSpeech } from './readAloud';
import { TeamCardView } from './teamCard';
import { SeatNo, seatStyle } from './seatNo';
import { CloseX } from './closeX';
import './uiShared.css';
import { ModeBoard } from './modeHow';
import { capModes, FollowBar, PickButton, PlaceButton, RoomPanel, type Panel } from './lobbyModes';
import { RoleHint, RoleIcon } from './lobbyRoles';
import { teamCard } from '@/party/teamCard';
import { Icon } from './icons';
import { PartyGuide, partyGuideSeen } from './partyGuide';
import { useTrade } from './trade';
import { ConfirmBtn, kickMember } from './partyControls';
import './lobby.css';
import './lobbyNet.css';

const HIDE_KEY = 'mca.lan.hidename';
const readHide = () => {
  try {
    return localStorage.getItem(HIDE_KEY) === '1';
  } catch {
    return false;
  }
};

const ERR_TEXT: Record<RoomError, ComponentChildren> = {
  full: '🚫👥',
  nocode: '🔎 Không thấy phòng',
  started: '🚫 Đã bắt đầu',
  busy: '⏳ Máy chủ bận',
  bad: '⚠️ Lỗi',
  rate: '⚠️ Chậm lại nhé',
  tries: '⚠️ Thử lại sau',
  connect: <><Icon atlas="icons_ui" frame="net" size={20} /> Không nối được</>,
  grace: <><Icon atlas="icons_ui" frame="net" size={20} /> Mất kết nối</>,
  ver: <><Icon atlas="icons_ui" frame="update" size={24} /> Cần cập nhật</>,
  wait: '⏳',
  pin: '🔒✖',
};

const codeLen = (kind: RelayKind) => (kind === 'internet' ? CODE_LEN_INTERNET : CODE_LEN);

function profileOf(c: CharacterRecord, hide: boolean): HeroProfile {
  return { cls: c.classId, g: c.gender === 'female' ? 'f' : 'm', ...(hide ? {} : { n: c.name.slice(0, 12) }), lv: Math.max(1, Math.min(999, c.level)), ...lookOf(c) };
}

function Portrait({ cls, g, lk, size = 40 }: { cls: string; g: 'm' | 'f'; lk?: Kid | undefined; size?: number }) {
  return <Icon atlas="icons_portraits" frame={portraitFrame(cls, g, lk)} size={size} />;
}

function Digits({ code, big, len = CODE_LEN }: { code: string; big?: boolean; len?: number }) {
  return (
    <span class={`lb-digits${big ? ' big' : ''}${len > CODE_LEN ? ' six' : ''}`} data-testid={big ? 'lobby-code' : undefined} aria-label={`Mã ${code.split('').join(' ')}`}>
      {code.padEnd(len, '·').split('').map((d, i) => (
        <i key={i}>{d}</i>
      ))}
    </span>
  );
}

function Slots({ n, max }: { n: number; max: number }) {
  return (
    <span class="lb-slots" aria-label={`${n} trên ${max} bạn`}>
      {Array.from({ length: max }, (_, i) => (i < n ? '👤' : '⬜')).join('')}
    </span>
  );
}

function ConnBadge({ s }: { s: LanSession }) {
  const st = s.connState;
  if (st === 'open')
    return (
      <span class="lb-conn ok" data-testid="conn-status" title="Kết nối ổn">
        📶 <span data-testid="conn-ping">{s.synced ? `${Math.round(s.rtt)} ms ✓` : '…'}</span>
      </span>
    );
  if (st === 'connecting' || st === 'reconnecting')
    return (
      <span class="lb-conn warn" data-testid="conn-status" title="Đang nối lại">
        <Icon atlas="icons_ui" frame="net" size={20} /> ⏳
      </span>
    );
  return (
    <span class="lb-conn bad" data-testid="conn-status" title="Chưa kết nối">
      <Icon atlas="icons_ui" frame="net" size={20} /><Icon atlas="icons_ui" frame="close" size={16} />
    </span>
  );
}

const PAGE = 6;
const OFFLINE_SPEECH = 'Chưa nối được máy chủ. Nhờ bố mẹ bật máy chủ trong nhà nhé!';
const OFFLINE_NET_SPEECH = 'Chưa nối được Internet. Bấm thử lại, hoặc đổi cách chơi nhé!';

function RoomCardBtn({ r, app, onJoin }: { r: RoomCard; app: App; onJoin: (r: RoomCard) => void }) {
  const playing = !!r.p && !!r.r;
  const reg = r.r ? app.content.regions.find((x) => x.id === r.r) : undefined;
  const img = playing && reg ? `url(${import.meta.env.BASE_URL}ui/regions/${reg.id}.webp)` : undefined;
  return (
    <button
      data-nav
      class={`lb-card${r.full ? ' full' : ''}${playing ? ' playing' : ''}${r.lk ? ' locked' : ''}`}
      data-testid={`room-card-${r.code}`}
      data-lk={r.lk ? '1' : '0'}
      data-playing={playing ? '1' : '0'}
      data-region={playing && reg ? reg.id : ''}
      style={img ? { backgroundImage: `linear-gradient(180deg, #0a0c20cc 46%, #0a0c20f2), ${img}` } : undefined}
      disabled={r.full}
      onClick={() => onJoin(r)}
      aria-label={`${r.lk ? 'Phòng khoá ' : 'Phòng '}${r.code}${playing ? `, đang chơi ở ${reg?.name ?? r.r}` : ''}`}
    >
      <Digits code={r.code} len={r.code.length} />
      {r.lk && (
        <span class="lb-card-lock" data-testid={`room-lock-${r.code}`} role="img" aria-label="Khoá">
          🔒
        </span>
      )}
      <span class="lb-card-host">
        {r.host ? <Portrait cls={r.host.cls} g={r.host.g} lk={r.host.lk} size={28} /> : <span>👤</span>}
        <b>{r.host?.n ?? '🙈'}</b>
      </span>
      <Slots n={r.n} max={r.max} />
      {r.full && <span class="lb-card-x">🚫</span>}
      {playing && (
        <span class="lb-card-play" data-testid={`room-playing-${r.code}`} role="img" aria-label="Đang chơi">
          🎮
        </span>
      )}
      {playing && reg && <span class="lb-card-map" data-testid={`room-map-${r.code}`} data-region={reg.id} role="img" aria-label={reg.name} style={{ borderColor: reg.gateColor, backgroundImage: `url(${import.meta.env.BASE_URL}ui/regions/${reg.id}.webp)` }} />}
    </button>
  );
}

function RoomGrid({ rooms, onJoin, app, empty }: { rooms: RoomCard[]; onJoin: (r: RoomCard) => void; app: App; empty?: ComponentChildren }) {
  const [page, setPage] = useState(0);
  const pages = Math.max(1, Math.ceil(rooms.length / PAGE));
  const p = Math.min(page, pages - 1);
  const shown = rooms.slice(p * PAGE, p * PAGE + PAGE);
  return (
    <div class="lb-rooms">
 {rooms.length === 0 ? (
        empty ?? <div class="lb-empty home" data-testid="rooms-empty" role="img" aria-label="Chưa có phòng. Bấm Tạo phòng">
          <span class="pt">💻 ➜ 📱📱</span>
          <span class="arrow blink">⬅</span>
        </div>
      ) : (
        <div class="lb-grid">
          {shown.map((r) => (
            <RoomCardBtn key={r.code} r={r} app={app} onJoin={onJoin} />
          ))}
        </div>
      )}
      {pages > 1 && (
        <div class="lb-pager">
          <button data-nav class="lb-btn small" data-testid="rooms-prev" disabled={p === 0} onClick={() => setPage(p - 1)} aria-label="Trước">
            ◀
          </button>
          <span>
            {p + 1}/{pages}
          </span>
          <button data-nav class="lb-btn small" data-testid="rooms-next" disabled={p >= pages - 1} onClick={() => setPage(p + 1)} aria-label="Sau">
            ▶
          </button>
        </div>
      )}
    </div>
  );
}

function KeypadGrid({ code, setCode, len, secs, onOk, okTestid = 'key-ok' }: { code: string; setCode: (f: (c: string) => string) => void; len: number; secs: number; onOk: () => void; okTestid?: string }) {
  const locked = secs > 0;
  const press = (d: string) => setCode((c) => (c.length < len ? c + d : c));
  return (
    <div class="lb-keypad">
      {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
        <button data-nav data-autofocus={d === '1' ? '' : undefined} key={d} class="lb-key" data-testid={`key-${d}`} onClick={() => press(d)}>
          {d}
        </button>
      ))}
      <button data-nav class="lb-key" data-testid="key-back" onClick={() => setCode((c) => c.slice(0, -1))} aria-label="Xóa">
        ⌫
      </button>
      <button data-nav class="lb-key" data-testid="key-0" onClick={() => press('0')}>
        0
      </button>
      <button data-nav class="lb-key ok" data-testid={okTestid} disabled={code.length < len || locked} onClick={onOk} aria-label="Vào">
        <Icon atlas="icons_ui" frame="ok" size={24} />
      </button>
      {locked && (
        <div class="lb-lock" data-testid="lobby-wait" role="status" aria-label={`Chờ ${secs} giây`}>
          <span>
            <i>⏳</i>
            <b data-testid="lobby-wait-secs">{secs}</b>
          </span>
        </div>
      )}
    </div>
  );
}

/** `head` = chỗ thêm phía trên ô số (vd. 🔒 + mã phòng khi nhập mật khẩu); `pin` = ô số che bằng chấm (mật khẩu 4 số). */
function Keypad({ code, setCode, onJoin, onCancel, len, secs, head, pin }: { code: string; setCode: (f: (c: string) => string) => void; onJoin: (code: string) => void; onCancel: () => void; len: number; secs: number; head?: ComponentChildren; pin?: boolean }) {
  const locked = secs > 0;
  return (
    <div class="lb-keypad-wrap dlg-host" data-testid={pin ? 'pin-keypad' : 'keypad'}>
      <CloseX onClose={onCancel} label="Hủy" testid="keypad-close" />
      <div class="lb-keypad-left">
        {head}
        <Digits code={pin ? '•'.repeat(code.length) : code} big len={len} />
        <button data-nav class="lb-btn small" data-testid="key-cancel" onClick={onCancel} aria-label="Hủy">
          ⬅
        </button>
        {locked && <p class="lb-note">{pin ? '🔒⏳' : 'Sai mã nhiều lần: chờ một chút'}</p>}
      </div>
      <KeypadGrid code={code} setCode={setCode} len={len} secs={secs} onOk={() => onJoin(code)} />
    </div>
  );
}

/** ROOM-LOCK-01 + US-102: màn tạo phòng = màn chọn trò (🌀 chọn sẵn) + 🔓 Mở (mặc định) / 🔒 Khoá; chỉ khi Khoá mới sang ô mật khẩu 4 số + bàn phím số to. */
function CreateRoom({ onCreate, onCancel, lock, setLock, board }: { onCreate: (pin?: string) => void; onCancel: () => void; lock: boolean; setLock: (v: boolean) => void; board: Omit<Parameters<typeof ModeBoard>[0], 'footStart' | 'footEnd'> }) {
  const [pin, setPin] = useState('');
  const open = () => (setLock(false), setPin(''));
  const lockSwitch = (big: string) => (
    <div class="lb-lockswitch" role="radiogroup" aria-label="Phòng mở hay khoá">
      <button data-nav class={`lb-btn${big}${lock ? '' : ' primary'}`} data-testid="create-open" role="radio" aria-checked={!lock} onClick={open}>
        🔓 <span>Mở</span>
      </button>
      <button data-nav class={`lb-btn${big}${lock ? ' primary' : ''}`} data-testid="create-lock" role="radio" aria-checked={lock} onClick={() => setLock(true)}>
        🔒 <span>Khoá</span>
      </button>
    </div>
  );
  if (!lock)
    return (
      <div class="lb-panel" data-testid="create-room" data-lock="0">
        <ModeBoard
          {...board}
          footStart={
            <>
              <button type="button" data-nav class="lb-btn icon" data-testid="create-close" aria-label="Hủy" onClick={onCancel}>
                ✖
              </button>
              {lockSwitch('')}
            </>
          }
          footEnd={
            <button type="button" data-nav data-autofocus class="lb-btn primary" data-testid="create-ok" aria-label="Tạo phòng" onClick={() => onCreate()}>
              <Icon atlas="icons_ui" frame="ok" size={28} />
            </button>
          }
        />
      </div>
    );
  return (
    <div class="lb-keypad-wrap dlg-host lb-create" data-testid="create-room" data-lock="1">
      <CloseX onClose={open} label="Quay lại" testid="create-close" />
      <div class="lb-keypad-left">
        {lockSwitch(' big')}
        <span data-testid="create-pin" data-len={pin.length} aria-label={`Mật khẩu ${pin.length} số`}>
          <Digits code={pin} big len={4} />
        </span>
      </div>
      <KeypadGrid code={pin} setCode={setPin} len={4} secs={0} onOk={() => onCreate(pin)} okTestid="create-ok" />
    </div>
  );
}

function RegionThumb({ app, r, seat, small, cls = 'lb-map' }: { app: App; r: string | null; seat: number; small?: boolean; cls?: string }) {
  const reg = r ? app.content.regions.find((x) => x.id === r) : undefined;
  const name = reg?.name ?? r ?? 'Chưa chọn bản đồ';
  return (
    <span
      class={`${cls}${small ? ' small' : ''}${r ? '' : ' none'}`}
      data-testid={`member-map-${seat}`}
      data-region={r ?? ''}
      role="img"
      style={r ? { borderColor: reg?.gateColor, backgroundImage: `url(${import.meta.env.BASE_URL}ui/regions/${r}.webp)` } : undefined}
      title={name}
      aria-label={name}
    >
      {r ? null : '🗺'}
    </span>
  );
}

/** Thẻ Đội ở sảnh: màu, số cùng nguồn với trong ván. */
function lobbyCard(room: LanSession['room'], members: readonly Member[]) {
  const list = members.slice().sort((a, b) => a.seat - b.seat);
  const card = teamCard(list.map((m) => m.hero));
  return roomSeatLook(room) ? { ...card, heroes: card.heroes.map((h) => ({ ...h, no: list[h.seat]!.seat })) } : card;
}

function MemberRow({ m, row, s, started, app, onTrade, tradeWhy, nope, noMap }: { nope?: boolean; /** Trò giữ: không chọn vùng nên không ảnh vùng; chỗ vẫn chừa để hàng không xê dịch (PD-1062). */ noMap?: boolean; /** Thứ tự hàng khi vẽ kiểu 4–6; null = kiểu 3. */ row: number | null; m: Member | undefined; s: LanSession; started: boolean; app: App; onTrade?: (seat: number) => void; tradeWhy?: (seat: number) => '🔒' | '⏳' | null }) {
  if (!m)
    return (
      <div class="lb-member empty" data-testid="member-empty">
        <span class="lb-empty-slot">{started || s.room.max <= 3 ? '⬜' : '➕'}</span>
      </div>
    );
  const room = s.room;
  const no = row === null ? null : lobbyNo(room, s.leftSeats, m.seat, row);
  const isHost = m.seat === room.host;
  const inGame = room.waiting && room.party.includes(m.seat) && !s.leftSeats.has(m.seat); // K-875: số ghế bé cũ cấp lại cho bé đang chờ
  const state = m.away ? 'away' : started || inGame ? 'play' : 'wait';
  // US-102 AC-102A-4-6: đội trưởng thấy bé nào máy không chơi được trò đang chọn (bản cũ / cờ tắt).
  const lacks = !started && room.me === room.host && lackingSeats(room, pickNeed(room) ?? app.content.modes.find((x) => x.id === room.picks[room.host]?.md)?.peer ?? null).includes(m.seat);
  // ✅ chỉ còn cho máy cũ còn gửi "sẵn sàng" (AC-25-2 bỏ nút; Will K-48 gỡ hẳn).
  const status = state === 'away' ? <Icon atlas="icons_ui" frame="net" size={20} /> : state === 'play' ? '🟢' : !isHost && m.ready ? <Icon atlas="icons_ui" frame="ok" size={20} /> : '⏳';
  const stateName = state === 'away' ? 'Mất sóng' : state === 'play' ? 'Đang trong ván' : 'Đang chờ ở sảnh';
  const mine = regionOf(room, m.seat);
  const split = !isHost && !started && !!mine && mine !== regionOf(room, room.host);
  // AC-096-11-5/6: ghế Sát Thủ khi trong tổ có máy thiếu cờ `cls2` → 🔒🔄 (nhắc cập nhật), không im lặng.
  const cls2Lock = m.hero?.cls === 'assassin' && !started && !cls2ForParty(room, s.cls2);
  // AC-097-10-4/5: ghế Dược Sĩ / Gọi Thú khi trong tổ có máy thiếu cờ → icon 🔒🔄 (PD-869 thay «chỉ 🔒» của PD-671), không thêm chữ.
  const cls3Lock = m.hero?.cls === 'alchemist' && !started && !cls3ForParty(room, s.cls3);
  const cls4Lock = m.hero?.cls === 'beastmaster' && !started && !cls4ForParty(room, s.cls4);
  return (
    <div class={`lb-member${m.away ? ' away' : ''}${m.seat === room.me ? ' me' : ''}${nope && (cls2Lock || cls3Lock || cls4Lock || lacks) ? ' nope' : ''}`} style={row === null ? undefined : seatStyle(no)} data-testid={`member-${m.seat}`} data-away={m.away ? '1' : '0'} data-ready={m.ready || isHost ? '1' : '0'} data-state={state} data-host={isHost ? '1' : '0'} role="group" aria-label={`${no === null ? '' : `Bạn số ${no + 1}, `}${m.hero?.n ?? `Bạn ${m.seat + 1}`}, ${mine ? (app.content.regions.find((x) => x.id === mine)?.name ?? mine) : 'chưa chọn bản đồ'}, ${stateName}`}>
      <span class="lb-pwrap">
        {m.hero ? <Portrait cls={m.hero.cls} g={m.hero.g} lk={m.hero.lk} size={40} /> : <span class="lb-unknown">👤</span>}
        <SeatNo seat={no} />
        {isHost && (
          <span class="lb-crown" data-testid={`member-crown-${m.seat}`} role="img" aria-label="Đội trưởng">
            <Icon atlas="icons_ui" frame="crown" size={20} />
          </span>
        )}
        {cls2Lock && (
          <span class="lb-split lb-shut" data-testid={`member-cls2-lock-${m.seat}`} role="img" aria-label="Cập nhật game để chơi Sát Thủ" title="Cập nhật game để chơi Sát Thủ">
            🔒🔄
          </span>
        )}
        {cls3Lock && (
          <span class="lb-split lb-shut" data-testid={`member-cls3-lock-${m.seat}`} role="img" aria-label="Khoá">
            🔒🔄
          </span>
        )}
        {cls4Lock && (
          <span class="lb-split lb-shut" data-testid={`member-cls4-lock-${m.seat}`} role="img" aria-label="Khoá">
            🔒🔄
          </span>
        )}
        {lacks && (
          <span class="lb-split lb-shut" data-testid={`member-mode-lock-${m.seat}`} role="img" aria-label="Khoá">
            🔒🔄
          </span>
        )}
      </span>
      <b class="lb-name">{m.hero ? (m.hero.n ?? '🙈') : '…'}</b>
      {m.hero && <RoleIcon cls={m.hero.cls} />}
      {m.seat === room.me && <span class="lb-you">⭐</span>}
      {/* 🔀 nằm đè góc ảnh bản đồ, 🔒🔄 nằm đè chân dung: dòng không dài thêm khi đủ biểu tượng (K-260101-57). */}
      {!started && (
        <span class="lb-mwrap" style={noMap ? { visibility: 'hidden' } : undefined}>
          <RegionThumb app={app} r={mine} seat={m.seat} small={!!onTrade} />
          {split && (
            <span class="lb-split" data-testid={`member-split-${m.seat}`} role="img" aria-label="Khác bản đồ với chủ phòng">
              🔀
            </span>
          )}
        </span>
      )}
      <span class={`lb-status ${state}`} data-testid={`member-status-${m.seat}`} role="img" aria-label={stateName}>
        {status}
      </span>
      <PingBars seat={m.seat} ms={m.seat === room.me && s.synced ? Math.round(s.rtt) : m.ping} away={m.away} />
      {room.me === room.host && m.seat !== room.me && !started && (
        <ConfirmBtn icon="👢" label="Mời bạn ra khỏi đội" testid={`kick-${m.seat}`} cls="kick" onYes={() => { if (!kickMember(s, m.seat)) app.toast('👢…', 'info'); }} />
      )}
      {onTrade && m.seat !== room.me && !m.away && m.hero && (
        <button class="lb-trade" data-nav data-testid={`trade-open-${m.seat}`} aria-label={`Đổi đồ với ${m.hero.n ?? 'bạn'}`} disabled={!!room.count || room.waiting || !!tradeWhy?.(m.seat)} onClick={() => onTrade(m.seat)}>
          <TradeIcon />
          {tradeWhy?.(m.seat) && <i class="lb-trade-why" aria-hidden="true">{tradeWhy(m.seat)}</i>}
        </button>
      )}
    </div>
  );
}

/** Cột sóng + số ms của một bạn (NET-PING-01): xanh < 80, vàng 80–200, đỏ > 200; máy cũ / chưa đo → "?". */
function PingBars({ seat, ms, away }: { seat: number; ms: number | undefined; away: boolean }) {
  const lv = away ? 'unknown' : pingLevel(ms);
  const on = PING_BARS[lv];
  return (
    <span class={`lb-ping ${lv}`} data-testid={`member-ping-${seat}`} data-level={lv} data-ms={lv === 'unknown' ? '' : String(ms)} role="img" aria-label={lv === 'unknown' ? 'Chưa biết độ trễ' : `Độ trễ ${ms} ms`}>
      <svg width="18" height="16" viewBox="0 0 18 16" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <rect x={i * 6} y={10 - i * 5} width="4" height={6 + i * 5} rx="1" fill="currentColor" opacity={i < on ? 1 : 0.25} />
        ))}
      </svg>
      <span class="lb-ping-n">{lv === 'unknown' ? '?' : ms}</span>
    </span>
  );
}

function TradeIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 32 32" aria-hidden="true">
      <path d="M4 10h20m0 0-5-5m5 5-5 5" fill="none" stroke="#2de2ff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
      <path d="M28 22H8m0 0 5-5m-5 5 5 5" fill="none" stroke="#ff7a1a" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
      <circle cx="16" cy="16" r="4.5" fill="#ffd23f" />
    </svg>
  );
}

/** 🔊 đọc mã cho bạn ở xa (bé đọc qua điện thoại). Ẩn khi máy không có giọng đọc. */
function ReadCode({ code }: { code: string }) {
  const sp = useSpeech();
  if (sp.status === 'unsupported') return null;
  return (
    <button data-nav class="lb-btn icon lb-readcode" data-testid="lobby-read-code" aria-label="Đọc mã phòng" onClick={() => speech.speak(`Mã phòng ${code.split('').join(', ')}`)}>
      🔊
    </button>
  );
}

function savedPreview(sv: SavedSeat) {
  return sv.roster.map((r) => <Portrait key={r.seat} cls={r.cls} g={r.g} lk={r.lk} size={28} />);
}

interface LobbyProps {
  app: App;
  onClose: () => void;
  initialRegion?: string;
  onBackToMaze?: () => void;
}

const readLast = (): RelayKind | null => {
  try {
    const v = localStorage.getItem(LAST_KIND_KEY);
    return v === 'lan' || v === 'internet' ? v : null;
  } catch {
    return null;
  }
};

/**
 * Chơi cùng (DES-NET-01): luôn hiện màn chọn "Ở nhà" / "Qua Internet" (A) trước sảnh, cách không dùng được thì mờ kèm lý do.
 * Chỉ khi App đang giữ phiên sảnh sau ván chung thì vào thẳng sảnh đó. ⇄ ở sảnh quay về (A).
 */
const BOSS_DIFFS = [
  { id: 'medium', stars: '⭐', name: 'Dễ' },
  { id: 'hard', stars: '⭐⭐', name: 'Vừa' },
  { id: 'very_hard', stars: '⭐⭐⭐', name: 'Khó' },
] as const;
/** Mức boss của đội: đội trưởng bấm được; khách (disabled) chỉ thấy mức đang chọn. */
function BossDiffChips({ value, disabled, onPick }: { value: 'medium' | 'hard' | 'very_hard'; disabled: boolean; onPick?: (d: 'medium' | 'hard' | 'very_hard') => void }) {
  return (
    <span class="lb-diffs" role="radiogroup" aria-label="Mức boss" data-testid="lobby-diffs" data-value={value}>
      {BOSS_DIFFS.map((d) => (
        <button data-nav role="radio" aria-checked={value === d.id} key={d.id} class={`lb-btn icon lb-diff${value === d.id ? ' on' : ''}`} data-testid={`lobby-diff-${d.id}`} disabled={disabled || !onPick} aria-label={d.name} title={d.name} onClick={() => onPick?.(d.id)}>
          {d.stars}
        </button>
      ))}
    </span>
  );
}

/** Thẻ bé không chọn được trong phòng (chủ phòng thiếu cờ nghề). Dược Sĩ chỉ đọc «khoá» (PD-671). */
export function lockedCard(content: Pick<Content, 'classes'>, c: { id: string; name: string; classId: string }) {
  const n = c.classId === 'alchemist' ? 3 : c.classId === 'beastmaster' ? 4 : 2;
  const why = n === 3 ? 'khoá' : `cập nhật game để chơi ${content.classes.get(c.classId as ClassId)!.name}`;
  return { testid: `char-cls${n}-lock-${c.id}`, label: `${c.name}, ${why}` };
}

export function Lobby(props: LobbyProps) {
  // `?norelay` (chỉ bản dev): giả lập bản build không có máy chủ Internet (e2e NET-7, trạng thái nobuild).
  const relayUrl = import.meta.env.DEV && new URLSearchParams(location.search).has('norelay') ? '' : import.meta.env.VITE_RELAY_URL;
  // Công tắc phụ huynh "Chơi qua Internet" (REL-04, mặc định BẬT): tắt thì thẻ Internet mờ 🔒👪.
  const internetOn = useStore(props.app.store, (st) => st.settings.internetPlay);
  const manual = LAN_ENABLED && !!new URLSearchParams(location.search).get('lan'); // thử tay `?lan=host:port`: coi như có máy chủ nhà
  const [ping, setPing] = useState<boolean | null>(manual ? true : LAN_ENABLED ? null : false);
  const [online, setOnline] = useState(() => navigator.onLine !== false);
  const [gen, setGen] = useState(0);
  // Phiên giữ lại sau ván chung (App.lobbySess là private; chỉ đọc loại đường nối để vào thẳng sảnh đó).
  const [step, setStep] = useState<'choose' | RelayKind>(() => {
    const k = props.app['lobbySess']?.kind as RelayKind | undefined;
    return k === 'lan' && !LAN_ENABLED ? 'choose' : (k ?? 'choose');
  });
  useEffect(() => {
    if (manual || !LAN_ENABLED) return;
    let live = true;
    setPing(null);
    void probeLanPing((u) => fetch(u)).then((ok) => live && setPing(ok));
    return () => {
      live = false;
    };
  }, [gen]);
  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    addEventListener('online', on);
    addEventListener('offline', off);
    return () => {
      removeEventListener('online', on);
      removeEventListener('offline', off);
    };
  }, []);
  const choices = netChoices({ loc: location, relayUrl, internetOn, lanPing: ping === true, online });
  const pick = (k: RelayKind) => {
    try {
      localStorage.setItem(LAST_KIND_KEY, k);
    } catch {
      /* bỏ qua */
    }
    setStep(k);
  };
  if (step === 'choose')
    return (
      <NetChooser
        app={props.app}
        choices={choices}
        probing={ping === null}
        last={readLast()}
        saved={!!props.onBackToMaze}
        onPick={pick}
        onClose={props.onClose}
        {...(props.onBackToMaze ? { onBackToMaze: props.onBackToMaze } : {})}
        onRetry={() => {
          setOnline(navigator.onLine !== false);
          setGen((n) => n + 1);
        }}
      />
    );
  const other = choices.find((c) => c.kind !== step)!;
  const mine = choices.find((c) => c.kind === step)!;
  const ep: Endpoint = { kind: step, url: mine.kind === 'lan' ? defaultLanUrl(location) : mine.url };
  return <LobbyBody key={step} {...props} endpoint={ep} otherOk={other.state === 'ok' && !(other.kind === 'lan' && ping === null)} onSwitch={() => setStep('choose')} />;
}

function LobbyBody({ app, onClose, initialRegion, onBackToMaze, endpoint, otherOk, onSwitch }: LobbyProps & { endpoint: Endpoint; otherOk: boolean; onSwitch: () => void }) {
  const characters = useStore(app.store, (s) => s.characters);
  // K-260101-465 (PD-1224): bé bị máy khác lấy chỗ (chưa nhập lại ID, hoặc còn nợ bản máy chủ) không chơi được từ sảnh đội.
  const [owed, setOwed] = useState<ReadonlySet<string>>(new Set());
  const seat = useRef<{ id?: string; inRoom: boolean }>({ inRoom: false });
  useEffect(() => {
    void awayKids(app.accounts, characters.map((c) => c.id), () => app.store.get().screen === 'title').then((ids) => {
      setOwed(new Set(ids));
      // Không còn bé nào chơi được, hoặc bé đang ngồi trong phòng vừa bị lấy chỗ (AC-103ID-4-4): rời sảnh, ghế trống.
      if (ids.length && (ids.length === characters.length || (seat.current.inRoom && ids.includes(seat.current.id ?? '')))) onClose();
    });
  }, [app, characters]);
  const mine = useMemo(() => characters.filter((c) => !owed.has(c.id)).sort((a, b) => b.updatedAt - a.updatedAt), [characters, owed]);
  const [charId, setCharId] = useState(mine[0]?.id ?? '');
  const [hide, setHide] = useState(readHide);
  const [, force] = useState(0);
  const [keypad, setKeypad] = useState(false);
  const [code, setCode] = useState('');
  /** ROOM-LOCK-01: màn tạo phòng (🔓/🔒) và ô nhập mật khẩu khi vào phòng Khoá (`pinFor` = mã phòng). */
  const [creating, setCreating] = useState(false);
  const [pinFor, setPinFor] = useState<string | null>(null);
  const [pin, setPin] = useState('');
  const lastPin = useRef<{ code: string; sent: boolean } | null>(null);
  const lastCode = useRef('');
  const joinRef = useRef<unknown>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const showErr = (e: RoomError) => {
    setKeypad(false);
    setCode('');
    setToast(e);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2500);
  };
  const [toast, setToast] = useState<RoomError | null>(null);
  const [built, setBuilt] = useState<{ key: string; sum: SeatSummary } | undefined>();
  const [region, setRegion] = useState(initialRegion ?? 'forest');
  const [guide, setGuide] = useState(() => !partyGuideSeen());
  const [team, setTeam] = useState(false);
  // BUG-041-03: mở từ Tạm dừng → ván đã lưu, hiện 💾✓ 2 s ở thanh đầu (DES-BAG-01 §3.1).
  const [savedTick, setSavedTick] = useState(!!onBackToMaze);
  useEffect(() => {
    if (!savedTick) return;
    const t = setTimeout(() => setSavedTick(false), 2000);
    return () => clearTimeout(t);
  }, []);
  /** Đã giao phiên cho ván chơi (App giữ kết nối): rời sảnh không được ngắt nó. */
  const handedOff = useRef(false);
  const sref = useRef<LanSession | null>(null);
  const char = mine.find((c) => c.id === charId) ?? mine[0];
  seat.current.id = char?.id;
  const hero = char ? profileOf(char, hide) : { cls: 'guardian', g: 'm' as const, lv: 1 };
  // DN-6: đổi nghề được thì tóm tắt phải đúng bản nhân vật đang chọn (khoá theo nghề + updatedAt); cờ tắt → khoá rỗng, y như trước.
  const sumKey = HERO_GATE.live ? `${char?.id}:${char?.classId}:${char?.updatedAt}` : '';
  const sum = built?.key === sumKey ? built.sum : undefined;

  if (!sref.current) {
    let storage: Storage | undefined;
    try {
      storage = localStorage;
    } catch {
      storage = undefined;
    }
    sref.current = app.takeLobbySession(endpoint.kind) ?? new LanSession({ url: endpoint.url, kind: endpoint.kind, WebSocketCtor: WebSocket as never, hero, storage, party6: app.party6, cap: app.partyCap, coop: app.coop, shut: shutNeeds(app.content.modes, modeFlags(app), app.content.coopQuests, new Set(app.content.coopQuests.filter((q) => app.coopOpen?.has(q.id) ?? app.coop).map((q) => q.id))), he: app.he, hx: app.hx, cls2: app.cls2, cls3: app.cls3, cls4: app.cls4, modes: peerCodes(app.content.modes, modeFlags(app), app.content.coopQuests.filter((q) => app.coopOpen?.has(q.id) ?? app.coop)), quests: app.content.coopQuests, rules: Object.fromEntries(app.content.modes.map((m) => [m.id, { min: m.min, max: m.max }])), holdStages: app.content.regions.flatMap((r) => (r.levelRange ? [{ id: r.id, from: r.levelRange[0], to: r.levelRange[1] }] : [])) });
  }
  const s = sref.current;
  // K-591 / S97-18 / GT-4: host thiếu cờ nghề mới → thẻ nghề đó khoá 🔒 trong phòng; đang cầm thì tự đổi sang nhân vật khác (không có thì vẫn bị chặn bắt đầu ở starter).
  const lockedCls = (id: string | undefined) => s.room.phase === 'lobby' && !!id && classHostLock(s.room, id);
  // PD-869: máy nào trong phòng thiếu cờ nghề → thẻ nghề đó trong hàng đổi nhân vật cũng 🔒 (bé tự chạm chân dung khác).
  const shutCls = (id: string) => lockedCls(id) || (s.room.phase === 'lobby' && classRoomLock(s.room, s, id));
  const swapFrom = lockedCls(char?.classId) ? mine.find((c) => !lockedCls(c.classId)) : undefined;
  useEffect(() => {
    if (swapFrom) (setCharId(swapFrom.id), app.toast('🔒🔄', 'info'));
  }, [swapFrom?.id]);
  const len = codeLen(endpoint.kind);

  // Không nối được máy chủ (PD-474): sau 3 lần hỏng LanConnection dừng (state 'idle' sau khi đã thử) → báo rõ, không quay mãi.
  const tried = useRef(false);
  if (s.connState !== 'idle') tried.current = true;
  const offline = tried.current && s.connState === 'idle' && (s.room.phase === 'idle' || s.room.phase === 'connecting');
  useAutoRead(app, offline ? (endpoint.kind === 'lan' ? OFFLINE_SPEECH : OFFLINE_NET_SPEECH) : '');
  useEffect(() => {
    const off = s.subscribe(() => {
      // TECH-103 N3 / K-260101-291: tải lại trang sau khi ván đội đã đóng → nhận nốt thưởng.
      void app.collectLate(s);
      // BUG-041-05: cùng một lỗi lặp lại (gõ sai mã lần 2+) không đổi `room.error` nên effect bên dưới không chạy → bắt phản hồi của lần vào phòng vừa gửi.
      const j = joinRef.current;
      const lp = lastPin.current ?? (lastCode.current ? { code: lastCode.current, sent: false } : null);
      if (j && s.room !== j && s.room.error === 'pin' && lp) {
        // Phòng Khoá: thiếu/sai mật khẩu → mở (lại) ô mật khẩu; sai thì kèm 🔒✖.
        joinRef.current = null;
        lastPin.current = lp;
        lastCode.current = '';
        setPin('');
        setPinFor(lp.code);
        if (lp.sent) {
          setToast('pin');
          clearTimeout(toastTimer.current);
          toastTimer.current = setTimeout(() => setToast(null), 2500);
        }
      } else if (j && s.room !== j && s.room.error && s.room.error !== 'wait') {
        joinRef.current = null;
        showErr(s.room.error);
      }
      force((n) => n + 1);
    });
    if (s.room.phase !== 'lobby') s.browse(); // phiên giữ lại sau ván chung đã ở trong phòng
    app.openLobby = s; // K-260101-01: khoá đổi nghề thấy phòng của sảnh đang mở
    return () => {
      off();
      if (app.openLobby === s) app.openLobby = null;
      if (!handedOff.current) s.conn.stop();
    };
  }, []);
  // Tóm tắt nhân vật gửi kèm hello để host dựng chỗ của mình trong ván (không gửi túi đồ/vàng).
  useEffect(() => {
    if (!char) return;
    let live = true;
    void app.service.openCharacter(char.id).then(() => {
      const v = app.service.view(char.id);
      if (live && v) setBuilt({ key: sumKey, sum: buildSummary(app.content, v.character, v.items) });
    });
    return () => {
      live = false;
    };
  }, [char?.id, char?.level, sumKey]);
  useEffect(() => {
    if (built && !sum) return; // tóm tắt còn của bản cũ: chờ bản mới rồi gửi hồ sơ + tóm tắt cùng lúc
    s.who = char?.id;
    s.setHero(hero, sum);
  }, [char?.id, hero.cls, hero.g, hero.n, hero.lv, sum]);
  // Thử nghiệm: `?nocount` tắt đếm tự động (test cũ bấm 🚀 thủ công).
  useEffect(() => {
    if (new URLSearchParams(location.search).has('nocount')) s.setAutoCount(false);
  }, []);
  // Bản đồ của mình: gửi cho cả phòng. Đội trưởng (chủ phòng) chọn; khách tự theo bản đồ của đội trưởng (LanSession bỏ qua pick tự chọn của khách).
  // HOTFIX 0.7.8 + US-102: trò của đội. 📜 Cốt truyện = màn chính tuyến thấp nhất mà mọi bé đang ở; 🌀 Tự do = đội trưởng chọn vùng.
  // `pickId` = trò đội trưởng đã chọn; `baseId` = 📜 / 🌀 chọn gần nhất, để 🔦 bị ẩn thì phòng về đó (PD-897).
  // PD-941: xong ván 🏰 / 💡 sảnh dựng lại vẫn chọn trò vừa chơi (phiên phòng còn giữ lựa chọn của mình); trò khác về 🌀 như cũ.
  const [pickId, setPickId] = useState(() => {
    const md = s.room.me >= 0 ? s.room.picks[s.room.me]?.md : undefined;
    return app.content.modes.find((m) => m.id === md)?.keep ? md! : 'free';
  });
  const [baseId, setBaseId] = useState('free');
  const choose = (id: string) => {
    setPickId(id);
    if (id === 'story' || id === 'free') setBaseId(id);
  };
  const regions = char ? app.content.regions.filter((r) => r.levelRange && (r.id === 'forest' || char.unlockedRegions.includes(r.id))) : [];
  const roomNow = s.room;
  const isLead = roomNow.me < 0 || roomNow.me === roomNow.host;
  // E2-10 (PD-614): thẻ nhiệm vụ đội hiện khi cờ `coop` của app bật + mọi bé trong ván có cờ `coop`; CHỈ chủ phòng bấm chọn, không tự chọn, không đụng bốc thăm quest cũ.
  // TECH-103 N4: nhiệm vụ đội = nhiệm vụ của vùng đang chọn, trong các vùng đội trưởng đã mở.
  // K-310: mỗi nhiệm vụ đội một công tắc (`app.coopOpen`); nhiệm vụ chưa mở không bao giờ là trò đang chọn.
  const questOpen = (id: string) => app.coopOpen?.has(id) ?? app.coop;
  const openTeam = app.content.coopQuests.filter((q) => questOpen(q.id));
  const coopPlaces = coopRegions(openTeam, regions);
  const coopQ = coopAt(openTeam.filter((q) => coopPlaces.some((r) => r.id === q.region)), region);
  // PD-1154: bạn thiếu cờ (kể cả Hai Đèn) vẫn giữ thẻ, chỉ 🚀 mờ + 🔒🔄 (thay phần ẩn của PD-897).
  const coopShow = !!coopQ && isLead;
  // AC-103K-2-2: trò giữ lại từ phòng trước mà máy này không còn mở → về 🌀, không thẻ khoá nào được chọn sẵn.
  const shutMode = (id: string | undefined) => app.content.modes.some((m) => m.id === id && soonModes([m], modeFlags(app)).length > 0);
  const shutPick = shutMode(pickId);
  const myId = shutPick || (pickId === 'coop' && !coopShow) ? baseId : pickId;
  const coopOn = isLead && myId === 'coop';
  const wantStory = isLead ? myId === 'story' : (roomNow.picks[roomNow.host]?.m ?? 'f') === 's';
  // Mã trò không thuộc 📜 / 🌀 đi ở `pick.md` (kể cả mã máy này chưa biết, khi được trao quyền đội trưởng).
  const md = isLead && myId !== 'story' && myId !== 'free' ? myId : undefined;
  const storyIdx = char ? storyIndex(app.content, char) : 0;
  useEffect(() => {
    if (s.room.me >= 0) s.announceStory(storyIdx);
  }, [s.room.me, storyIdx]);
  const storyVals = roomNow.members.filter((m) => !m.away).map((m) => roomNow.story[m.seat]).filter((n): n is number => n !== undefined);
  const storyQ = wantStory ? partyStoryQuest(app.content, storyVals.length ? storyVals : [storyIdx]) : null;
  const storyStage = storyQ ? stageOf(app.content, storyQ) : null;
  const pickRegion = coopOn ? coopQ!.region : storyQ ? storyQ.region : region;
  // 0.7.10: mức boss (⭐ Dễ / ⭐⭐ Vừa / ⭐⭐⭐ Khó) chỉ khi màn của đội là boss. Đội trưởng chọn, khách xem mức đội trưởng đang chọn; khoá khi bắt đầu đếm 3-2-1.
  const [bossDiff, setBossDiff] = useState<'medium' | 'hard' | 'very_hard'>('medium');
  const bossStage = !!storyQ?.stages.some((st) => st.type === 'boss');
  const leadD = roomNow.picks[roomNow.host]?.d;
  const shownDiff = !bossStage ? 'medium' : isLead ? bossDiff : (leadD ?? 'medium');
  const sentD = isLead && bossStage && bossDiff !== 'medium' ? bossDiff : undefined;
  // K-376: phòng còn giữ mã trò máy này khoá (chỗ đã lưu sau tải lại, lựa chọn đi theo chủ cũ) mà mấy giá trị dưới không đổi → vẫn phải gửi lại, không thì 🚀 kẹt.
  const heldShut = isLead && shutMode(roomNow.picks[roomNow.me]?.md);
  useEffect(() => {
    s.setPick(pickRegion, undefined, storyQ ? 's' : 'f', sentD, md);
  }, [pickRegion, !!storyQ, sentD, md, heldShut]);
  const leadPick = s.room.picks[s.room.host];
  const leadRegion = leadPick?.r;
  // Rời phòng (AC-102A-5-5, PD-893): phòng kế chọn sẵn 🌀, mức Dễ; khách lấy lại vùng của mình (vùng đội trưởng có thể bé chưa mở).
  const ownRegion = useRef<string | null>(null);
  const wasInRoom = useRef(false);
  useEffect(() => {
    const left = wasInRoom.current && s.room.me < 0;
    wasInRoom.current = s.room.me >= 0;
    if (!left) return;
    choose('free');
    setBossDiff('medium');
    if (ownRegion.current) setRegion(ownRegion.current);
    ownRegion.current = null;
  }, [s.room.me]);
  // US-102 (AC-5-1, 5-4): khách nhớ theo lựa chọn của đội trưởng, đội trưởng tải lại lấy lại lựa chọn đã lưu → làm chủ không bị về 🌀.
  useEffect(() => {
    if (s.room.me < 0) return;
    const saved = s.takeRestoredPick();
    const p = s.room.me === s.room.host ? saved : leadPick;
    if (!p) return;
    if (s.room.me !== s.room.host) ownRegion.current ??= region; // nhớ vùng của mình trước khi theo đội trưởng
    setRegion(p.r);
    setBaseId(p.m === 's' ? 'story' : 'free');
    setPickId(p.md ?? (p.m === 's' ? 'story' : 'free'));
    setBossDiff(p.d ?? 'medium');
  }, [s.room.me, s.room.host, leadPick?.r, leadPick?.m, leadPick?.d, leadPick?.md]);
  // Host: dựng thông tin ván cho nhóm (màn + hạt giống + chỗ). Chưa có tóm tắt nhân vật thì không dựng (nhóm cũng chưa tính bạn đó).
  const hostRef = useRef({ char, sum, story: false, coop: false, diff: 'medium' as 'medium' | 'hard' | 'very_hard' });
  hostRef.current = { char, sum, story: !!storyQ, coop: coopOn, diff: bossStage ? bossDiff : 'medium' };
  useEffect(() => {
    s.setStarter((party, r): StartInfo | null => {
      const { char: c, sum: me } = hostRef.current;
      const members = s.room.members.filter((m) => party.includes(m.seat)).sort((a, b) => a.seat - b.seat);
      if (!c || !me || members.some((m) => !m.sum)) return null;
      if (!classesForParty({ me: s.room.me, members }, s)) return null; // có ghế nghề mới mà host/khách thiếu cờ của nghề đó thì không bắt đầu (máy cũ sẽ ném lỗi)
      // Cốt truyện: màn = nhiệm vụ chính thấp nhất trong các bé SẼ vào ván (mỗi máy tự nhận thưởng nhiệm vụ khi xong).
      const sq = hostRef.current.story ? partyStoryQuest(app.content, members.map((m) => s.room.story[m.seat]).filter((n): n is number => n !== undefined)) : null;
      const coop = hostRef.current.coop && r !== VILLAGE_REGION;
      const cq = coop ? app.content.coopQuests.find((q) => q.region === r) : undefined;
      if (coop && (!cq || !questOpen(cq.id) || !coopForParty(party, s.room, s.coop))) return null; // TECH-103: thiếu cờ thì «chưa được», không đổi sang mê cung thường
      return {
        level: r === VILLAGE_REGION ? 'village' : cq ? app.storyLevelId(cq) : sq ? app.storyLevelId(sq, hostRef.current.diff) : app.newMazeId(r, undefined, c), // 🏡 làng chung (tổ 6, AC-092-11-5): màn 'village'
        lv: Math.max(1, Math.min(999, c.level)),
        seed: Array.from({ length: 12 }, () => '0123456789abcdef'[Math.floor(Math.random() * 16)]).join(''),
        seats: members.map((m) => baseOf(m.sum!)),
      };
    });
  }, []);
  // Đồng hồ cho ⏳ khoá đoán mã và đếm 3-2-1 (vẽ lại mỗi 0,25 s khi cần).
  const ticking = s.waitSecs() > 0 || !!s.room.count;
  useEffect(() => {
    if (!ticking) return;
    const t = setInterval(() => force((n) => n + 1), 250);
    return () => clearInterval(t);
  }, [ticking]);
  // Phòng đã bắt đầu (host bấm 🚀 hoặc nối lại giữa ván): giao phiên cho App rồi vào màn.
  const launched = useRef(false);
  useEffect(() => {
    if (launched.current || s.room.phase !== 'started' || !s.room.startInfo || !char) return;
    const ctx = createPartyContext(s);
    if (!ctx) return;
    launched.current = true;
    handedOff.current = true;
    void app.playParty(ctx, char.id);
  });
  // Tổ 6 (cờ `party6`, AC-092-11-6): bé chờ ⏳ về làng riêng trên máy mình, vẫn giữ phòng (tới lượt thì App đưa vào ván).
  const parked = useRef(false);
  useEffect(() => {
    if (parked.current || !app.party6 || !char || s.room.phase !== 'lobby' || !s.room.waiting || s.room.max <= 3) return;
    parked.current = true;
    handedOff.current = true;
    void app.waitInVillage(s, char.id);
  });
  // Lỗi hiện biểu tượng ~2,5 giây rồi tự tắt.
  const err = s.room.error;
  useEffect(() => {
    if (!err) return;
    if (err === 'pin') return; // đã xử lý ở subscribe
    if (err === 'wait' && lastPin.current) {
      // Sai mật khẩu nhiều lần (ROOM-LOCK-01): ô mật khẩu mở lại, mờ + ⏳ số giây.
      setPin('');
      setPinFor(lastPin.current.code);
      return;
    }
    if (err === 'wait') {
      // Khoá đoán mã (PM-3): bàn phím mở lại với mã đã gõ, phủ mờ + ⏳ số giây (DES-NET-01 khung 7).
      if (lastCode.current) {
        setCode(lastCode.current);
        setKeypad(true);
        lastCode.current = '';
      }
      return;
    }
    setKeypad(false);
    setCode('');
    setToast(err);
    const t = setTimeout(() => setToast(null), 2500);
    return () => clearTimeout(t);
  }, [err, s.room.rooms, s.room.phase]);

  const room = s.room;
  const waitSecs = s.waitSecs();
  const countLeft = room.count && room.count.party.includes(room.me) && room.phase === 'lobby' ? Math.max(1, Math.min(3, Math.ceil((room.count.at - s.relayNow()) / 1000))) : 0;
  const toggleHide = () => {
    const v = !hide;
    setHide(v);
    try {
      localStorage.setItem(HIDE_KEY, v ? '1' : '0');
    } catch {
      /* bỏ qua */
    }
  };
  const leave = () => {
    if (room.phase === 'lobby' || room.phase === 'started') s.leave(true);
    else {
      s.leave();
      onClose();
    }
  };
  /** ⇄ Đổi cách: rời phòng (nếu đang ở) rồi về màn chọn (A). */
  const switchWay = () => {
    s.leave();
    onSwitch();
  };
  /** Chạm nút khoá / 🚀 mờ: rung nhẹ (tắt khi giảm chuyển động) + đọc nhắc, không đổi gì (AC-25-1/25-3). */
  const nudge = (say: string) => {
    if (!app.store.get().settings.reduceMotion) navigator.vibrate?.(30);
    speech.speak(say);
  };
  // PD-869: đủ bạn nhưng nhóm còn nghề khoá → nút mờ 🔒, không đếm (cùng luật `classesForParty` mà `starter` dùng).
  const group = hostGroup(room, true);
  const classLocked = !!group && !classesForParty({ me: room.me, members: room.members.filter((m) => group.includes(m.seat)) }, s);
  // US-102 AC-102A-4-6, 5-2: trò máy này không mở, hoặc có bạn máy không chơi được → 🚀 mờ 🔒, đổi trò thì sáng lại. Không bé nào kẹt: đội trưởng luôn đổi được.
  const shown = appModes(app.content.modes, modeFlags(app));
  const myMode = shown.find((m) => m.id === myId);
  const modeLocked = isLead && (!myMode || lackingSeats(room, pickNeed(room) ?? myMode.peer).length > 0);
  const startLocked = classLocked || modeLocked;
  const [nope, setNope] = useState(false);
  useEffect(() => {
    if (!nope) return;
    const t = setTimeout(() => setNope(false), 1300);
    return () => clearTimeout(t);
  }, [nope]);
  /** Đội trưởng bấm 🚀: đếm 3-2-1 rồi cả đội đang nối cùng vào (không cần ✅). Một mình: 🚀 mờ, chỉ nhắc. */
  const startParty = () => {
    if (!s.canStart) return nudge('Chờ bạn vào nhé');
    if (modeLocked) return (setNope(true), nudge('Có bạn chưa vào được. Chọn cách chơi khác nhé.'));
    if (startLocked) return (setNope(true), nudge('Có bạn chưa vào được. Đổi nhân vật nhé'));
    if (!s.go()) setToast('bad');
  };
  const p6 = app.party6 && room.max > 3; // tổ 6: đội trưởng chọn 🏡 làng chung
  const lead = regions.find((r) => r.id === leadRegion) ?? app.content.regions.find((r) => r.id === leadRegion);
  const thumb = (id: string) => ({ backgroundImage: `url(${import.meta.env.BASE_URL}ui/regions/${id}.webp)` });
  const saved = room.phase === 'browsing' ? s.saved() : null;
  const started = room.phase === 'started';
  // Số ô = trần phòng (PD-900); đã vào ván thì = nhóm của ván, tối thiểu 3 (TECH-101 3.5).
  const slots = started ? Math.max(3, room.party.length) : room.max;
  // Đổi đồ (PD-477): engine chỉ sống ở pha sảnh; nút Đổi ẩn khi chơi một mình hoặc công tắc phụ huynh tắt.
  seat.current.inRoom = room.phase === 'lobby';
  const trade = useTrade({ app, s, charId: char?.id, active: room.phase === 'lobby' && !room.waiting });
  // HP-4: hồ sơ bạn tới là tải sẵn hình cặp của bạn, trước khi vào ván (bạn giữ bé gốc thì không tải gì).
  const mates = room.members.flatMap((m) => (m.hero && m.seat !== room.me ? [profileAtlas(m.hero)] : [])).join();
  useEffect(() => {
    for (const name of mates ? mates.split(',') : []) void ensurePair(name);
  }, [mates]);
  useEffect(() => {
    app.tradeOpen = trade.active;
    return () => void (app.tradeOpen = false);
  }, [trade.active]);
  const inRoom = room.phase === 'lobby' || started;
  // US-102: bảng chọn mở đè phần phòng (thanh trên giữ nguyên). Đếm 3-2-1, đổi pha, đổi đội trưởng thì đóng.
  const [panel, setPanel] = useState<Panel>(null);
  const [createLock, setCreateLock] = useState(false);
  const closePanel = () => setPanel(null);
  useEffect(closePanel, [room.phase, !!room.count, isLead, room.me, room.waiting]);
  const shownPanel = room.phase === 'lobby' && !room.count && (!room.waiting || panel === 'zoom') ? panel : null;
  const lastPanel = useRef<Panel>(null);
  useEffect(() => {
    // Đóng bảng: focus về nút đã mở (bàn phím / tay cầm đi tiếp từ chỗ cũ).
    const from = lastPanel.current;
    lastPanel.current = shownPanel;
    if (from && !shownPanel) navRef.current?.querySelector<HTMLElement>(`[data-testid=${from === 'mode' ? 'lobby-pick' : from === 'place' ? 'lobby-place' : 'lobby-follow'}]`)?.focus();
  }, [shownPanel]);
  // Nhãn số bé trên thẻ = số nhỏ hơn giữa trần của trò và trần phòng thật (PD-993).
  const cap = room.me >= 0 ? room.max : app.partyCap;
  // Thẻ trò đội mang mặt của nhiệm vụ đội trưởng đang chọn: đội trưởng, khách, màn phóng to cùng một hàm.
  const faceQ = isLead ? coopQ : coopAt(app.content.coopQuests, leadRegion);
  const roomModes = capModes(app.content.modes, cap).map((m) => coopFace(m, faceQ));
  const readAloud = useStore(app.store, (st) => st.settings.readAloud);
  // 🌀: vùng bé đã mở (kể cả chỉ một, AC-102A-2-7), thêm 🏡 khi tổ 6.
  const placeOpts = [...regions, ...(p6 ? app.content.regions.filter((r) => r.id === VILLAGE_REGION) : [])];
  // US-103-PHAN-KHOA: vùng chưa mở hiện khoá (C2, nói cách mở); nhiệm vụ đội chưa mở thì vùng đó khoá «Phần này…» (L5).
  const maps = app.content.regions.filter((r) => r.levelRange && r.id !== VILLAGE_REGION);
  const shutMaps = maps.filter((r) => !regions.includes(r));
  const coopMaps = coopRegions(app.content.coopQuests, maps);
  const locks = new Map((coopOn ? coopMaps : shutMaps).flatMap((r): [string, string][] => {
    if (coopOn && !openTeam.some((q) => q.region === r.id)) return [[r.id, SOON_PART]];
    return regions.includes(r) ? [] : [[r.id, openRegionLine(app.content.regions, r.id)]];
  }));
  // C9: có nhiệm vụ mở nhưng không ở vùng đội trưởng đã mở → thẻ 🔦 khoá, nói cách mở vùng gần nhất.
  const farMap = coopQ ? undefined : coopRegions(openTeam, [...maps].sort((a, b) => a.index - b.index))[0];
  const soonOf = (list: typeof app.content.modes) => [
    ...soonModes(list, modeFlags(app)),
    ...(farMap ? list.filter((m) => m.id === 'coop' && app.coop).map((m) => ({ ...m, lockLine: openRegionLine(app.content.regions, farMap.id) })) : []),
  ];
  const picked = leadPick ? modeOfPick(app.content.modes, leadPick) : null;
  const leadMode = picked && coopFace(picked, faceQ);
  const partyMembers = started ? room.members.filter((m) => room.party.includes(m.seat)) : room.members;

  // Bàn phím (UI-08): mở sảnh tự focus, ↑↓←→ chuyển nút, Esc = lùi một bước (đóng bàn phím số → rời phòng → đóng sảnh).
  // Hàm Esc giữ cố định (ref) để hook không chạy lại mỗi lần vẽ (ping cập nhật liên tục) và cướp focus.
  const escRef = useRef<() => void>(() => {});
  escRef.current = () => {
    if (guide) return setGuide(false);
    if (shownPanel) return closePanel();
    if (creating) return createLock ? setCreateLock(false) : setCreating(false);
    if (pinFor) return (setPinFor(null), setPin(''));
    if (keypad) return setKeypad(false);
    leave();
  };
  const onEsc = useCallback(() => escRef.current(), []);
  const navRef = useKeyboardNav(onEsc);
  // Đổi bước (đang nối → xem phòng → trong phòng → bắt đầu / bàn phím số / đóng thẻ): focus nút chính của bước mới nếu focus đã rơi khỏi sảnh.
  const stepKey = `${room.phase}|${keypad}|${creating}|${createLock}|${pinFor}|${shownPanel}|${s.canStart && !!sum}`;
  const lastStep = useRef('');
  /** Phần tử do sảnh tự focus gần nhất: bé đã tự chuyển focus đi chỗ khác thì đổi bước không cướp lại. */
  const autoEl = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const root = navRef.current;
    const first = lastStep.current === '';
    const changed = lastStep.current !== stepKey;
    lastStep.current = stepKey; // đổi bước lúc thẻ/hướng dẫn đang mở: không cướp focus khi đóng (thẻ tự trả focus về nút mở)
    if (!root || guide || team) return;
    const a = document.activeElement as HTMLElement | null;
    const valid = !!a && a !== document.body && root.contains(a) && a.isConnected && !a.hasAttribute('disabled');
    if (valid && (!changed || (!first && a !== autoEl.current))) return;
    const t = root.querySelector<HTMLElement>('[data-autofocus]:not([disabled])') ?? root.querySelector<HTMLElement>('[data-nav]:not([disabled])');
    t?.focus();
    autoEl.current = t;
  }, [stepKey, guide, team, !!toast]);

  return (
    <div class="lobby" data-testid="lobby" data-phase={room.phase} ref={navRef}>
      <InviteCard s={s} />
      <div class="lb-top">
        {room.phase === 'lobby' && room.me >= 0 && room.me !== room.host ? (
          <ConfirmBtn icon="🚪" label="Rời đội, chơi một mình" testid="lobby-leave" cls="lb-btn icon leave" onYes={leave} />
        ) : (
          <button data-nav class="lb-btn icon" data-testid="lobby-leave" onClick={leave} aria-label="Rời">
            ⬅
          </button>
        )}
        {savedTick && <span class="lb-saved" data-testid="lobby-saved" role="img" aria-label="Đã lưu">💾✓</span>}
        <ConnBadge s={s} />
        <ModeChip kind={endpoint.kind} />
        {LAN_ENABLED && <SwitchButton hold={room.phase === 'lobby' && room.members.length > 1} onSwitch={switchWay} />}
        {started && room.code && (
          <span class="lb-topcode">
            🔑 <Digits code={room.code} len={len} />
          </span>
        )}
        <span class="grow" />
        {((mine.length > 1 && room.phase === 'browsing') || mine.some((c) => shutCls(c.classId))) && (
          <span class="lb-chars">
            {mine.slice(0, 4).map((c) => {
              const lock = shutCls(c.classId);
              return (
                <button data-nav key={c.id} class={`lb-btn icon${c.id === char?.id ? ' on' : ''}`} data-testid={lock ? lockedCard(app.content, c).testid : undefined} disabled={lock} onClick={() => !lock && setCharId(c.id)} aria-label={lock ? lockedCard(app.content, c).label : c.name}>
                  <Portrait cls={c.classId} g={c.gender === 'female' ? 'f' : 'm'} lk={kidOf(c)} size={30} />
                  {lock && <i aria-hidden="true">🔒</i>}
                </button>
              );
            })}
          </span>
        )}
        {inRoom && (
          <button data-nav class="lb-btn icon" data-testid="lobby-team" onClick={() => setTeam(true)} aria-label="Thẻ Đội" title="Thẻ Đội">
            🪪
          </button>
        )}
        <button data-nav class="lb-btn icon" data-testid="lobby-guide" onClick={() => setGuide(true)} aria-label="Hướng dẫn" title="Hướng dẫn">
          ❓
        </button>
        <button data-nav class={`lb-btn icon${hide ? ' on' : ''}`} data-testid="lobby-hidename" onClick={toggleHide} aria-pressed={hide} aria-label="Ẩn tên" title="Ẩn tên">
          🙈
        </button>
      </div>
      <div class={`lb-stripe ${endpoint.kind}`} data-testid="lobby-stripe" aria-hidden="true" />

      {trade.node}
      {guide && <PartyGuide onClose={() => setGuide(false)} />}
      {team && inRoom && (
        <TeamCardView data={lobbyCard(room, partyMembers)} stats={false} onClose={() => setTeam(false)} />
      )}

      {waitSecs > 0 && room.phase === 'browsing' && !keypad && !pinFor && (
        <div class="lb-toast lb-wait" data-testid="lobby-wait" role="status" aria-label={`Chờ ${waitSecs} giây`}>
          ⏳ <b data-testid="lobby-wait-secs">{waitSecs}</b>
        </div>
      )}
      {toast && (
        <div class="lb-toast" data-testid="lobby-error" role="status" aria-label={toast === 'full' ? 'Phòng đầy' : undefined}>
          {ERR_TEXT[toast]}
        </div>
      )}

      {room.phase === 'closed' && (
        <div class="lb-center" data-testid="lobby-closed">
          <div class="lb-big">{room.closeReason === 'other' ? '📱↔📱' : '😴'}</div>
          <div class="lb-msg">{room.closeReason === 'other' ? 'Đã vào từ máy khác' : room.closeReason === 'host' ? 'Đội nghỉ rồi' : 'Mất kết nối'}</div>
          <button data-nav data-autofocus class="lb-btn big" data-testid="lobby-closed-ok" onClick={switchWay} aria-label="Xong">
            <Icon atlas="icons_ui" frame="ok" size={24} />
          </button>
        </div>
      )}

      {offline && (
        <div class="lb-center lb-offline" data-testid="lobby-offline" role="status" aria-label={endpoint.kind === 'lan' ? 'Chưa nối được máy chủ. Nhờ bố mẹ bật máy chủ trong nhà.' : 'Chưa nối được Internet.'}>
          <div class="lb-big" aria-hidden="true">📶✖ {KIND_ICON[endpoint.kind]}</div>
          <div class="nc-retry">
            <button data-nav data-autofocus class="lb-btn nc-act" data-testid="lobby-retry" aria-label="Thử lại" onClick={() => s.browse()}>
              <Icon atlas="icons_ui" frame="update" size={24} />
            </button>
            {LAN_ENABLED && (
              <SwitchButton hold={false} big testid="lobby-offline-switch" disabled={!otherOk} onSwitch={switchWay}>
                ⇄ {KIND_ICON[endpoint.kind === 'lan' ? 'internet' : 'lan']}
              </SwitchButton>
            )}
            {onBackToMaze && (
              <button data-nav class="lb-btn nc-act" data-testid="lobby-back-maze" aria-label="Quay lại mê cung" onClick={onBackToMaze}>
                ◀ 🗺️
              </button>
            )}
          </div>
        </div>
      )}
      {!offline && (room.phase === 'connecting' || (room.phase === 'idle' && !toast)) && (
        <div class="lb-center">
          <div class="lb-big">{s.connState === 'reconnecting' || s.connState === 'idle' ? <><Icon atlas="icons_ui" frame="net" size={28} /><Icon atlas="icons_ui" frame="close" size={24} /></> : '⏳'}</div>
          {s.connState !== 'connecting' && (
            <button data-nav class="lb-btn big" data-testid="lobby-retry" onClick={() => s.browse()}>
              <Icon atlas="icons_ui" frame="update" size={24} />
            </button>
          )}
        </div>
      )}

      {room.phase === 'browsing' && !keypad && !creating && !pinFor && (
        <div class="lb-browse">
          <div class="lb-actions">
            <button data-nav data-autofocus class="lb-btn big primary" data-testid="lobby-create" onClick={() => (choose('free'), setCreateLock(false), setCreating(true))}>
              ➕ <span>Tạo phòng</span>
            </button>
            <span class="lb-hosthint" data-testid="lobby-host-hint" role="note" aria-label="Máy cắm sạc, ổn định nên làm chủ phòng">
              🖥📱 🔌
            </span>
            <button data-nav class="lb-btn big" data-testid="lobby-enter-code" disabled={waitSecs > 0} onClick={() => setKeypad(true)}>
              🔑 <span>Vào phòng</span>
            </button>
            {saved && (
              <div class="lb-rejoin" data-testid="lobby-rejoin-box">
                <button data-nav class="lb-btn big warn" data-testid="lobby-rejoin" onClick={() => (app.party ? app.backToVillageOr('title') : s.rejoinSaved())}>
                  ↩ <span>Về đội</span>
                  <Digits code={saved.code} />
                  <span class="lb-saved-icons">{savedPreview(saved)}</span>
                </button>
                <button data-nav class="lb-btn small" data-testid="lobby-giveup" onClick={() => (s.forget(), force((n) => n + 1))} aria-label="Bỏ">
                  <Icon atlas="icons_ui" frame="close" size={20} />
                </button>
              </div>
            )}
          </div>
          <RoomGrid
            app={app}
            rooms={room.rooms}
            onJoin={(r) => {
              if (r.lk) {
                lastPin.current = { code: r.code, sent: false };
                setPin('');
                setPinFor(r.code);
                return;
              }
              lastPin.current = null;
              joinRef.current = s.room;
              s.join(r.code);
            }}
            empty={
              endpoint.kind === 'lan' ? undefined : (
                <div class="lb-rooms lb-net" data-testid="lobby-internet-hint" role="note" aria-label="Nhập mã phòng của bạn bè">
                  <div class="lb-big">🌐 🔑 ➜ 📱📱</div>
                </div>
              )
            }
          />
        </div>
      )}

      {room.phase === 'browsing' && keypad && <Keypad code={code} setCode={setCode} len={len} secs={waitSecs} onCancel={() => (setKeypad(false), setCode(''))} onJoin={(c) => ((lastCode.current = c), (lastPin.current = null), (joinRef.current = s.room), setKeypad(false), s.join(c))} />}

      {room.phase === 'browsing' && creating && (
        <CreateRoom
          lock={createLock}
          setLock={setCreateLock}
          board={{ modes: capModes(app.content.modes, app.partyCap).map((m) => coopFace(m, coopQ)), on: { ...modeFlags(app), coop: !!coopQ }, soon: soonOf(capModes(app.content.modes, app.partyCap)), value: pickId, onPick: (m) => choose(m.id), readAloud }}
          onCancel={() => (choose('free'), setCreating(false))}
          onCreate={(p) => {
            setCreating(false);
            s.create(p);
          }}
        />
      )}

      {room.phase === 'browsing' && pinFor && !keypad && (
        <Keypad
          pin
          code={pin}
          setCode={setPin}
          len={4}
          secs={waitSecs}
          head={
            <span class="lb-pinhead" data-testid="pin-room">
              🔒 <Digits code={pinFor} len={pinFor.length} />
            </span>
          }
          onCancel={() => (setPinFor(null), setPin(''), (lastPin.current = null))}
          onJoin={(p) => {
            lastPin.current = { code: pinFor, sent: true };
            joinRef.current = s.room;
            setPinFor(null);
            setPin('');
            s.join(pinFor, p);
          }}
        />
      )}

      {shownPanel && (
        <RoomPanel
          panel={shownPanel}
          setPanel={setPanel}
          modes={roomModes}
          on={{ ...modeFlags(app), coop: coopShow }}
          modeId={myId}
          onMode={choose}
          regions={[...placeOpts, ...shutMaps]}
          locks={locks}
          soon={soonOf(roomModes)}
          region={coopOn ? coopQ!.region : isLead ? region : (leadRegion ?? '')}
          coopPlaces={coopOn ? coopMaps : undefined}
          coopZoom={(r) => coopFace(capModes(app.content.modes, cap).find((m) => m.id === 'coop')!, coopAt(app.content.coopQuests, r.id))}
          onRegion={setRegion}
          lead={leadMode}
          readAloud={readAloud}
          party={room.members.length}
        />
      )}

      {inRoom && !shownPanel && (
        <div class={`lb-room${slots > 3 ? ' p6' : ''}`}>
          <div class="lb-room-left">
            {!started && (
              <>
                <span class="lb-codehead" aria-hidden="true">
                  Mã phòng 🔑
                </span>
                <Digits code={room.code ?? ''} big len={len} />
                {endpoint.kind === 'internet' && room.code && <ReadCode code={room.code} />}
                {room.waiting ? (
                  <span class="lb-hint lb-waiting" data-testid="lobby-waiting" data-region={room.playRegion ?? ''}>
                    ⏳ <RegionThumb app={app} r={room.playRegion} seat={-1} />
                    <ReturnButton s={s} cls="btn primary lb-return" />
                  </span>
                ) : (
                  <span class="lb-hint">🔑 ➜ 📱📱</span>
                )}
                <RoleHint max={slots} classes={room.members.flatMap((m) => (m.hero ? [m.hero.cls] : []))} />
              </>
            )}
            {started && (
              <div class="lb-started" data-testid="lobby-started">
                <div class="lb-big">🚀</div>
                <div class="lb-okline" data-testid="party-conn">
                  {s.connState === 'open' ? '✓' : <Icon atlas="icons_ui" frame="net" size={20} />} <span data-testid="party-ping">{s.synced ? `${Math.round(s.rtt)} ms` : '…'}</span>
                </div>
              </div>
            )}
          </div>
          <div class={`lb-members${slots > 3 ? ' p6' : ''}`} data-n={slots > 3 ? slots : undefined} data-testid="members">
            {Array.from({ length: slots }, (_, i) => i).map((i) => (
              <MemberRow app={app} nope={nope} noMap={!!app.content.modes.find((x) => x.id === (isLead ? myId : leadPick?.md))?.keep} key={i} row={slots > 3 ? i : null} m={partyMembers.find((m) => m.seat === (started ? (room.party[i] ?? -1) : [...room.members].sort((a, b) => a.seat - b.seat)[i]?.seat))} s={s} started={started} onTrade={!started && room.members.length > 1 ? trade.open : undefined} tradeWhy={trade.block} />
            ))}
          </div>
        </div>
      )}

      {countLeft > 0 && (
        <div class="lb-count" data-testid="lobby-count" role="status" aria-label={`Bắt đầu sau ${countLeft}`}>
          {countLeft}
        </div>
      )}

      {room.phase === 'lobby' && !shownPanel && (
        <div class="lb-bottom lm-fixed">
          {room.me === room.host ? (room.waiting ? null : (
            <>
              <PickButton mode={myMode ? roomModes.find((m) => m.id === myId) : undefined} locked={!!room.count} onClick={() => setPanel('mode')} />
              {/* Ô giữa co giãn, nút trò và 🚀 rộng cố định: đổi trò không xê dịch nút nào (AC-102A-2-8). */}
              <span class="lm-mid">
              {bossStage && <BossDiffChips value={shownDiff} disabled={!!room.count} onPick={setBossDiff} />}
              {storyQ && storyStage && (
                <span class="lb-story" data-testid="lobby-story-target" data-quest={storyQ.id} data-region={storyQ.region} data-no={storyStage.no} data-total={storyStage.total} role="img" aria-label={`Màn ${storyStage.no} trên ${storyStage.total}: ${storyQ.title}`}>
                  <span class={`lb-fthumb`} style={{ borderColor: app.content.regionById.get(storyQ.region)?.gateColor, ...thumb(storyQ.region) }} /> {myMode?.icon} {storyStage.no}/{storyStage.total}
                </span>
              )}
              {(myMode?.region || (coopOn && coopMaps.length > 1)) && <PlaceButton region={app.content.regions.find((r) => r.id === pickRegion)} locked={!!room.count} onClick={() => setPanel('place')} />}
              </span>
              <button data-nav class={`lb-btn big primary lb-go${nope ? ' nope' : ''}`} data-testid="lobby-start" data-alone={s.canStart ? '0' : '1'} data-autofocus aria-disabled={!s.canStart || startLocked} aria-label={!s.canStart ? 'Bắt đầu: cần thêm bạn' : startLocked ? 'Bắt đầu: có bạn chưa vào được' : 'Bắt đầu cho cả đội'} onClick={startParty}>
                🚀 <span>Bắt đầu</span>
                {(!s.canStart || startLocked) && <i class="lb-need">{s.canStart ? '🔒' : '👤+'}</i>}
              </button>
            </>
          )) : (
            // AC-102A-4-3: bé chờ ván kế vẫn thấy thẻ trò của ván đang chơi (bản đồ đã nằm cạnh ⏳ bên trái).
            <FollowBar
              mode={leadPick ? (leadMode ?? null) : undefined}
              story={!!storyQ}
              stage={room.waiting ? null : storyStage}
              region={lead}
              regionId={room.waiting ? undefined : leadRegion}
              onZoom={() => setPanel('zoom')}
              onNope={() => nudge('Chờ đội trưởng chọn nhé.')}
              onUnknown={() => nudge('Cách chơi mới, con cần cập nhật game.')}
            >
              {bossStage && !room.waiting && <BossDiffChips value={shownDiff} disabled />}
            </FollowBar>
          )}
        </div>
      )}
    </div>
  );
}
