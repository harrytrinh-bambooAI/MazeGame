// Bộ kiểm: `LanSession` thật ↔ `core.mjs` thật trong cùng tiến trình (không cổng mạng), dùng được với fake timers.
import type { WebSocketLike } from '../../src/net/connection';
import type { HeroProfile } from '../../src/net/protocol';
import { LanSession, type SeatStorage } from '../../src/net/session';
import { createRelayCore } from './core.mjs';

export const memory = (): SeatStorage => {
  const m = new Map<string, string>();
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, v), removeItem: (k) => void m.delete(k) };
};

export function coreNet() {
  const core = createRelayCore({ mode: 'lan' });
  const drops = new Map<LanSession, () => void>();
  /** `down` = máy đó mất mạng: mọi lần nối mới đều hỏng. */
  const make = (i: number, opts: Partial<ConstructorParameters<typeof LanSession>[0]> = {}) => {
    const line = { down: false, cut: () => {} };
    class Sock implements WebSocketLike {
      readyState = 0;
      onopen: ((ev: unknown) => void) | null = null;
      onmessage: ((ev: { data: unknown }) => void) | null = null;
      onclose: ((ev: unknown) => void) | null = null;
      onerror: ((ev: unknown) => void) | null = null;
      private server: Record<string, (...a: unknown[]) => void> = {};
      constructor() {
        queueMicrotask(() => {
          if (this.readyState !== 0) return;
          if (line.down) return this.end();
          const srv = {
            readyState: 1,
            on: (e: string, f: (...a: unknown[]) => void) => void (this.server[e] = f),
            send: (data: string) => queueMicrotask(() => this.readyState === 1 && this.onmessage?.({ data })),
            close: () => {
              srv.readyState = 3;
              this.server.close?.();
              queueMicrotask(() => this.end());
            },
            terminate: () => srv.close(),
            ping: () => this.server.pong?.(),
          };
          core.accept(srv, {});
          line.cut = () => {
            srv.readyState = 3;
            this.server.close?.();
            this.end();
          };
          this.readyState = 1;
          this.onopen?.({});
        });
      }
      private end() {
        if (this.readyState === 3) return;
        this.readyState = 3;
        this.onclose?.({});
      }
      send(data: string) {
        if (this.readyState === 1) queueMicrotask(() => this.server.message?.(Buffer.from(data), false));
      }
      close() {
        if (this.readyState === 3) return;
        this.readyState = 3;
        queueMicrotask(() => this.server.close?.());
      }
    }
    const hero: HeroProfile = { cls: 'guardian', g: 'm', lv: 5 + i };
    const s = new LanSession({ url: 'ws://core/lan', WebSocketCtor: Sock as never, now: () => Date.now(), wallNow: () => Date.now(), pingMs: 600_000, hero, ...opts });
    drops.set(s, () => line.cut());
    return Object.assign(s, { line });
  };
  /** Rớt mạng đột ngột (không `bye`). */
  const drop = (s: LanSession) => drops.get(s)!();
  return { core, make, drop };
}
