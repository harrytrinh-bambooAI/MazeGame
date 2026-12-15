// Đo hiệu năng cho QA quay video (`?perf=1`): logic thuần, không phụ thuộc Phaser/DOM để test được.
// Thời gian đều theo performance.now() (ms kể từ khi mở trang) — cùng gốc với Event.timeStamp.

/** Một mẫu mỗi giây — cùng dữ liệu hiện trên lớp thông số và ghi vào `window.__perfLog`. */
export interface PerfSample {
  /** ms kể từ khi mở trang (cuối cửa sổ 1 s). */
  t: number;
  /** Khung/giây trung bình trong cửa sổ. */
  fps: number;
  /** ms/khung trung bình và lớn nhất trong cửa sổ. */
  msAvg: number;
  msMax: number;
  /** Số khung > 33 ms trong cửa sổ. */
  slow: number;
  /** Độ trễ chạm→hình gần nhất (ms), null nếu chưa có input. */
  lat: number | null;
  /** Độ trễ lớn nhất trong 10 s gần nhất, null nếu không có. */
  latMax10s: number | null;
  /** Số lần input đo được trong cửa sổ này. */
  inputs: number;
  scene: string;
  region: string | null;
  enemies: number;
}

export interface PerfContext {
  scene: string;
  region: string | null;
  enemies: number;
}

export const SLOW_FRAME_MS = 33;
export const WINDOW_MS = 1000;
export const LAT_WINDOW_MS = 10_000;

const r1 = (v: number) => Math.round(v * 10) / 10;

export class PerfMeter {
  private last: number | null = null;
  private winStart: number | null = null;
  private dts: number[] = [];
  private pending: number | null = null;
  private lats: { t: number; v: number }[] = [];
  private lastLat: number | null = null;
  private inputsInWin = 0;

  /** Gọi khi nhận input (pointer/phím). Chỉ giữ input đầu tiên chưa được khung nào phản hồi. */
  input(t: number) {
    if (this.pending === null) this.pending = t;
  }

  /** Gọi sau mỗi khung vẽ xong. */
  frame(now: number) {
    if (this.winStart === null) this.winStart = now;
    if (this.last !== null) this.dts.push(now - this.last);
    this.last = now;
    if (this.pending !== null && now >= this.pending) {
      const v = now - this.pending;
      this.pending = null;
      this.lastLat = v;
      this.lats.push({ t: now, v });
      this.inputsInWin++;
    }
  }

  /** Trả mẫu khi cửa sổ đủ 1 s (rồi mở cửa sổ mới), ngược lại null. */
  flush(now: number, ctx: PerfContext): PerfSample | null {
    if (this.winStart === null || now - this.winStart < WINDOW_MS) return null;
    const elapsed = now - this.winStart;
    const n = this.dts.length;
    const sum = this.dts.reduce((a, b) => a + b, 0);
    while (this.lats.length && now - this.lats[0].t > LAT_WINDOW_MS) this.lats.shift();
    const sample: PerfSample = {
      t: Math.round(now),
      fps: r1((n * 1000) / elapsed),
      msAvg: n ? r1(sum / n) : 0,
      msMax: n ? r1(Math.max(...this.dts)) : 0,
      slow: this.dts.filter((d) => d > SLOW_FRAME_MS).length,
      lat: this.lastLat === null ? null : r1(this.lastLat),
      latMax10s: this.lats.length ? r1(Math.max(...this.lats.map((l) => l.v))) : null,
      inputs: this.inputsInWin,
      ...ctx,
    };
    this.winStart = now;
    this.dts = [];
    this.inputsInWin = 0;
    return sample;
  }
}

/** Dòng chữ của lớp thông số (tách ra để test). */
export function formatPerf(s: PerfSample | null, clockMs: number): string[] {
  const clock = `⏱ ${Math.round(clockMs)} ms`;
  if (!s) return [clock, 'FPS …'];
  const lat = s.lat === null ? '–' : `${Math.round(s.lat)}`;
  const latMax = s.latMax10s === null ? '–' : `${Math.round(s.latMax10s)}`;
  return [
    clock,
    `FPS ${s.fps.toFixed(0)}  ·  ${s.msAvg.toFixed(1)} / max ${s.msMax.toFixed(0)} ms  ·  >33ms: ${s.slow}`,
    `Chạm→hình ${lat} ms  ·  max10s ${latMax} ms`,
    `${s.scene}${s.region ? ` · ${s.region}` : ''}  ·  quái ${s.enemies}`,
  ];
}
