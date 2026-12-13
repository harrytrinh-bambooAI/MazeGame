// Bộ sinh mê cung theo seed (E5). Ý tưởng: lưới ô lớn (mỗi ô 5×5 nền + tường 1) → cây khung ngẫu nhiên
// ("growing tree": nửa DFS hành lang dài, nửa nhánh) → tuyến chính từ xuất phát tới ô xa nhất → đặt cửa khóa
// trên tuyến chính chia chặng → thêm vòng nối CHỈ trong cùng chặng (không lách qua cửa) → phòng rộng, chướng ngại,
// chìa ở ngõ cụt của chặng trước cửa, rương ở ngõ cụt, quái, bẫy, điểm an toàn đầu mỗi chặng.
// Kết quả luôn qua validateLevel; sai thì sinh lại với seed phụ (không bao giờ trả màn không giải được).
import './regions';
import { Rng } from '@/core/rng';
import { Grid, Tile } from '../grid';
import type { LevelDef, Spawn, SpawnKind } from '../level';
import { validateLevel, type ValidationReport } from '../validate';
import { questLogic, type QuestPlan } from '../quests';
import type { MazeGenParams } from './params';
import { mazeDecorator, type MazeCtx } from './decorate';

export interface MazeGenOptions {
  id: string;
  regionId: string;
  seed: string;
  /** Cấp quái của màn (đã kẹp vào khoảng vùng). */
  level: number;
  params: MazeGenParams;
  /** Nhiệm vụ phụ cần đặt vật thể (Input 11.1: 1–3 nhiệm vụ phụ mỗi maze). */
  quests?: QuestPlan[];
  /** Độ khó của màn (vắng = độ khó cao nhất trong `quests`, không có = Trung bình). */
  difficulty?: 'medium' | 'hard' | 'very_hard';
  /** Hàng `combat.partyScale[n]` (kích thước, mật độ quái/bẫy, bề rộng lối nối). Vắng = một mình (mọi hệ số 1). */
  party?: MazeParty;
}

/** Phần của `partyScale` mà bộ sinh dùng. */
export interface MazeParty {
  enemyCountMul: number;
  groupSizeAdd: number;
  guardCountMul: number;
  enemyCapLevel: number | null;
  hazardRateMul: number;
  trapChanceMul: number;
  mazeSizeMul: number;
  cellSizeAdd: number;
  corridorWidthMin: number;
  mergeChanceMul: number;
}

export interface MazeMetrics {
  width: number;
  cells: number;
  /** Số ô lớn trên tuyến chính. */
  mainPathCells: number;
  /** Độ dài đường ngắn nhất xuất phát → lối thoát (ô) khi mọi cửa mở. */
  pathToExit: number;
  deadEnds: number;
  junctions: number;
  loops: number;
  locks: number;
  chests: number;
  enemies: number;
  attempts: number;
}

export interface GeneratedMaze {
  level: LevelDef;
  metrics: MazeMetrics;
  report: ValidationReport;
}

type Cell = number; // chỉ số = cy * cols + cx
const DIRS = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
] as const;

/** Mẫu chướng ngại trong 3×3 giữa ô (toạ độ cục bộ 1..3) — luôn chừa vòng ngoài để các lối nối thông nhau. */
const OBSTACLES: [number, number][][] = [
  [[2, 2]],
  [
    [1, 1],
    [3, 3],
  ],
  [
    [1, 3],
    [3, 1],
  ],
  [
    [1, 1],
    [1, 3],
    [3, 1],
    [3, 3],
  ],
  [
    [2, 1],
    [2, 2],
    [2, 3],
  ],
  [
    [1, 2],
    [2, 2],
    [3, 2],
  ],
];

export function generateMaze(opts: MazeGenOptions): GeneratedMaze {
  let lastErrors: string[] = [];
  for (let attempt = 0; attempt < 8; attempt++) {
    const g = tryGenerate(opts, attempt === 0 ? opts.seed : `${opts.seed}:r${attempt}`);
    g.metrics.attempts = attempt + 1;
    if (g.report.ok) return g;
    lastErrors = g.report.errors;
  }
  throw new Error(`Không sinh được mê cung hợp lệ cho seed ${opts.seed}: ${lastErrors.join('; ')}`);
}

function tryGenerate(opts: MazeGenOptions, seed: string): GeneratedMaze {
  const p = opts.params;
  const rng = new Rng(seed);
  const party = opts.party;
  const S = p.cellSize + (party?.cellSizeAdd ?? 0);
  const size = party ? Math.round(p.size * party.mazeSizeMul) : p.size;
  const cols = Math.max(3, Math.round((size - 1) / S));
  const rows = cols;
  const W = cols * S + 1;
  const H = rows * S + 1;
  const n = cols * rows;
  const cx = (c: Cell) => c % cols;
  const cy = (c: Cell) => Math.floor(c / cols);
  const neighbors = (c: Cell): Cell[] =>
    DIRS.map(([dx, dy]) => [cx(c) + dx, cy(c) + dy] as const)
      .filter(([x, y]) => x >= 0 && y >= 0 && x < cols && y < rows)
      .map(([x, y]) => y * cols + x);
  const edgeKey = (a: Cell, b: Cell) => (a < b ? `${a}-${b}` : `${b}-${a}`);

  // 1. Cây khung "growing tree".
  const adj: Set<Cell>[] = Array.from({ length: n }, () => new Set());
  const borderCells = Array.from({ length: n }, (_, i) => i).filter((c) => cx(c) === 0 || cy(c) === 0 || cx(c) === cols - 1 || cy(c) === rows - 1);
  const start = rng.pick(borderCells);
  const visited = new Uint8Array(n);
  const active: Cell[] = [start];
  visited[start] = 1;
  while (active.length) {
    const idx = rng.chance(0.65) ? active.length - 1 : rng.int(0, active.length - 1);
    const c = active[idx]!;
    const free = neighbors(c).filter((nb) => !visited[nb]);
    if (!free.length) {
      active.splice(idx, 1);
      continue;
    }
    const nb = rng.pick(free);
    adj[c]!.add(nb);
    adj[nb]!.add(c);
    visited[nb] = 1;
    active.push(nb);
  }

  // 2. Tuyến chính: tới ô xa nhất trên cây.
  const treeBfs = (from: Cell, block?: Set<string>) => {
    const dist = new Int32Array(n).fill(-1);
    const prev = new Int32Array(n).fill(-1);
    const q = [from];
    dist[from] = 0;
    for (let h = 0; h < q.length; h++) {
      const c = q[h]!;
      for (const nb of adj[c]!) {
        if (dist[nb] !== -1 || block?.has(edgeKey(c, nb))) continue;
        dist[nb] = dist[c]! + 1;
        prev[nb] = c;
        q.push(nb);
      }
    }
    return { dist, prev };
  };
  const { dist: d0, prev: p0 } = treeBfs(start);
  let exit = start;
  for (let c = 0; c < n; c++) if (d0[c]! > d0[exit]!) exit = c;
  const mainPath: Cell[] = [];
  for (let c = exit; c !== -1; c = p0[c]!) mainPath.unshift(c);
  const onMain = new Set(mainPath);

  // 3. Cửa khóa trên tuyến chính → chặng.
  const locks = Math.max(0, Math.min(p.locks, mainPath.length - 2));
  const lockEdges: [Cell, Cell][] = [];
  for (let i = 1; i <= locks; i++) {
    const j = Math.max(1, Math.round((i * mainPath.length) / (locks + 1)));
    lockEdges.push([mainPath[j - 1]!, mainPath[j]!]);
  }
  const lockSet = new Set(lockEdges.map(([a, b]) => edgeKey(a, b)));
  const zone = new Int32Array(n).fill(-1);
  {
    zone[start] = 0;
    const stack = [start];
    while (stack.length) {
      const c = stack.pop()!;
      for (const nb of adj[c]!) {
        if (zone[nb] !== -1) continue;
        zone[nb] = zone[c]! + (lockSet.has(edgeKey(c, nb)) ? 1 : 0);
        stack.push(nb);
      }
    }
  }

  // 4. Vòng nối trong cùng chặng (không tạo đường vòng qua cửa khóa).
  let loops = 0;
  for (let c = 0; c < n; c++) {
    for (const nb of neighbors(c)) {
      if (nb < c || adj[c]!.has(nb) || zone[c] !== zone[nb] || !rng.chance(p.loopChance)) continue;
      adj[c]!.add(nb);
      adj[nb]!.add(c);
      loops++;
    }
  }

  // 5. Khắc ô.
  const grid = new Grid(W, H);
  grid.tiles.fill(Tile.Wall);
  const inner = S - 1;
  const ox = (c: Cell) => cx(c) * S + 1;
  const oy = (c: Cell) => cy(c) * S + 1;
  for (let c = 0; c < n; c++) {
    for (let y = 0; y < inner; y++) for (let x = 0; x < inner; x++) grid.set(ox(c) + x, oy(c) + y, Tile.Floor);
  }
  const spawns: Spawn[] = [];
  const counters: Partial<Record<SpawnKind, number>> = {};
  const used = new Set<string>();
  const add = (kind: SpawnKind, tx: number, ty: number, extra: Partial<Spawn> = {}) => {
    const k = (counters[kind] = (counters[kind] ?? 0) + 1);
    spawns.push({ id: `${kind}${k}`, kind, tx, ty, ...extra });
    used.add(`${tx},${ty}`);
  };
  const openings: { a: Cell; b: Cell; tiles: [number, number][] }[] = [];
  const lockDoors = new Map<string, Spawn>();
  const done = new Set<string>();
  for (let a = 0; a < n; a++) {
    for (const b of adj[a]!) {
      const key = edgeKey(a, b);
      if (done.has(key)) continue;
      done.add(key);
      const horizontal = cy(a) === cy(b); // hai ô cạnh nhau theo trục x → tường dọc
      const lo = Math.min(a, b);
      const wallX = horizontal ? (cx(lo) + 1) * S : 0;
      const wallY = horizontal ? 0 : (cy(lo) + 1) * S;
      const isLock = lockSet.has(key);
      const merge = !isLock && rng.chance(party ? Math.min(0.9, p.mergeChance * party.mergeChanceMul) : p.mergeChance);
      const width = isLock ? 1 : merge ? inner : Math.min(inner, Math.max(party?.corridorWidthMin ?? 1, rng.pick([1, 2, 2, 3])));
      const offset = merge ? 0 : rng.int(0, inner - width);
      const tiles: [number, number][] = [];
      for (let k = 0; k < width; k++) {
        const tx = horizontal ? wallX : ox(lo) + offset + k;
        const ty = horizontal ? oy(lo) + offset + k : wallY;
        grid.set(tx, ty, isLock ? Tile.Door : Tile.Floor);
        tiles.push([tx, ty]);
      }
      if (isLock) {
        add('door', tiles[0]![0], tiles[0]![1]);
        lockDoors.set(key, spawns[spawns.length - 1]!);
      }
      else if (!merge) openings.push({ a, b, tiles });
    }
  }

  // 6. Ô đặc biệt.
  const center = (c: Cell): [number, number] => [ox(c) + Math.floor(inner / 2), oy(c) + Math.floor(inner / 2)];
  const zoneEntries = new Set<Cell>(lockEdges.map(([a, b]) => (zone[a]! > zone[b]! ? a : b)));
  const deg = (c: Cell) => adj[c]!.size;
  const deadEnds = Array.from({ length: n }, (_, i) => i).filter((c) => deg(c) === 1 && c !== start && c !== exit);
  const special = new Set<Cell>([start, exit, ...zoneEntries]);

  const [sx, sy] = center(start);
  add('hero', sx, sy);
  add('safe', sx, sy);
  const [ex, ey] = center(exit);
  add('exit', ex, ey);
  for (const c of zoneEntries) {
    const [x, y] = center(c);
    add('safe', x, y);
  }

  // Chìa: chặng k (trước cửa k), ưu tiên ngõ cụt ngoài tuyến chính, xa lối vào chặng.
  const { dist: dStart } = treeBfs(start);
  const keyCells = new Set<Cell>();
  const lockKeys: Spawn[] = [];
  lockEdges.forEach((_, k) => {
    const inZone = Array.from({ length: n }, (_, i) => i).filter((c) => zone[c] === k && !special.has(c) && !keyCells.has(c));
    const preferred = inZone.filter((c) => deg(c) === 1 && !onMain.has(c));
    const pool = preferred.length ? preferred : inZone.length ? inZone : [start];
    const cell = pool.reduce((best, c) => (dStart[c]! > dStart[best]! ? c : best), pool[0]!);
    keyCells.add(cell);
    const [x, y] = center(cell);
    add('key', cell === start ? x + 1 : x, y);
    lockKeys.push(spawns[spawns.length - 1]!);
  });

  // Rương: ngõ cụt còn lại, xa xuất phát trước.
  // Thiếu ngõ cụt thì dùng ô nhánh ngoài tuyến chính, rồi ô bất kỳ ngoài tuyến chính.
  const chestPool = [
    ...deadEnds.filter((c) => !keyCells.has(c)).sort((a, b) => dStart[b]! - dStart[a]!),
    ...Array.from({ length: n }, (_, i) => i)
      .filter((c) => !onMain.has(c) && deg(c) > 1 && !special.has(c) && !keyCells.has(c))
      .sort((a, b) => dStart[b]! - dStart[a]!),
    ...mainPath.filter((c) => !special.has(c) && !keyCells.has(c)).reverse(),
  ];
  const chestCells = [...new Set(chestPool)].slice(0, p.chests);
  for (const c of chestCells) {
    const [x, y] = center(c);
    add('chest', x, y);
  }

  const enemyIds = Object.keys(p.enemies);
  const weights = enemyIds.map((id) => p.enemies[id]!);
  // Vật thể nhiệm vụ: mỗi vật một ô lớn riêng, rải đều theo khoảng cách từ xuất phát.
  const qrng = rng.fork('quests');
  const questCells = new Set<Cell>();
  const guardPlans: { cell: Cell; questId: string; guardOf?: string; count: number; elite?: boolean; enemyId?: string; wave?: number; lane?: number }[] = [];
  const placedBy = new Map<string, { spawn: Spawn; cell: Cell }[]>();
  const freeCells = () =>
    Array.from({ length: n }, (_, i) => i).filter((c) => !special.has(c) && !keyCells.has(c) && !chestCells.includes(c) && !questCells.has(c));
  const spread = (k: number, prefer: (c: Cell) => boolean = () => true): Cell[] => {
    const pool = freeCells().sort((a, b) => dStart[a]! - dStart[b]!);
    const good = pool.filter(prefer);
    const src = good.length >= k ? good : pool;
    const out: Cell[] = [];
    for (let i = 0; i < k && src.length; i++) {
      const idx = Math.min(src.length - 1, Math.floor(((i + 0.5) / k) * src.length));
      const cell = src.splice(idx, 1)[0]!;
      out.push(cell);
      questCells.add(cell);
    }
    return out;
  };
  for (const q of opts.quests ?? []) {
    const logic = questLogic(q.templateId);
    const before = questCells.size;
    logic.place(
      {
        spread,
        put: (kind, c, extra = {}) => {
          const [x, y] = center(c);
          add(kind, x, y, { questId: q.id, ...extra });
          questCells.add(c);
          const sp = spawns[spawns.length - 1]!;
          if (sp.questId === q.id) placedBy.set(q.id, [...(placedBy.get(q.id) ?? []), { spawn: sp, cell: c }]);
          return sp;
        },
        guard: (cell, count, o = {}) => {
          questCells.add(cell);
          guardPlans.push({ cell, questId: q.id, count, ...o });
        },
        deg,
        dist: (c) => dStart[c]!,
        exitDist: dStart[exit]!,
        near: (c) => [...adj[c]!],
        free: (c) => !special.has(c) && !keyCells.has(c) && !chestCells.includes(c) && !questCells.has(c),
        placed: (id) => placedBy.get(id) ?? [],
        regionId: opts.regionId,
      },
      q,
    );
    const guards = q.guards ?? 0;
    if (!logic.placesGuards && guards > 0) {
      const cells = [...questCells].slice(before).slice(-guards);
      for (const c of cells) guardPlans.push({ cell: c, questId: q.id, count: 1 });
    }
  }

  // Chướng ngại (không đặt ở ô có vật đặt giữa ô).
  for (let c = 0; c < n; c++) {
    if (inner < 5 || special.has(c) || keyCells.has(c) || chestCells.includes(c) || questCells.has(c) || !rng.chance(p.obstacleChance)) continue;
    for (const [lx, ly] of rng.pick(OBSTACLES)) grid.set(ox(c) + lx, oy(c) + ly, Tile.Wall);
  }

  const freeTiles = (c: Cell) => {
    const out: [number, number][] = [];
    for (let y = 0; y < inner; y++)
      for (let x = 0; x < inner; x++) {
        const tx = ox(c) + x;
        const ty = oy(c) + y;
        if (!grid.isSolid(tx, ty) && !used.has(`${tx},${ty}`)) out.push([tx, ty]);
      }
    return out;
  };
  // Cơ chế riêng của vùng: đổi một số cửa khóa thành khóa cơ chế, thêm bẫy/địa hình (module vùng).
  const decorate = mazeDecorator(opts.regionId);
  if (decorate) {
    const ctx: MazeCtx = {
      rng: rng.fork('region'),
      grid,
      cellSize: S,
      inner,
      cols,
      rows,
      start,
      exit,
      ox,
      oy,
      center,
      adj,
      zone,
      mainPath,
      onMain,
      locks: lockEdges.map((e, k) => ({ edge: e, door: lockDoors.get(edgeKey(e[0], e[1]))!, key: lockKeys[k]! })),
      openings,
      spawns,
      used,
      reserved: new Set<Cell>([...special, ...keyCells, ...chestCells, ...questCells]),
      important: new Set<Cell>([...special, ...keyCells, ...questCells]),
      add: (kind, tx, ty, extra = {}) => {
        add(kind, tx, ty, extra);
        return spawns[spawns.length - 1]!;
      },
      remove: (sp) => {
        const i = spawns.indexOf(sp);
        if (i >= 0) spawns.splice(i, 1);
      },
      freeTiles,
      level: opts.level,
      hazardMul: party?.hazardRateMul ?? 1,
    };
    decorate(ctx);
  }

  // Quái.
  let enemyCount = 0;
  // US-M4MINE-13: quái đánh xa không đứng canh cửa cơ chế (đổi loại, không gọi thêm rng → thứ tự rng giữ nguyên).
  const shyRule = p.difficulty?.gateShy;
  const gates = shyRule ? spawns.filter((s) => s.kind === 'cdoor') : [];
  const shy = (x: number, y: number, id: string) =>
    shyRule && shyRule.ids.includes(id) && gates.some((d) => Math.max(Math.abs(d.tx - x), Math.abs(d.ty - y)) <= shyRule.tiles) ? shyRule.swapTo : id;
  // Quái canh / tinh anh của nhiệm vụ.
  // US-M4GEAR-14: ô cấm đặt quái (phòng xoay…) — lọc SAU khi xáo để thứ tự/số lần gọi rng giữ nguyên.
  const avoidAt = (p.difficulty?.avoid ?? []).flatMap((a) => spawns.filter((s) => s.kind === a.kind).map((s) => [s.tx, s.ty, a.tiles] as const));
  const okTile = ([x, y]: [number, number]) => !avoidAt.some(([ax, ay, r]) => Math.abs(x - ax) <= r && Math.abs(y - ay) <= r);
  // Độ khó của màn: chọn trước (không gọi rng) để luật kèm nhóm áp lúc lập kế hoạch.
  const rank = { medium: 0, hard: 1, very_hard: 2 } as const;
  const top = opts.difficulty ? rank[opts.difficulty] : (opts.quests ?? []).reduce((m, q) => Math.max(m, rank[q.difficulty] ?? 0), 0);
  const extra = top === 2 ? p.difficulty?.very_hard : top === 1 ? p.difficulty?.hard : undefined;
  for (const g of guardPlans) {
    const tiles = qrng.shuffle(freeTiles(g.cell)).filter(okTile);
    const gcount = g.elite || !party ? g.count : Math.max(1, Math.round(g.count * party.guardCountMul));
    for (let i = 0; i < gcount && i < tiles.length; i++) {
      const [x, y] = tiles[i]!;
      add('enemy', x, y, {
        enemyId: shy(x, y, g.elite ? qrng.pick(p.elites ?? enemyIds) : enemyIds[qrng.weightedIndex(weights)]!),
        questId: g.questId,
        ...(g.guardOf ? { guardOf: g.guardOf } : {}),
        ...(g.elite ? { elite: true } : {}),
        ...(g.wave ? { data: { wave: g.wave, lane: g.lane ?? 0 } } : {}),
      });
      enemyCount++;
    }
  }
  // Quái thường: lập kế hoạch trước (cùng thứ tự gọi rng như cũ) rồi mới đặt, để áp trần số quái mà không thiên vị ô cuối bản đồ.
  const planned: [number, number, string][] = [];
  const cellChance = party ? Math.min(0.9, p.enemyCellChance * party.enemyCountMul) : p.enemyCellChance;
  const groupMax = p.groupSize[1] + (party?.groupSizeAdd ?? 0);
  for (let c = 0; c < n; c++) {
    if (special.has(c) || questCells.has(c) || !rng.chance(cellChance)) continue;
    const count = rng.int(p.groupSize[0], groupMax);
    const all = rng.shuffle(freeTiles(c));
    const tiles = all.filter(okTile);
    let kind = '';
    for (let i = 0; i < count && i < all.length; i++) {
      const pick = enemyIds[rng.weightedIndex(weights)]!; // luôn gọi rng như cũ
      if (i === 0) kind = pick;
      if (i >= tiles.length) continue;
      const [x, y] = tiles[i]!;
      // Nhóm 1 loại; Khó/Rất khó: nhóm `escort.of` có 1 con `escort.with` đứng đầu.
      const id = p.difficulty?.oneTypeGroups ? kind : pick;
      planned.push([x, y, i === 0 && extra?.escort && id === extra.escort.of ? extra.escort.with : id]);
    }
  }
  const cap = party?.enemyCapLevel ?? null;
  if (cap !== null && enemyCount + planned.length > cap) {
    const drop = enemyCount + planned.length - cap;
    const order = rng.fork('cap').shuffle(planned.map((_, i) => i)).slice(0, Math.min(drop, planned.length));
    const gone = new Set(order);
    for (let i = planned.length - 1; i >= 0; i--) if (gone.has(i)) planned.splice(i, 1);
  }
  for (const [x, y, enemyId] of planned) {
    add('enemy', x, y, { enemyId: shy(x, y, enemyId) });
    enemyCount++;
  }
  // US-M4MINE-13: quái thêm theo độ khó cao nhất của các nhiệm vụ trong màn (Khó / Rất khó). Rng riêng → bản Trung bình không đổi.
  if (extra) {
    const drng = rng.fork('difficulty');
    const cellOfTile = (tx: number, ty: number): Cell => Math.floor((ty - 1) / S) * cols + Math.floor((tx - 1) / S);
    const free = (x: number, y: number) => !grid.isSolid(x, y) && !used.has(`${x},${y}`);
    if (extra.behindGate?.length && spawns.some((s) => s.kind === 'cdoor')) {
      // Ô đi được từ xuất phát khi mọi cửa cơ chế còn đóng (cửa thường coi như mở) → phần còn lại là "sau cửa".
      const hero = spawns.find((s) => s.kind === 'hero')!;
      const front = new Set<string>([`${hero.tx},${hero.ty}`]);
      const q: [number, number][] = [[hero.tx, hero.ty]];
      while (q.length) {
        const [x, y] = q.pop()!;
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
          const k = `${x + dx},${y + dy}`;
          const t = grid.get(x + dx, y + dy);
          if (front.has(k) || t === Tile.Wall || t === Tile.Pit) continue;
          front.add(k);
          q.push([x + dx, y + dy]);
        }
      }
      const behind: [number, number][] = [];
      for (let y = 0; y < H; y++)
        for (let x = 0; x < W; x++) if (free(x, y) && !front.has(`${x},${y}`) && !special.has(cellOfTile(x, y))) behind.push([x, y]);
      const first = extra.behindGate.length && behind.length ? drng.pick(behind) : null;
      if (first) {
        const [bx, by] = first;
        add('enemy', bx, by, { enemyId: extra.behindGate[0]! });
        enemyCount++;
        for (const id of extra.behindGate.slice(1)) {
          const rest = behind.filter(([x, y]) => free(x, y));
          if (!rest.length) break;
          const [x, y] = drng.pick(rest);
          add('enemy', x, y, { enemyId: id });
          enemyCount++;
        }
        if (extra.guardFront) {
          const nb = ([[1, 0], [-1, 0], [0, 1], [0, -1]] as const).map(([dx, dy]) => [bx + dx, by + dy] as const).filter(([x, y]) => free(x, y) && !front.has(`${x},${y}`));
          if (nb.length) {
            const [x, y] = drng.pick(nb);
            add('enemy', x, y, { enemyId: extra.guardFront });
            enemyCount++;
          }
        }
      }
    }
    if (extra.group?.length) {
      const busy = new Set(spawns.filter((s) => s.kind === 'enemy').map((s) => cellOfTile(s.tx, s.ty)));
      const cells = Array.from({ length: n }, (_, i) => i)
        .filter((c) => !special.has(c) && !questCells.has(c) && !keyCells.has(c) && !chestCells.includes(c) && !busy.has(c) && freeTiles(c).filter(okTile).length >= extra.group!.length)
        .sort((a, b) => dStart[b]! - dStart[a]!);
      const c = cells[0];
      if (c !== undefined) {
        let tiles = drng.shuffle(freeTiles(c)).filter(okTile);
        if (extra.groupFrontFirst) {
          // Quái đầu danh sách đứng gần lối vào nhất (đi trước).
          const hero = spawns.find((s) => s.kind === 'hero')!;
          tiles = tiles.slice(0, extra.group.length).sort((a, b) => Math.hypot(a[0] - hero.tx, a[1] - hero.ty) - Math.hypot(b[0] - hero.tx, b[1] - hero.ty));
        }
        extra.group.forEach((g, i) => {
          if (!tiles[i]) return;
          const [x, y] = tiles[i]!;
          add('enemy', x, y, { enemyId: g.enemyId, ...(g.elite ? { elite: true } : {}) });
          enemyCount++;
        });
      }
    }
  }

  // Bẫy gai ở lối nối rộng (≥2 ô) → luôn có cách né hoặc canh nhịp.
  for (const o of openings) {
    if (o.tiles.length < 2 || !rng.chance(party ? Math.min(0.9, p.trapChance * party.trapChanceMul) : p.trapChance)) continue;
    const [x, y] = rng.pick(o.tiles);
    if (!used.has(`${x},${y}`)) add('spike', x, y, { phaseMs: rng.int(0, 2) * 400 });
  }

  const level: LevelDef = { id: opts.id, regionId: opts.regionId, level: opts.level, grid, spawns, quests: opts.quests };
  const report = validateLevel(level);
  return {
    level,
    report,
    metrics: {
      width: W,
      cells: n,
      mainPathCells: mainPath.length,
      pathToExit: report.pathToExit,
      deadEnds: deadEnds.length,
      junctions: Array.from({ length: n }, (_, i) => i).filter((c) => deg(c) >= 3).length,
      loops,
      locks,
      chests: chestCells.length,
      enemies: enemyCount,
      attempts: 1,
    },
  };
}
