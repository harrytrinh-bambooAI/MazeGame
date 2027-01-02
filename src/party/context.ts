// Ván chơi chung đang diễn ra, giữ ở App (`app.party`): phiên LAN + dây nối host/client. MazeScene đọc để biết đang chơi một mình hay cùng bạn.
// Chuyển quyền chủ phòng (relay gửi `host`): client được chọn dựng World chuẩn từ ảnh gần nhất và thành host; host cũ nối lại thì thành client.
import { RSEAT_FLAG } from '@/net/protocol';
import type { LanSession } from '@/net/session';
import type { SeatSummary } from '@/net/protocol';
import { lookSeat } from '@/domain/seatColors';
import { World } from '@/sim/world';
import { ClientLink, HostLink, partyInfoFromSession, type LinkClock, type PartyInfo, type PartyLink } from './link';
import { seatFromBase, seatFromSummary } from './summary';
import { EmoteBoard } from './emote';
import { TeamTally, type TeamCardData } from './teamCard';
import { doneStories, StoryOnce } from './storyOnce';
import { RewardLog } from './rewardLog';
import type { SimEvent } from '@/sim/types';

/** Giữa ván: máy tự nối lại bằng đúng thời gian relay giữ chỗ (máy rớt lâu — kể cả host cũ — vẫn tự về đội). */
export const IN_GAME_RECONNECT_MS = 150_000;

/** `next` = phòng đã sang ván khác mà máy này còn ở ván cũ (lỡ tin kết thúc): vào ván mới. */
export type PartyEnd = 'win' | 'quit' | 'closed' | 'next';

/** K-199: phòng đã về sảnh mà chưa nghe kết quả → chờ chủ phòng gửi bù chừng này rồi mới «đội nghỉ»; chủ đang đứt thì chờ tiếp tới trần. */
export const RESULT_WAIT_MS = 3000;
export const RESULT_WAIT_MAX_MS = 21_000;

export class PartyContext {
  info: PartyInfo;
  link: PartyLink;
  /** Tóm tắt đầy đủ theo chỗ trong sim (host cần; client giữ để dựng lại khi được chuyển quyền). */
  sums: readonly (SeatSummary | undefined)[];
  private closed = false;
  /** Ván xong (thắng / host thoát): phòng còn → phiên đã về sảnh cùng bản đồ, giữ kết nối để vào ván kế (xem `close(true)`). */
  returned = false;
  /** Dây nối đã báo kết thúc (đang về sảnh) — onRoom không báo thêm lần nữa. */
  private ending = false;
  /** Đã từ chối làm chủ phòng (không dựng lại được) — chờ relay chọn bạn khác, không từ chối lặp. */
  private declined = false;
  private endFns = new Set<(why: PartyEnd) => void>();
  private roleFns = new Set<(role: 'host' | 'client', ok: boolean) => void>();
  private offRoom: () => void;
  private resultTimer: ReturnType<typeof setTimeout> | null = null;
  /** Số lần đổi vai trong ván (đo/test). */
  roleChanges = 0;
  /** Emote của đội (US-PARTY-19): ngoài sim. */
  readonly emotes: EmoteBoard;
  /** Số liệu ván theo chỗ cho Thẻ Đội (dây nối đếm từ sự kiện mạng, K-260101-16). */
  readonly tally = new TeamTally();
  /** TECH-103 N3: nhiệm vụ nào máy này đã nhận tín hiệu xong. */
  private readonly stories = new StoryOnce();
  private readonly rewards = new RewardLog();
  private lastEmoteId: number;

  constructor(
    readonly session: LanSession,
    info: PartyInfo,
    sums: readonly (SeatSummary | undefined)[],
    /** Đồng hồ cho dây nối (test truyền đồng hồ giả). */
    private readonly clock?: LinkClock,
  ) {
    this.info = info;
    this.sums = sums;
    this.link = this.wire(info.isHost ? new HostLink(session, info, sums, clock) : new ClientLink(session, info, clock));
    void this.lookParty; // nhớ ghế từ đầu ván
    this.emotes = new EmoteBoard(info.party, info.mySeat);
    this.lastEmoteId = session.room.emote?.id ?? 0;
    this.offRoom = session.subscribe(() => this.onRoom());
    session.conn.setGraceMs(IN_GAME_RECONNECT_MS);
  }

  /** Ghế phòng đã thấy ở từng chỗ sim: bé đã rời hẳn (`party[i]` = -1) vẫn giữ màu, số. */
  private looks: number[] = [];

  /**
   * Ghế phòng của từng chỗ sim, để tra màu, số (`lookSeat`). Có máy bản cũ (thiếu cờ `rseat`) thì rỗng = theo chỗ sim, để mọi máy tô giống nhau.
   * Chỗ bé đã rời mà số đó đã cấp cho bé khác (hoặc máy này chưa từng thấy bé đó) → số trống nhỏ nhất.
   */
  get lookParty(): readonly number[] {
    const { me, members } = this.session.room;
    const party = this.info.party;
    // K-260101-369: bạn đang vắng mà trang này chưa nghe chào (`f` chưa có) thì chưa coi là máy cũ, kẻo chủ mới tô màu khác cả đội.
    const old = (s: number) => {
      const m = members.find((x) => x.seat === s);
      return !m || (!!m.f && !m.f.includes(RSEAT_FLAG));
    };
    if (party.some((s) => s >= 0 && s !== me && old(s))) return [];
    party.forEach((ls, i) => {
      if (ls >= 0) this.looks[i] = ls;
    });
    const used = new Set(party.filter((s) => s >= 0));
    return party.map((ls, i) => {
      if (ls >= 0) return ls;
      let s = this.looks[i];
      if (s === undefined || used.has(s)) for (s = 0; used.has(s); s++);
      used.add(s);
      return s;
    });
  }

  /** C9: ván một ghế (bé chơi một mình). */
  get solo(): boolean {
    return this.session.solo;
  }

  private now() {
    return (this.clock ?? { now: () => performance.now() }).now();
  }

  /** Bé bấm một emote: false nếu còn hồi chiêu (2 s). */
  sendEmote(e: number): boolean {
    if (this.closed || !this.emotes.send(e, this.now())) return false;
    this.session.emote(e);
    return true;
  }

  /** Ping (ms) của bé ở chỗ sim `seat`: mình = đo trực tiếp, bạn = số họ phát (vắng = máy cũ). */
  pingOf(seat: number): number | undefined {
    const ls = this.info.party[seat];
    if (ls === undefined) return undefined;
    if (ls === this.session.room.me) return this.session.synced ? Math.round(this.session.rtt) : undefined;
    return this.session.room.members.find((m) => m.seat === ls)?.ping;
  }

  /** Thẻ Đội của ván (hồ sơ lúc bắt đầu + số liệu đã đếm). */
  teamCard(): TeamCardData {
    const look = this.lookParty;
    const card = this.tally.card(this.info.profiles);
    const party = [...this.info.party];
    // PD-966/967: số của bé đã rời được cấp cho bé mới thì thẻ hiện bé mới.
    const reused = (i: number) => (party[i] ?? 0) < 0 && this.looks[i] !== undefined && party.includes(this.looks[i]!);
    return { ...card, party, heroes: card.heroes.filter((h) => !reused(h.seat)).map((h) => ({ ...h, no: lookSeat(look, h.seat) })) };
  }

  get isHost() {
    return this.link.role === 'host';
  }
  get mySeat() {
    return this.info.mySeat;
  }
  get host(): HostLink | null {
    return this.link.role === 'host' ? (this.link as HostLink) : null;
  }
  get client(): ClientLink | null {
    return this.link.role === 'client' ? (this.link as ClientLink) : null;
  }

  /** Ván kết thúc (dây nối nào đang dùng cũng báo về đây — kể cả sau khi đổi vai). */
  onEnd(fn: (why: PartyEnd) => void): () => void {
    this.endFns.add(fn);
    // K-260101-307 V-4: ván kết thúc khi màn còn đang tải → báo ngay sau khi màn đăng ký xong (sau thưởng đang xếp hàng).
    const over = this.over;
    if (over) queueMicrotask(() => (this.grantStories(), this.endFns.has(fn) && fn(over)));
    return () => this.endFns.delete(fn);
  }
  /** Máy này vừa đổi vai (chuyển quyền chủ phòng). `ok` = false: không dựng lại được, ván kết thúc. */
  onRole(fn: (role: 'host' | 'client', ok: boolean) => void): () => void {
    this.roleFns.add(fn);
    return () => this.roleFns.delete(fn);
  }

  private storyFns = new Set<(id: string) => void>();
  /** Chuyện cần trao ngoài sự kiện từng khung (ván đã đóng, vừa lên chủ). */
  onStory(fn: (id: string) => void): () => void {
    this.storyFns.add(fn);
    return () => this.storyFns.delete(fn);
  }
  private rewardFns = new Set<(e: SimEvent) => void>();
  /** TECH-103: thưởng gửi bù phải trao ngoài khung hình (ván đóng, vừa lên chủ). */
  onReward(fn: (e: SimEvent) => void): () => void {
    this.rewardFns.add(fn);
    return () => this.rewardFns.delete(fn);
  }
  private grantStories() {
    // Chưa ai nghe thì để nguyên trong hàng đợi, đừng lấy ra.
    if (this.rewardFns.size) for (const e of this.rewards.take()) for (const f of [...this.rewardFns]) f(e);
    if (this.storyFns.size) for (const id of this.stories.take()) for (const f of [...this.storyFns]) f(id);
  }
  private over: PartyEnd | null = null;
  private emitEnd(why: PartyEnd) {
    if (!this.endFns.size) this.over = why;
    for (const f of [...this.endFns]) f(why);
  }

  private wire<L extends PartyLink>(link: L): L {
    (link as unknown as HostLink | ClientLink).tally = this.tally;
    (link as unknown as HostLink | ClientLink).stories = this.stories;
    (link as unknown as HostLink | ClientLink).rewards = this.rewards;
    link.onEnd((why) => {
      if (link !== this.link) return;
      this.ending = true;
      this.grantStories();
      if (why !== 'closed') this.returned = this.session.backToLobby();
      this.emitEnd(why);
    });
    return link;
  }

  private onRoom() {
    if (this.closed) return;
    const r = this.session.room;
    if (r.emote && r.emote.id !== this.lastEmoteId) {
      this.lastEmoteId = r.emote.id;
      this.emotes.receive(r.emote.seat, r.emote.e, this.now());
    }
    if (r.phase === 'lobby' && !this.returned && !this.ending) {
      // Phòng đã về sảnh trong khi máy này còn tưởng đang chơi (rớt mạng lúc ván kết thúc / chủ phòng đổi sang bé chờ): coi như ván nghỉ, giữ phòng.
      // K-199: chủ phòng bản này gửi bù kết quả ngay khi mình nối lại → chờ một chút, kẻo bé thật sự thắng mà mất thưởng.
      // K-260101-307 V-3: chủ vừa rời (relay đang chọn chủ mới), mình vừa lên chủ, hay vừa nối lại chưa có lời chào (`f` trống) → cũng chờ bạn giữ sổ gửi.
      const may = (m: (typeof r.members)[number]) => !m.f || m.f.includes(RSEAT_FLAG);
      const h = r.members.find((m) => m.seat === r.host);
      const wait = r.host === r.me ? r.members.some((m) => m.seat !== r.me && may(m)) : !h || may(h);
      if (this.link.role === 'client' && wait) this.awaitResult(0);
      else this.quitToLobby();
      return;
    }
    if (r.phase !== 'started') return;
    // K-199 L-2: lệnh Bắt đầu mang mê cung / hạt giống khác = cả đội đã sang ván mới.
    const now = r.startInfo;
    if (now && (now.level !== this.info.start.level || now.seed !== this.info.start.seed)) {
      if (!this.ending) {
        this.returned = this.ending = true; // giữ phòng, KHÔNG `backToLobby` (sẽ xoá ván mới vừa nhận)
        this.emitEnd('next');
      }
      return;
    }
    // Khách nhớ tóm tắt của bạn vào giữa ván khi bạn còn trong phòng (bạn rời rồi vẫn cần để xét máy cũ lúc đổi chủ).
    if (this.link.role === 'client') this.sums = this.freshSums();
    // Máy tải lại có thể nhận lời chào của bạn sau lệnh Bắt đầu: bù hồ sơ còn trống cho Thẻ Đội (K-260101-16).
    // G2: chỗ đã thay: máy lỡ tin còn giữ hồ sơ bé cũ dưới cùng số ghế → lấy theo lời chào mới nhất.
    this.info.party.forEach((ls, i) => {
      const hero = r.members.find((m) => m.seat === ls)?.hero ?? null;
      if (hero && (r.swaps?.[i] || !this.info.profiles[i])) this.info.profiles[i] = hero;
    });
    const amHost = r.me === r.host;
    if (!amHost) this.declined = false;
    if (this.declined) return;
    if (amHost && this.link.role === 'client') this.promote();
    else if (!amHost && this.link.role === 'host' && this.session.connState === 'open') this.demote();
  }

  private quitToLobby() {
    this.returned = this.ending = true;
    this.emitEnd('quit');
  }

  private awaitResult(waited: number) {
    if (this.resultTimer) return;
    this.resultTimer = setTimeout(() => {
      this.resultTimer = null;
      const r = this.session.room;
      if (this.closed || this.ending || r.phase !== 'lobby') return;
      const t = waited + RESULT_WAIT_MS;
      if (t < RESULT_WAIT_MAX_MS && r.members.find((m) => m.seat === r.host)?.away) this.awaitResult(t);
      else this.quitToLobby();
    }, RESULT_WAIT_MS);
  }

  /** Tóm tắt mới nhất của từng chỗ (hello của mỗi bạn mang tóm tắt; bạn đã rời thì dùng bản lúc bắt đầu). */
  private freshSums(): (SeatSummary | undefined)[] {
    const r = this.session.room;
    return this.info.party.map((ls, i) => r.members.find((m) => m.seat === ls)?.sum ?? this.sums[i]);
  }

  /**
   * Relay chọn máy này làm chủ phòng: World phản chiếu → World chuẩn, rồi chạy HostLink.
   * Không dựng được (chưa có ảnh, hoặc ảnh có thể cũ) → `decline`: relay chọn bạn kế tiếp; không còn ai thì relay đóng phòng → "đội nghỉ".
   */
  private promote() {
    const c = this.link as ClientLink;
    const sums = this.freshSums();
    const t = c.takeOver(sums.map((s) => (s ? seatFromSummary(s) : undefined)), sums);
    this.roleChanges++;
    if (!t) {
      this.declined = true;
      this.session.decline();
      for (const f of [...this.roleFns]) f('host', false);
      return;
    }
    // N3: đọc trước khi đóng dây khách; chủ mới không phát lại `storyComplete`.
    const fromStart = c.fromStart();
    this.stories.pending(c.pendingEvents());
    this.rewards.pending(c.pendingEvents());
    this.stories.later(doneStories(t.world.quests), fromStart);
    c.close();
    this.sums = sums;
    // K-756: atk / def / tốc không đi theo ảnh mạng (phản chiếu còn giữ số lúc vào ván) → lấy từ tóm tắt ghế mới nhất; máu / mana giữ theo ảnh, chỉ kẹp trần.
    for (const h of t.world.heroes) {
      const st = sums[h.seat]?.stats;
      if (!st) continue;
      Object.assign(h, { atk: st['atk'], def: st['def'], speed: st['speed'], maxHp: st['hp'], maxMana: st['mana'] });
      h.hp = Math.min(h.hp, h.maxHp);
      h.mana = Math.min(h.mana, h.maxMana);
    }
    this.info.party.forEach((ls, seat) => {
      if (ls < 0) t.world.retireSeat(seat); // TECH-101 T5: chủ mới đếm số bé còn lại từ các ghế −1, trước khi tính lại quái
    });
    // K-101 B-2: ván đã thay chỗ = đã có bé rời; bé vào sau chỗ đó không tự thấy, không còn quái sống thì `ea` cũng không báo.
    if (this.session.room.swaps) t.world.markWeakened();
    t.world.rebuildCreep(t.enemyMaxHp); // K-739: sau khi có đủ kit (basicMul) + chỉ số; K-909: quái có sẵn giữ máu tối đa của chủ cũ
    this.info = { ...this.info, isHost: true };
    const h = new HostLink(this.session, this.info, sums, this.clock);
    this.link = this.wire(h);
    h.attach(t.world, t.base);
    this.grantStories();
    for (const f of [...this.roleFns]) f('host', true);
  }

  /** Máy này (host cũ) nối lại sau khi đã chuyển quyền: World đang có thành World phản chiếu, nền lấy từ một World dựng mới. */
  private demote() {
    const h = this.link as HostLink;
    const w = h.attached;
    h.close();
    this.roleChanges++;
    this.info = { ...this.info, isHost: false };
    const c = new ClientLink(this.session, this.info, this.clock);
    this.link = this.wire(c);
    // Nền phải dựng như World của khách (cùng cờ: `creepLive`, `buffDrops`…, ghế cơ bản, không cỗ máy): ảnh bỏ phần còn nguyên như nền, thiếu một cờ là máu quái / boss sai (K-251231-969).
    w?.clearPending(); // K-251231-990: vạch báo, tường, vùng chậm của lúc làm chủ — ảnh mạng không mang, giữ là đứng mãi
    if (w) c.attach(w, new World(w.level, w.content, { ...w.opts, party: this.info.start.seats.slice(0, w.opts.party!.length).map(seatFromBase), engines: undefined }));
    for (const f of [...this.roleFns]) f('client', true);
  }

  /**
   * Rời ván: ngắt dây nối và thoát phòng (host rời = đóng phòng).
   * `keepRoom` + ván đã xong (`returned`): chỉ ngắt dây nối, phiên ở lại phòng (sảnh) cho App giao lại cho sảnh.
   */
  close(keepRoom = false) {
    if (this.closed) return;
    this.closed = true;
    if (this.resultTimer) clearTimeout(this.resultTimer);
    this.offRoom();
    this.link.close();
    if (keepRoom && this.returned) return;
    this.session.leave();
    this.session.forget();
  }
}

/** Dựng ngữ cảnh ván từ phiên đã `started` (có `g`); null nếu chưa đủ thông tin. */
export function createPartyContext(session: LanSession): PartyContext | null {
  const info = partyInfoFromSession(session);
  if (!info) return null;
  const sums = info.party.map((ls) => session.room.members.find((m) => m.seat === ls)?.sum);
  return new PartyContext(session, info, sums);
}
