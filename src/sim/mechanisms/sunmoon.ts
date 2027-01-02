// Vùng 5 · Lâu Đài Nhật Nguyệt: đĩa Nhật/Nguyệt đổi pha (E), cửa nhật mở ban ngày-đĩa, cửa nguyệt mở ở pha nguyệt (Docs/product/M4-REGIONS.md mục 5).
// Cửa đóng/mở theo pha đĩa — KHÔNG theo đồng hồ ngày đêm. Hai phía mỗi cửa đều có đĩa nên không bao giờ kẹt; cửa không đóng đè lên người/quái.
import { Grid, Tile } from '../grid';
import type { Spawn } from '../level';
import { center, type World } from '../world';
import { registerMechanism, type MechanismInstance } from './registry';

export const SUNMOON_ID = 'sunmoon';
const TOGGLE_COOLDOWN_MS = 1500;
export type SunMoon = 'sun' | 'moon';

export interface SunMoonInstance extends MechanismInstance {
  phase: SunMoon;
  doors: { tx: number; ty: number; when: SunMoon; closed: boolean }[];
  /** K-260101-46: đĩa chủ phòng đang chỉ (chỉ số trong các `pdisk`, -1 = không chỉ) — phụ thuộc chỗ đội đã đi qua nên máy khách không tự tính được. */
  hint: number | null;
  /** Lúc đổi pha gần nhất (giờ sim), cho thời gian chờ của chỉ dẫn. */
  toggledAt: number | null;
}

registerMechanism({
  id: SUNMOON_ID,
  kinds: ['pdoor', 'pdisk'],
  create(_w: World, spawns): SunMoonInstance {
    const doors = spawns
      .filter((s) => s.kind === 'pdoor')
      .map((s) => ({ tx: s.tx, ty: s.ty, when: (s.data?.when === 'moon' ? 'moon' : 'sun') as SunMoon, closed: false }));
    const disks = spawns.filter((s) => s.kind === 'pdisk');
    let lastToggle = -1e9;
    let blocked = false;
    let cacheToggle = -2;
    let everSeen: Uint8Array | null = null;
    let bestDisk: (typeof disks)[number] | null = null;
    /** Đổi pha có giúp đi tiếp không (cho `goals`). Không đổi màn. */
    const analyse = (w: World) => {
      // Có lối tới đích (lối thoát) không? Chỉ để bot/gợi ý biết lúc nào cần đổi pha.
      // Phân tích lối đi (gợi ý/bot) tính từ bé dẫn đầu = bé đầu tiên trong `targetPool` (một mình: anh hùng duy nhất).
      const lead = w.targetPool[0]!;
      const seen = reach(w, { tx: Grid.tileOf(lead.pos.x), ty: Grid.tileOf(lead.pos.y) }, null, doors);
      everSeen ??= new Uint8Array(seen.length);
      for (let i = 0; i < seen.length; i++) if (seen[i]) everSeen[i] = 1;
      const at = (t: { tx: number; ty: number }) => seen[t.ty * w.grid.w + t.tx] === 1;
      // Việc cần làm trong màn (chìa, cửa khóa khi có chìa, rương, vật nhiệm vụ, quái canh nhiệm vụ) + lối thoát.
      const todo: { tx: number; ty: number }[] = [
        ...w.keysOnGround,
        ...(w.partyKeys > 0 ? w.doors.filter((d) => w.grid.get(d.tx, d.ty) === Tile.Door) : []),
        ...w.chests.filter((c) => !c.opened && !c.hidden).map((c) => c.spawn),
        ...w.level.spawns.filter(
          (s) =>
            s.questId &&
            s.kind !== 'enemy' &&
            s.kind !== 'cart' && // chỗ xe xuất phát không phải việc cần làm
            s.kind !== 'stop' && // điểm dừng là việc của xe (xe phải tới được — xem `cart` bên dưới)
            !w.questDone.has(s.id) &&
            !w.stageLockedFor(s) &&
            !w.chests.some((c) => c.spawn === s && (c.hidden || c.opened)), // rương kho báu còn ẩn chưa làm được
        ),
        ...w.enemies
          .filter((e) => e.alive && e.questId && !w.stageLockedFor({ questId: e.questId } as Spawn))
          .map((e) => ({ tx: Grid.tileOf(e.pos.x), ty: Grid.tileOf(e.pos.y) })),
      ];
      // Xe hộ tống đang chờ: chỉ là đích cần có đường tới (không phải "việc làm ngay").
      const cart =
        w.cart && w.quests.some((q) => q.templateId === 'st_escort' && q.progress < q.target && !w.stageLocked(q))
          ? [{ tx: Grid.tileOf(w.cart.pos.x), ty: Grid.tileOf(w.cart.pos.y) }]
          : [];
      const targets = [...todo, ...cart, ...w.exits];
      // Còn việc làm được ngay → chưa cần đổi pha (đi làm trước, rồi mới tính chuyện đổi pha).
      const workNow = todo.some(at);
      blocked = !workNow && targets.some((t) => !at(t));
      // Chưa có đĩa nào giúp được (vd. lúc tính bé còn ở góc kín sau cửa ánh sáng) → tính lại mỗi lần kiểm, không giữ kết quả rỗng.
      if (blocked && (cacheToggle !== lastToggle || !bestDisk || !at(bestDisk))) {
        cacheToggle = lastToggle;
        const next: SunMoon = inst.phase === 'sun' ? 'moon' : 'sun';
        bestDisk = null;
        let best = 0;
        for (const d of disks) {
          if (!at(d)) continue;
          const r = reach(w, d, next, doors);
          // Điểm: đích mới tới được (nặng) + số ô CHƯA TỪNG tới (để đi tiếp qua chuỗi cửa nhiều bước, không quay đi quay lại).
          let score = targets.filter((t) => !at(t) && r[t.ty * w.grid.w + t.tx] === 1).length * 1e6;
          for (let i = 0; i < r.length; i++) if (r[i] && !everSeen[i]) score++;
          if (score > best) {
            best = score;
            bestDisk = d;
          }
        }
      } else if (!blocked) bestDisk = null;
    };
    // Chỉ máy khách dùng (xem `netRefresh`).
    let seenPhase: SunMoon = 'sun';
    let seenSlot = -1;
    const inst: SunMoonInstance = {
      phase: 'sun',
      doors,
      hint: null,
      toggledAt: null,
      update(w: World) {
        let changed = false;
        for (const d of doors) {
          const want = d.when !== inst.phase;
          if (want === d.closed) continue;
          if (want) {
            const c = center(d);
            const busy =
              w.heroes.some((h) => Math.hypot(h.pos.x - c.x, h.pos.y - c.y) < 56) ||
              w.enemies.some((e) => e.alive && Math.hypot(e.pos.x - c.x, e.pos.y - c.y) < 48) ||
              (w.cart && Math.hypot(w.cart.pos.x - c.x, w.cart.pos.y - c.y) < 56);
            if (busy) continue;
          }
          d.closed = want;
          w.grid.set(d.tx, d.ty, want ? Tile.Wall : Tile.Floor);
          changed = true;
        }
        if (changed) {
          w.refreshFlow(true);
          w.vision.bakeStatic();
        }
        if (w.tick % 20 === 0) {
          analyse(w);
          inst.hint = blocked && bestDisk ? disks.indexOf(bestDisk) : -1;
        }
      },
      netRefresh(w: World) {
        if (inst.phase !== seenPhase) {
          seenPhase = inst.phase;
          lastToggle = w.time;
        }
        const slot = Math.floor(w.tick / 20);
        if (slot !== seenSlot) {
          seenSlot = slot;
          analyse(w);
        }
        // Chủ phòng bản cũ không gửi (null) → giữ kết quả tự tính.
        if (inst.hint !== null) {
          bestDisk = disks[inst.hint] ?? null;
          blocked = !!bestDisk;
        }
        if (inst.toggledAt !== null) lastToggle = inst.toggledAt;
        cacheToggle = lastToggle; // lên chủ phòng thì giữ đĩa đang chỉ
      },
      interact(w: World, near) {
        const d = disks.find(near);
        if (!d || otherNear(w, near)) return false; // cửa khóa / rương / lối thoát ở gần được ưu tiên
        if (w.time - lastToggle < TOGGLE_COOLDOWN_MS) return true; // chống bấm dồn (cửa cần thời gian đổi)
        lastToggle = inst.toggledAt = w.time;
        inst.phase = inst.phase === 'sun' ? 'moon' : 'sun';
        w.emit({ type: 'bossFx', fx: 'disk', x: center(d).x, y: center(d).y, radius: inst.phase === 'sun' ? 1 : 0 });
        return true;
      },
      nearby(w: World, near) {
        const d = disks.find(near);
        return d && !otherNear(w, near) ? { kind: 'pdisk', spawn: d } : null;
      },
      goals(w: World) {
        return blocked && bestDisk && w.time - lastToggle >= TOGGLE_COOLDOWN_MS * 2
          ? [bestDisk].map((d) => ({ tx: d.tx, ty: d.ty, label: 'Đĩa Nhật/Nguyệt', interact: true }))
          : [];
      },
      snapshot: () => inst.phase,
      restore(_w: World, data: unknown) {
        if (data === 'moon') inst.phase = 'moon';
      },
    };
    return inst;
  },
});

/** Có vật tương tác khác (cửa khóa, rương, lối thoát, vật nhiệm vụ) trong tầm — ưu tiên chúng, tránh bấm nhầm đĩa. */
function otherNear(w: World, near: (s: Spawn) => boolean): boolean {
  return (
    w.doors.some((d) => w.grid.get(d.tx, d.ty) === Tile.Door && near(d)) ||
    w.chests.some((c) => !c.opened && !c.hidden && near(c.spawn)) ||
    w.exits.some(near) ||
    // Vật nhiệm vụ cần E (trạm, dấu hiệu, đèn, lồng…) ở gần → ưu tiên, không đổi pha nhầm.
    w.level.spawns.some((s) => s.questId && s.kind !== 'enemy' && s.kind !== 'cart' && !w.questDone.has(s.id) && near(s))
  );
}

/** Các ô tới được từ ô `from`. `phase` null = theo trạng thái cửa hiện tại; ngược lại giả định đã đổi sang pha đó (cửa khóa chìa tính là qua được). */
function reach(
  w: World,
  from: { tx: number; ty: number },
  phase: SunMoon | null,
  doors: SunMoonInstance['doors'],
): Uint8Array {
  const g = w.grid;
  const seen = new Uint8Array(g.w * g.h);
  const door = new Map(doors.map((d) => [d.ty * g.w + d.tx, d]));
  const q = [from.ty * g.w + from.tx];
  seen[q[0]!] = 1;
  for (let h = 0; h < q.length; h++) {
    const cur = q[h]!;
    const x = cur % g.w;
    const y = (cur - x) / g.w;
    for (const [dx, dy] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ] as const) {
      const nx = x + dx;
      const ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= g.w || ny >= g.h) continue;
      const ni = ny * g.w + nx;
      if (seen[ni]) continue;
      const pd = door.get(ni);
      if (!pd && g.get(nx, ny) === Tile.Door) {
        seen[ni] = 1; // chạm tới mặt cửa khóa chìa nhưng không đi xuyên (cần chìa)
        continue;
      }
      const blocked = pd ? (phase === null ? pd.closed : pd.when !== phase) : g.isSolid(nx, ny);
      if (blocked) continue;
      seen[ni] = 1;
      q.push(ni);
    }
  }
  return seen;
}
