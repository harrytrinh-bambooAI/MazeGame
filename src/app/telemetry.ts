// Nhật ký chơi thử CỤC BỘ (Input 21.2) — không gửi đi đâu, không có thông tin cá nhân. Phụ huynh/nhóm phát triển
// xem & xuất ở Cài đặt. Dùng để cân bằng: chỗ nào trẻ bị hạ nhiều, kẹt lâu, cần gợi ý, mở-đóng shop lặp…
export interface RunLog {
  levelId: string;
  startedAt: number;
  endedAt?: number;
  completed: boolean;
  timeMs: number;
  downs: number;
  hints: number;
  questsDone: number;
  chests: number;
}

export interface TelemetryData {
  runs: RunLog[];
  shopOpens: number;
  autoSold: number;
  tutorialsShown: number;
  sessions: number;
}

const KEY = 'mca.playtest.v1';
const MAX_RUNS = 200;

export class Telemetry {
  data: TelemetryData;
  private run: RunLog | null = null;

  constructor() {
    let d: TelemetryData | null = null;
    try {
      d = JSON.parse(globalThis.localStorage?.getItem(KEY) ?? 'null') as TelemetryData | null;
    } catch {
      d = null;
    }
    this.data = d ?? { runs: [], shopOpens: 0, autoSold: 0, tutorialsShown: 0, sessions: 0 };
    this.data.sessions++;
    this.save();
  }

  private save() {
    try {
      globalThis.localStorage?.setItem(KEY, JSON.stringify(this.data));
    } catch {
      // bỏ qua
    }
  }

  startRun(levelId: string) {
    this.endRun(false);
    if (levelId === 'village') return;
    this.run = { levelId, startedAt: Date.now(), completed: false, timeMs: 0, downs: 0, hints: 0, questsDone: 0, chests: 0 };
  }

  endRun(completed: boolean, timeMs?: number) {
    if (!this.run) return;
    this.run.completed = completed;
    this.run.endedAt = Date.now();
    this.run.timeMs = timeMs ?? this.run.endedAt - this.run.startedAt;
    this.data.runs = [...this.data.runs, this.run].slice(-MAX_RUNS);
    this.run = null;
    this.save();
  }

  count(field: 'downs' | 'hints' | 'questsDone' | 'chests') {
    if (this.run) this.run[field]++;
  }

  bump(field: 'shopOpens' | 'autoSold' | 'tutorialsShown', n = 1) {
    this.data[field] += n;
    this.save();
  }

  summary() {
    const runs = this.data.runs;
    const done = runs.filter((r) => r.completed);
    const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
    return {
      runs: runs.length,
      completed: done.length,
      avgMinutes: avg(done.map((r) => r.timeMs / 60000)),
      downsPerRun: avg(runs.map((r) => r.downs)),
      hintsPerRun: avg(runs.map((r) => r.hints)),
      questsDone: runs.reduce((a, r) => a + r.questsDone, 0),
      shopOpens: this.data.shopOpens,
      autoSold: this.data.autoSold,
      sessions: this.data.sessions,
    };
  }

  reset() {
    this.data = { runs: [], shopOpens: 0, autoSold: 0, tutorialsShown: 0, sessions: 1 };
    this.save();
  }
}
