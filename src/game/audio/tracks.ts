// Nhạc nền tổng hợp (DECISIONS: A · Điện tử hành động; tiêu đề synth anh hùng ~100 BPM; boss 120 BPM; đêm chậm hơn).
// Mỗi bài là dữ liệu: nhịp, hợp âm theo ô nhịp, và mẫu 16 bước cho từng nhạc cụ. Thay bằng file thật: giữ id bài.
//
// Ký hiệu mẫu: chuỗi 16 ký tự / ô nhịp. Trống: x = đánh, . = nghỉ. Giai điệu: số 1–7 = bậc trong hợp âm/thang,
// + = lên quãng tám, - = nghỉ.

export type Instrument = 'lead' | 'bass' | 'pad' | 'arp' | 'kick' | 'snare' | 'hat';

export interface Track {
  id: string;
  bpm: number;
  /** Âm chủ (MIDI) và thang âm (bậc → bán cung). */
  root: number;
  scale: number[];
  /** Hợp âm mỗi ô nhịp: bậc gốc (0-based trong thang). */
  chords: number[];
  parts: Partial<Record<Instrument, string[]>>;
  gain: number;
}

const MINOR = [0, 2, 3, 5, 7, 8, 10];
const MAJOR = [0, 2, 4, 5, 7, 9, 11];

export const TRACKS: Record<string, Track> = {
  title: {
    id: 'title',
    bpm: 100,
    root: 57, // A3
    scale: MINOR,
    chords: [0, 5, 2, 6], // Am F C G
    gain: 0.5,
    parts: {
      kick: ['x...x...x...x...'],
      snare: ['....x.......x...'],
      hat: ['..x...x...x...x.'],
      bass: ['1.1.1.1.1.1.1.11'],
      pad: ['1...............'],
      lead: ['1--3--5-6--5-3--', '5--3--1-2--3----', '3--5--+1-7--5---', '7--6--5-----5-7-'],
    },
  },
  forest_day: {
    id: 'forest_day',
    bpm: 108,
    root: 60, // C4
    scale: MAJOR,
    chords: [0, 5, 3, 4], // C Am F G
    gain: 0.4,
    parts: {
      kick: ['x.....x...x.....'],
      snare: ['....x.......x...'],
      hat: ['x.x.x.x.x.x.x.xx'],
      bass: ['1...1.5.1...1.5.'],
      arp: ['1351351313513513'],
      pad: ['1...............'],
    },
  },
  forest_night: {
    id: 'forest_night',
    bpm: 84,
    root: 57,
    scale: MINOR,
    chords: [0, 3, 5, 4], // Am Dm F Em
    gain: 0.38,
    parts: {
      kick: ['x.......x.......'],
      hat: ['....x.......x...'],
      bass: ['1.......1...5...'],
      pad: ['1...............'],
      arp: ['1-3-5-3-1-3-5-+1'],
    },
  },
  boss: {
    id: 'boss',
    bpm: 120,
    root: 50, // D3
    scale: MINOR,
    chords: [0, 5, 6, 4], // Dm Bb C A(m)
    gain: 0.5,
    parts: {
      kick: ['x..x..x.x..x..x.'],
      snare: ['....x.......x..x'],
      hat: ['xxxxxxxxxxxxxxxx'],
      bass: ['11.1.11.11.1.111'],
      lead: ['1-1-3-5-6-5-3---', '5-5-6-+1-7-6-5---', '3-3-5-6-7-6-5---', '+1--7--6--5-7---'],
      pad: ['1...............'],
    },
  },
  village: {
    id: 'village',
    bpm: 90,
    root: 53, // F3
    scale: MAJOR,
    chords: [0, 4, 5, 3], // F C Dm Bb
    gain: 0.36,
    parts: {
      kick: ['x.......x.......'],
      hat: ['..x...x...x...x.'],
      bass: ['1...5...1...5...'],
      arp: ['1-5-3-5-1-5-3-5-'],
      pad: ['1...............'],
      lead: ['3---5---6---5---', '2---3---5-------', '6---5---3---2---', '1---------------'],
    },
  },
  // ── Vùng 2–5: cùng khung "điện tử hành động", mỗi vùng một màu (thang, nhịp, mẫu arp). Đêm chậm hơn.
  crystal_mine_day: {
    id: 'crystal_mine_day',
    bpm: 112,
    root: 62, // D4 — tiếng pha lê leng keng
    scale: MINOR,
    chords: [0, 6, 5, 6], // Dm C Bb C
    gain: 0.4,
    parts: {
      kick: ['x...x.....x.x...'],
      snare: ['....x.......x...'],
      hat: ['x.xxx.xxx.xxx.xx'],
      bass: ['1.1...1.5.1...5.'],
      arp: ['1+15+13+11+15+13', '5+13+15+15+13+11'],
      pad: ['1...............'],
    },
  },
  crystal_mine_night: {
    id: 'crystal_mine_night',
    bpm: 88,
    root: 62,
    scale: MINOR,
    chords: [0, 5, 3, 4],
    gain: 0.36,
    parts: {
      kick: ['x.......x.......'],
      hat: ['..x.......x.....'],
      bass: ['1.......5.......'],
      arp: ['1--+1--5--3--+1-'],
      pad: ['1...............'],
    },
  },
  mist_swamp_day: {
    id: 'mist_swamp_day',
    bpm: 100,
    root: 55, // G3 — trầm, đung đưa
    scale: MINOR,
    chords: [0, 3, 0, 4], // Gm Cm Gm Dm
    gain: 0.4,
    parts: {
      kick: ['x.....x.x.......'],
      snare: ['....x.......x...'],
      hat: ['x..x..x.x..x..x.'],
      bass: ['1..1..5.1..1..3.'],
      arp: ['1-3-5-3-1-3-5-7-'],
      pad: ['1...............'],
    },
  },
  mist_swamp_night: {
    id: 'mist_swamp_night',
    bpm: 80,
    root: 55,
    scale: MINOR,
    chords: [0, 5, 3, 4],
    gain: 0.36,
    parts: {
      kick: ['x...........x...'],
      hat: ['......x.......x.'],
      bass: ['1.......3.......'],
      pad: ['1...............'],
      arp: ['1---5---3---+1--'],
    },
  },
  gear_citadel_day: {
    id: 'gear_citadel_day',
    bpm: 118,
    root: 53, // F3 — máy móc, đều tăm tắp
    scale: MINOR,
    chords: [0, 5, 3, 4], // Fm Db Bbm Cm
    gain: 0.42,
    parts: {
      kick: ['x...x...x...x...'],
      snare: ['....x.......x.x.'],
      hat: ['xxxxxxxxxxxxxxxx'],
      bass: ['1.11.1.11.11.1.1'],
      arp: ['1351135113511351'],
      pad: ['1...............'],
    },
  },
  gear_citadel_night: {
    id: 'gear_citadel_night',
    bpm: 92,
    root: 53,
    scale: MINOR,
    chords: [0, 3, 4, 0],
    gain: 0.38,
    parts: {
      kick: ['x.......x.......'],
      hat: ['x.x.x.x.x.x.x.x.'],
      bass: ['1...1...5...1...'],
      arp: ['1-1-3-1-5-1-3-1-'],
      pad: ['1...............'],
    },
  },
  sun_moon_castle_day: {
    id: 'sun_moon_castle_day',
    bpm: 104,
    root: 64, // E4 — anh hùng, sáng
    scale: MAJOR,
    chords: [0, 4, 5, 3], // E B C#m A
    gain: 0.42,
    parts: {
      kick: ['x.....x...x.....'],
      snare: ['....x.......x...'],
      hat: ['..x...x...x...x.'],
      bass: ['1...1.5.1...1.5.'],
      arp: ['1351351313513513'],
      pad: ['1...............'],
      lead: ['5---6---+1--7---', '5---3---2-------', '3---5---6---5---', '+1--------------'],
    },
  },
  sun_moon_castle_night: {
    id: 'sun_moon_castle_night',
    bpm: 86,
    root: 64,
    scale: MINOR,
    chords: [0, 5, 3, 4],
    gain: 0.38,
    parts: {
      kick: ['x.......x.......'],
      hat: ['....x.......x...'],
      bass: ['1.......1...5...'],
      pad: ['1...............'],
      arp: ['1-3-5-+1-5-3-1--'],
    },
  },
};
