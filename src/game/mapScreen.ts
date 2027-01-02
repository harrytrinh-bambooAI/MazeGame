// S98-02 / BD-1: dữ liệu màn bản đồ to dựng từ ván đang chơi (US-098 nhóm 3, 4). Chỉ ĐỌC world; không vị trí, không số con quái.
// Máy khách chơi chung dùng được vì chỉ đọc trạng thái có trong ảnh đồng bộ.
import type { ClassId } from '@/content';
import { talentQuestsFor } from '@/domain/character/talents';
import { foeLine, type MapFoe, type MapGroup, type MapNote, type MapScreenData, type MapSide, type MapStep } from '@/domain/mapScreen';
import { chainById, type ChainRef } from '@/domain/quest/chain';
import { questKeyText, regionKeyName } from '@/domain/regionKeys';
import { playingStage, sideRows } from '@/domain/story/journeyView';
import type { StoryActor } from '@/domain/story/story';
import { Tile } from '@/sim/grid';
import type { QuestState } from '@/sim/quests';
import type { World } from '@/sim/world';
import { teamBag } from './party/teamBag';

export interface MapScreenCtx {
  /** Nhân vật của máy này (việc phụ); null = không có việc phụ. */
  character: ({ classId: ClassId } & StoryActor) | null;
  /** Cờ nhiệm vụ đội (`app.coop`), như màn Chọn hành trình. */
  coop?: boolean | ReadonlySet<string>;
  /** Bước chuỗi Lời Nhắn của ván này (`app.chainRun(levelId)`). */
  chain?: ChainRef | null | undefined;
  /** Làng: cổng mà lối sáng đang dẫn tới (#60); null = không có lối; bỏ trống = chưa tính. */
  gate?: string | null | undefined;
}

export function buildMapScreen(w: World, ctx: MapScreenCtx): MapScreenData {
  const region = w.content.regionById.get(w.level.regionId);
  const stage = playingStage(w.content, w.level.id);
  return {
    title: (w.boss && region?.lairName) || (region?.name ?? ''),
    ...(stage?.no ? { stage: { no: stage.no, total: stage.total! } } : {}),
    groups: groupsOf(w, ctx),
    foes: foesOf(w),
    notes: notesOf(w),
    ...sidesOf(w, ctx),
  };
}

const step = (id: string, text: string, done: boolean, lock: boolean, extra: Partial<MapStep> = {}): MapStep => ({ id, text, ...extra, state: done ? 'done' : lock ? 'lock' : 'open' });
const group = (id: string, name: string, rows: MapStep[]): MapGroup => ({ id, name, done: rows.filter((r) => r.state === 'done').length, total: rows.length, rows });

function groupsOf(w: World, ctx: MapScreenCtx): MapGroup[] {
  const t = w.content.mapGuide;
  if (w.level.regionId === 'village') {
    if (ctx.gate === null) return [];
    const text = ctx.gate && ctx.gate !== 'forest' ? `Đi tới cổng ${w.content.regionById.get(ctx.gate)!.name}` : t.village.step;
    return [group('village', t.village.title, [{ id: 'village:gate', text, state: 'next' }])];
  }

  const byId = new Map<string, { name: string; rows: MapStep[] }>();
  for (const q of w.quests) {
    const key = q.storyId ?? q.group?.id ?? q.id;
    const kt = (s: string) => questKeyText(s, q.group?.templateId, w.level.regionId);
    const g = byId.get(key) ?? { name: kt(q.name), rows: [] };
    const done = q.step === 'Hoàn thành!';
    const lock = !done && w.stageLocked(q);
    const alt = lock ? lockedText(w, q) : undefined;
    g.rows.push(step(q.id, kt(q.goal), done, lock, { ...(alt ? { altText: alt } : {}), progress: Math.min(q.progress, q.target), target: q.target }));
    byId.set(key, g);
  }
  const chainKey = chainGroup(w, ctx.chain);
  const groups = [...byId].map(([id, g]) => group(id, id === chainKey ? (t.chains[ctx.chain!.id] ?? g.name) : g.name, g.rows));
  // Nhiệm vụ xong hết xếp sau (sort ổn định: giữ thứ tự dữ liệu), nhóm mở cổng luôn cuối.
  groups.sort((a, b) => Number(a.done === a.total) - Number(b.done === b.total));
  groups.push(gateGroup(w));
  markNext(w, groups.flatMap((g) => g.rows));
  return groups;
}

/** Nhóm của bước chuỗi: nhiệm vụ đầu đúng mẫu + Trung bình (cùng điều kiện `App.trackChain`). */
function chainGroup(w: World, chain: ChainRef | null | undefined): string | undefined {
  const q = w.quests[0];
  const want = chain && chainById(w.content, chain.id)?.steps[chain.step - 1]?.variant;
  if (!q || q.storyId || q.difficulty !== 'medium' || (q.group?.templateId ?? q.templateId) !== want) return undefined;
  return q.group?.id ?? q.id;
}

function lockedText(w: World, q: QuestState): string | undefined {
  const t = w.content.mapGuide;
  const n = Number(/^s(\d+)$/.exec(q.id)?.[1]);
  if (!q.storyId || !n) return undefined;
  const trial = w.content.talentQuests.some((x) => x.id === q.storyId) && w.content.storyById.get(q.storyId)?.stages[n - 1]?.bossName;
  return trial ? t.trialLocked : t.lockedSteps[`${q.storyId}:${n}`];
}

/** AC-098M-3-7 / 5-8: "Mở cổng ra khỏi map". */
function gateGroup(w: World): MapGroup {
  const t = w.content.mapGuide.gate;
  const total = w.doors.length;
  const locked = w.doors.filter((d) => w.grid.get(d.tx, d.ty) === Tile.Door).length;
  const open = total - locked;
  const keys = teamBag(w).keys;
  const rows: MapStep[] = [];
  if (total > 0) {
    const have = Math.min(open + keys, total);
    rows.push(
      step('gate:key', t.key.replace('{key}', regionKeyName(w.level.regionId)), have >= total, false, { progress: have, target: total }),
      step('gate:door', t.door, locked === 0, keys === 0, { progress: open, target: total }),
    );
  }
  rows.push(step('gate:exit', w.boss ? t.bossExit : t.exit, false, locked > 0 || !!w.boss?.alive));
  return group('gate', t.title, rows);
}

/** Đúng một dòng "làm tiếp theo": dòng chứa đích `nextGoal()`, không thì dòng làm được đầu tiên theo thứ tự hiện. */
function markNext(w: World, rows: MapStep[]) {
  const goal = w.nextGoal()?.step;
  const id = goal === 'key' || goal === 'door' || goal === 'exit' ? `gate:${goal}` : goal;
  const row = rows.find((r) => r.id === id && r.state === 'open') ?? rows.find((r) => r.state === 'open');
  if (row) row.state = 'next';
}

/** AC-098M-4-1..4-3: mỗi loại một dòng (gồm cả con đã hạ); trùm lấy từ `world.boss`. */
function foesOf(w: World): MapFoe[] {
  const foes = new Map<string, MapFoe>();
  for (const e of w.enemies) {
    const f = foes.get(e.def.id);
    if (f) f.elite ||= e.elite;
    else foes.set(e.def.id, { id: e.def.id, name: e.def.name, atlas: e.def.atlas, elite: e.elite, boss: false, line: foeLine(w.content, e.def) });
  }
  const out = [...foes.values()];
  const b = w.boss;
  const t = w.content.mapGuide;
  if (b) out.push({ id: b.id, name: t.bossName.replace('{name}', b.displayName), atlas: b.spec.atlas, elite: false, boss: true, line: t.bosses[b.id] ?? t.roles.elite });
  return out;
}

/** AC-098M-4-4, 4-5, 4-8: chỉ dòng map này có thật, theo thứ tự bảng; không vị trí, không số (trừ cửa khóa). */
function notesOf(w: World): MapNote[] {
  const regionId = w.level.regionId;
  const spawns = w.level.spawns;
  const elite = w.enemies.some((e) => e.alive && e.elite);
  const live = !!w.creep;
  const doors = w.doors.filter((d) => w.grid.get(d.tx, d.ty) === Tile.Door).length;
  const groupOf = (s: (typeof spawns)[number]) => String(s.data?.['blocks'] ?? s.data?.['opens']);
  const parts = new Set(spawns.filter((s) => s.kind === 'bpart').map(groupOf));
  const gaps = spawns.filter((s) => s.kind === 'bgap');
  const flag = {
    red: live && (elite || !!w.boss?.alive),
    shield: live && elite,
    door: doors > 0,
    night: w.hasDayNight,
    bridge_parts: gaps.some((s) => parts.has(groupOf(s))),
    bridge_light: gaps.some((s) => !parts.has(groupOf(s))),
    village: regionId === 'village',
  };
  const fill = (s: string) => s.replace('{region}', regionId).replace('{key}', regionKeyName(regionId));
  return w.content.mapGuide.notes.flatMap(({ name, line, frame, region, on }) => {
    if (region && region !== regionId) return [];
    const there =
      typeof on === 'string'
        ? flag[on]
        : 'kinds' in on
          ? spawns.some((s) => on.kinds.includes(s.kind))
          : spawns.some((s) => s.kind === 'hazard' && String(s.data?.['variant'] ?? 'rockfall') === on.hazard);
    return there ? [{ name, line: fill(line), frame: fill(frame), ...(on === 'door' ? { left: doors } : {}) }] : [];
  });
}

/** AC-098M-4-6, 4-7: việc phụ nhận được ở vùng này + một dòng đếm việc còn khóa. Chuỗi Lời Nhắn không nằm ở đây. */
function sidesOf(w: World, { character: c, coop }: MapScreenCtx): { sides: MapSide[]; lockedSides?: string } {
  if (!c) return { sides: [] };
  const content = w.content;
  const t = content.mapGuide;
  const regionId = w.level.regionId;
  const side = (id: string, title: string, giver: string): MapSide => ({ id, title, giver, sub: t.giver.replace('{name}', content.story.npcs[giver]?.name ?? '') });
  const rows = sideRows(content, c, regionId, coop);
  const locked = rows.filter((r) => r.status === 'need_prereq' || r.status === 'need_level').length;
  const trials = talentQuestsFor(content, c.classId, c.level, c.flags).filter((x) => x.quest.region === regionId && x.status === 'available');
  return {
    sides: [
      ...rows.filter((r) => r.status === 'available').map((r) => side(r.quest.id, r.quest.title, r.quest.giver)),
      ...trials.map(({ quest }) => side(quest.id, quest.title.split(' · ')[0]!, quest.giver)),
    ],
    ...(locked ? { lockedSides: t.empty.locked.replace('{n}', String(locked)) } : {}),
  };
}
