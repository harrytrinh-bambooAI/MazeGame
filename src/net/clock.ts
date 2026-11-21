// Đo RTT và độ lệch đồng hồ so với relay (NTP rút gọn): lấy mẫu có RTT thấp nhất trong 8 mẫu gần nhất.
export interface ClockSample {
  rtt: number;
  offset: number;
}

export class ClockSync {
  private samples: ClockSample[] = [];
  /** RTT làm mượt (EWMA) — hiển thị "ping ms". */
  rtt = 0;
  /** serverNow ≈ clientNow + offset. */
  offset = 0;
  has = false;

  constructor(private readonly keep = 8) {}

  /** c = giờ máy lúc gửi ping, s = giờ relay lúc trả lời, recvAt = giờ máy lúc nhận. */
  addSample(c: number, s: number, recvAt: number): void {
    const rtt = Math.max(0, recvAt - c);
    const offset = s - (c + rtt / 2);
    this.samples.push({ rtt, offset });
    if (this.samples.length > this.keep) this.samples.shift();
    this.rtt = this.has ? this.rtt * 0.7 + rtt * 0.3 : rtt;
    this.offset = this.samples.reduce((b, x) => (x.rtt < b.rtt ? x : b)).offset;
    this.has = true;
  }

  reset(): void {
    this.samples = [];
    this.rtt = 0;
    this.offset = 0;
    this.has = false;
  }
}
