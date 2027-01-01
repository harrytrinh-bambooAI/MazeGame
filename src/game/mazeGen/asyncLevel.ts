// US-MAZE-07: dựng màn sinh theo seed ngoài luồng chính (Web Worker), không có Worker thì dựng đồng bộ.
// Kết quả giống từng bit với gọi `resolveLevel` trực tiếp (cùng bộ sinh, cùng nội dung + ghi đè) — test levelWire.test.ts.
import type { App } from '@/app/App';
import type { Content } from '@/content';
import { contentOverrideState } from '@/content';
import type { ResolvedLevel } from '@/sim/resolveLevel';
import { isGeneratedLevelId, resolveArgs, unpackLevel, type GenArgs, type GenReply, type GenRequest } from './levelWire';

export interface GenTiming {
  levelId: string;
  via: 'worker' | 'sync';
  /** Thời gian luồng chính bị chặn (ms): mở gói (worker) hoặc toàn bộ lần sinh (đồng bộ). */
  mainMs: number;
  /** Thời gian sinh trong worker (ms), 0 nếu đồng bộ. */
  workerMs: number;
  /** Từ lúc gửi tới lúc có màn (ms). */
  totalMs: number;
}

let worker: Worker | null | undefined;
let seq = 0;
const waiting = new Map<number, (r: GenReply) => void>();
const ready = new Map<string, ResolvedLevel>();
let last: GenTiming | null = null;

/** Tham số dựng màn của người chơi hiện tại (chơi chung: cấp của host + số người LÚC BẮT ĐẦU — bé vào giữa ván dựng cùng mê cung, K-260101-10) — MazeScene và BootScene dùng chung. */
export function genArgsFor(app: App, charId: string, levelId: string): GenArgs | null {
  const party = app.party;
  const char = app.service.view(charId)?.character;
  if (!char) return null;
  return party ? { levelId, playerLevel: party.info.start.lv, partyN: party.info.baseN ?? party.info.start.seats.length } : { levelId, playerLevel: char.level, partyN: 1 };
}

const keyOf = (a: GenArgs) => `${a.levelId}|${a.playerLevel}|${a.partyN}`;

function getWorker(): Worker | null {
  if (worker !== undefined) return worker;
  try {
    worker = typeof Worker === 'undefined' ? null : new Worker(new URL('./mazeGen.worker.ts', import.meta.url), { type: 'module' });
  } catch {
    worker = null;
  }
  if (worker) {
    worker.onmessage = (e: MessageEvent<GenReply>) => {
      waiting.get(e.data.id)?.(e.data);
      waiting.delete(e.data.id);
    };
    worker.onerror = () => {
      // Worker hỏng (CSP, lỗi tải): mọi yêu cầu đang chờ chuyển sang dựng đồng bộ.
      worker?.terminate();
      worker = null;
      for (const [id, done] of waiting) done({ id, ok: false, error: 'worker' });
      waiting.clear();
    };
  }
  return worker;
}

function syncResolve(content: Content, a: GenArgs, t0: number): ResolvedLevel {
  const r = resolveArgs(content, a);
  const ms = performance.now() - t0;
  last = { levelId: a.levelId, via: 'sync', mainMs: ms, workerMs: 0, totalMs: ms };
  return r;
}

/**
 * Chuẩn bị trước màn `a` (gọi khi bắt đầu chuyển màn). Màn sinh theo seed → Worker; còn lại / không có Worker → đồng bộ.
 * Lỗi trong worker không nuốt: thử lại đồng bộ để lỗi thật (nếu có) nổi lên đúng chỗ như trước.
 */
export async function prefetchLevel(content: Content, a: GenArgs, opts: { noWorker?: boolean } = {}): Promise<ResolvedLevel> {
  const t0 = performance.now();
  const w = isGeneratedLevelId(a.levelId) && !opts.noWorker ? getWorker() : null;
  let r: ResolvedLevel;
  if (!w) r = syncResolve(content, a, t0);
  else {
    const id = ++seq;
    const req: GenRequest = { id, args: a, layers: contentOverrideState().layers };
    const reply = await new Promise<GenReply>((done) => {
      waiting.set(id, done);
      w.postMessage(req);
    });
    if (!reply.ok) {
      if (reply.error !== 'worker') console.warn('Worker sinh mê cung lỗi, dựng đồng bộ', reply.error);
      r = syncResolve(content, a, performance.now());
    } else {
      const u0 = performance.now();
      r = unpackLevel(reply.packed);
      const t1 = performance.now();
      last = { levelId: a.levelId, via: 'worker', mainMs: t1 - u0, workerMs: reply.ms, totalMs: t1 - t0 };
    }
  }
  if (isGeneratedLevelId(a.levelId)) ready.set(keyOf(a), r); // làng cần `who` → không giữ sẵn
  return r;
}

/** Lấy màn đã chuẩn bị (dùng một lần); chưa có → null (người gọi tự dựng đồng bộ). */
export function takePrefetched(a: GenArgs): ResolvedLevel | null {
  const k = keyOf(a);
  const r = ready.get(k) ?? null;
  ready.delete(k);
  return r;
}

/** Bỏ màn đã dựng sẵn mà chưa ai lấy (cảnh bị huỷ / đổi màn / về màn chính): một màn (`a`) hoặc tất cả. */
export function dropPrefetched(a?: GenArgs) {
  if (a) ready.delete(keyOf(a));
  else ready.clear();
}

/** Số màn đang giữ sẵn (test). */
export const prefetchedCount = () => ready.size;

/**
 * BootScene: dựng trước màn `a` rồi mở cảnh nếu lượt này còn hiệu lực (`current()`); đã bị huỷ (đổi màn, về màn chính)
 * thì bỏ màn khỏi bộ đệm thay vì để nằm lại. Lỗi dựng không nuốt: vẫn mở cảnh → MazeScene dựng đồng bộ, lỗi nổi lên như trước.
 */
export function prefetchThenLaunch(content: Content, a: GenArgs, current: () => boolean, launch: () => void): Promise<void> {
  return prefetchLevel(content, a).then(
    () => (current() ? launch() : dropPrefetched(a)),
    (e: unknown) => {
      console.error('Dựng màn lỗi', e);
      if (current()) launch();
    },
  );
}

/** Số đo lần dựng gần nhất (hook test `__mca.mazeGen()`). */
export const lastGenTiming = () => last;
