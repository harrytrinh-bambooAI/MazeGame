// Nơi nhận nhật ký phiên (xem core/sessionLog.ts): IndexedDB có trần dung lượng (cho bản PROD xuất file, chạy offline)
// và POST lô tới Vite dev-server (chỉ dev → logs/*.ndjson).
import type { LogTransport } from '@/core/sessionLog';

const DB_NAME = 'mca-sessionlog';
const CHUNKS = 'chunks';
const META = 'meta';

interface Chunk {
  id?: number;
  s: string;
  bytes: number;
  text: string;
}
interface Meta {
  key: 'tot';
  bytes: number;
  sessions: string[];
}

const wrap = <T>(r: IDBRequest<T>) =>
  new Promise<T>((res, rej) => {
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
const done = (tx: IDBTransaction) =>
  new Promise<void>((res, rej) => {
    tx.oncomplete = () => res();
    tx.onerror = () => rej(tx.error);
    tx.onabort = () => rej(tx.error);
  });

/** Kho IndexedDB: các lô dòng theo thứ tự; vượt `maxBytes` hoặc `maxSessions` thì xóa phiên cũ nhất (không bao giờ xóa phiên đang ghi). */
export class IdbLogStore implements LogTransport {
  private db: Promise<IDBDatabase> | null = null;
  private chain: Promise<unknown> = Promise.resolve();
  private current = '';
  constructor(
    private readonly factory: IDBFactory,
    readonly maxBytes = 20 * 1024 * 1024,
    readonly maxSessions = 8,
  ) {}

  private open(): Promise<IDBDatabase> {
    return (this.db ??= new Promise((res, rej) => {
      const r = this.factory.open(DB_NAME, 1);
      r.onupgradeneeded = () => {
        r.result.createObjectStore(CHUNKS, { keyPath: 'id', autoIncrement: true });
        r.result.createObjectStore(META, { keyPath: 'key' });
      };
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    }));
  }

  append(session: string, lines: string[]): Promise<void> {
    this.current = session;
    const text = lines.join('\n');
    const next = this.chain.then(() => this.write(session, text)).catch(() => {});
    this.chain = next;
    return next;
  }

  private async write(session: string, text: string) {
    const db = await this.open();
    const tx = db.transaction([CHUNKS, META], 'readwrite');
    const chunks = tx.objectStore(CHUNKS);
    const metaS = tx.objectStore(META);
    const meta: Meta = ((await wrap(metaS.get('tot'))) as Meta | undefined) ?? { key: 'tot', bytes: 0, sessions: [] };
    const bytes = text.length + 1;
    chunks.add({ s: session, bytes, text } satisfies Chunk);
    meta.bytes += bytes;
    if (!meta.sessions.includes(session)) meta.sessions.push(session);
    while (meta.sessions.length > 1 && (meta.sessions.length > this.maxSessions || meta.bytes > this.maxBytes)) {
      const old = meta.sessions.find((n) => n !== session)!;
      meta.sessions = meta.sessions.filter((n) => n !== old);
      await new Promise<void>((res, rej) => {
        const cur = chunks.openCursor();
        cur.onsuccess = () => {
          const c = cur.result;
          if (!c) return res();
          const v = c.value as Chunk;
          if (v.s === old) {
            meta.bytes -= v.bytes;
            c.delete();
          }
          c.continue();
        };
        cur.onerror = () => rej(cur.error);
      });
    }
    metaS.put(meta);
    await done(tx);
  }

  /** Chờ các lần ghi đang chạy xong. */
  async settled() {
    await this.chain;
  }

  async exportText(): Promise<string> {
    await this.settled();
    const db = await this.open();
    const all = (await wrap(db.transaction(CHUNKS).objectStore(CHUNKS).getAll())) as Chunk[];
    return all.length ? all.map((c) => c.text).join('\n') + '\n' : '';
  }

  async stats(): Promise<{ bytes: number; sessions: number }> {
    await this.settled();
    const db = await this.open();
    const m = (await wrap(db.transaction(META).objectStore(META).get('tot'))) as Meta | undefined;
    return { bytes: m?.bytes ?? 0, sessions: m?.sessions.length ?? 0 };
  }

  async clear(): Promise<void> {
    await this.settled();
    const db = await this.open();
    const tx = db.transaction([CHUNKS, META], 'readwrite');
    tx.objectStore(CHUNKS).clear();
    tx.objectStore(META).clear();
    await done(tx);
  }

  get currentSession() {
    return this.current;
  }
}

/** Dev: gửi từng lô tới middleware của Vite (`/__mca_log`). Lỗi liên tiếp 3 lần thì ngừng (không làm chậm game). */
export class DevPostTransport implements LogTransport {
  private fails = 0;
  constructor(
    private readonly url = '/__mca_log',
    private readonly doFetch: typeof fetch = (...a) => fetch(...a),
  ) {}

  append(session: string, lines: string[]) {
    if (this.fails >= 3) return;
    return this.doFetch(this.url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ file: session, lines }), keepalive: lines.length < 150 })
      .then((r) => {
        this.fails = r.ok ? 0 : this.fails + 1;
      })
      .catch(() => {
        this.fails++;
      });
  }
}

/** Tải một đoạn văn bản về máy (Blob, chạy offline). */
export function downloadText(name: string, text: string, type = 'application/x-ndjson') {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
}
