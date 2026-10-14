// Đo thời gian khung hình (Docs/PLAN 4.4): fps, p95, p99, số khung > 50 ms. Không cấp phát trong vòng lặp.
export class PerfMonitor {
  private buf: Float64Array;
  /** Thời gian xử lý (mô phỏng + đồng bộ hình) mỗi khung — đo được cả khi trình duyệt giới hạn nhịp vẽ. */
  private work: Float64Array;
  private wn = 0;
  private wi = 0;
  private n = 0;
  private i = 0;
  longFrames = 0;
  private sampleStart = 0;

  constructor(size = 600) {
    this.buf = new Float64Array(size);
    this.work = new Float64Array(size);
  }

  recordWork(ms: number) {
    this.work[this.wi] = ms;
    this.wi = (this.wi + 1) % this.work.length;
    if (this.wn < this.work.length) this.wn++;
  }

  record(deltaMs: number) {
    this.buf[this.i] = deltaMs;
    this.i = (this.i + 1) % this.buf.length;
    if (this.n < this.buf.length) this.n++;
    if (deltaMs > 50) this.longFrames++;
  }

  reset() {
    this.n = this.i = this.longFrames = this.wn = this.wi = 0;
    this.sampleStart = performance.now();
  }

  stats() {
    const arr = Array.from(this.buf.subarray(0, this.n)).sort((a, b) => a - b);
    const pick = (q: number) => (arr.length ? arr[Math.min(arr.length - 1, Math.floor(q * arr.length))]! : 0);
    const avg = arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0;
    const work = Array.from(this.work.subarray(0, this.wn)).sort((a, b) => a - b);
    const workP95 = work.length ? work[Math.min(work.length - 1, Math.floor(0.95 * work.length))]! : 0;
    return {
      workP95,
      workMax: work[work.length - 1] ?? 0,
      frames: arr.length,
      fps: avg ? 1000 / avg : 0,
      avg,
      p95: pick(0.95),
      p99: pick(0.99),
      max: arr[arr.length - 1] ?? 0,
      longFrames: this.longFrames,
      sinceMs: performance.now() - this.sampleStart,
    };
  }
}
