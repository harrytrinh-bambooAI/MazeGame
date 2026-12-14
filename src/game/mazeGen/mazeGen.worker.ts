// US-MAZE-07: sinh mê cung trong Web Worker (bộ sinh của sim, không sửa) — luồng chính chỉ mở gói kết quả.
import { getContent } from '@/content';
import { makeGenHandler, type GenRequest } from './levelWire';

const handle = makeGenHandler(getContent);
const ctx = self as unknown as { onmessage: ((e: MessageEvent<GenRequest>) => void) | null; postMessage(m: unknown, t?: Transferable[]): void };
ctx.onmessage = (e) => {
  const r = handle(e.data, () => performance.now());
  ctx.postMessage(r, r.ok ? [r.packed.level.grid.tiles.buffer] : []);
};
