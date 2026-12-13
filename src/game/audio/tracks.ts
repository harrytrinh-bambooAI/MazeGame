// Nhạc nền tổng hợp (DECISIONS: A · Điện tử hành động; tiêu đề synth anh hùng ~100 BPM; boss 120 BPM; đêm chậm hơn).
// Mỗi bài là dữ liệu: nhịp, hợp âm theo ô nhịp, và mẫu 16 bước cho từng nhạc cụ. Thay bằng file thật: giữ id bài.
//
// Ký hiệu mẫu: chuỗi 16 ký tự / ô nhịp. Trống: x = đánh, . = nghỉ. Giai điệu: số 1–7 = bậc trong hợp âm/thang,
// + = lên quãng tám, - = nghỉ.

// PD-455 (Vùng 2–5): thêm âm sắc xấp xỉ bằng oscillator WebAudio (không phải mẫu thu âm thật) — brass (kèn đồng),
// bell (chuông pha lê / celesta), marimba, cello, strings (dàn dây), choir (hợp xướng "a", hợp âm như pad),
// guitar (power chord méo), flute (sáo trầm); trống: timpani, anvil (gõ đe/kim loại), tick (tích tắc).
export type Instrument =
  | 'lead' | 'bass' | 'pad' | 'arp' | 'brass' | 'bell' | 'marimba' | 'cello' | 'strings' | 'choir' | 'guitar' | 'flute'
  | 'kick' | 'snare' | 'hat' | 'timpani' | 'anvil' | 'tick';

export const DRUMS: readonly Instrument[] = ['kick', 'snare', 'hat', 'timpani', 'anvil', 'tick'];

export type Parts = Partial<Record<Instrument, string[]>>;

/** Lớp nhạc boss theo giai đoạn (GĐ): chỉ phát khi boss đang ở một trong `phases`; `sky` = pha ngày/đêm riêng của trận (rồng GĐ2). */
export interface Layer {
  phases: number[];
  sky?: 'day' | 'night';
  parts: Parts;
}

export interface Track {
  id: string;
  bpm: number;
  /** Âm chủ (MIDI) và thang âm (bậc → bán cung). */
  root: number;
  scale: number[];
  /** Hợp âm mỗi ô nhịp: bậc gốc (0-based trong thang). */
  chords: number[];
  parts: Parts;
  /** Lớp thêm theo giai đoạn boss (chỉ bài boss). */
  layers?: Layer[];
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
      lead: ['1-1-3-5-6-5-3---', '5-5-6-+1-7-6-5--', '3-3-5-6-7-6-5---', '+1--7--6--5-7---'],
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
  // ── Vùng 2–5 (PD-455, M4-REGIONS §2–§5 "Âm"): mỗi vùng ngày / đêm / boss. Khung "điện tử hành động" (DECISIONS A).
  // Mỏ Pha Lê §2: ngày synth bass + gõ kim loại + kèn đồng ~112; đêm pad lạnh + chuông pha lê ~80;
  // boss điện tử + rock 126, celesta; GĐ2 thêm arpeggio + dàn dây.
  crystal_mine_day: {
    id: 'crystal_mine_day',
    bpm: 112,
    root: 62, // D4 — leng keng pha lê
    scale: MINOR,
    chords: [0, 6, 5, 6], // Dm C Bb C
    gain: 0.4,
    parts: {
      kick: ['x...x.....x.x...'],
      snare: ['....x.......x...'],
      hat: ['x.x.x.x.x.x.x.xx'],
      anvil: ['..x.....x.x...x.'],
      bass: ['1.1.1.5.1.1.1.5.', '1.1.1.3.5.3.1.5.'],
      brass: ['1---3---5-------', '6---5---3-------', '1---3---5---6---', '5-------3-------'],
      pad: ['1...............'],
    },
  },
  crystal_mine_night: {
    id: 'crystal_mine_night',
    bpm: 80,
    root: 62,
    scale: MINOR,
    chords: [0, 5, 3, 4],
    gain: 0.36,
    parts: {
      kick: ['x.......x.......'],
      hat: ['..x.......x.....'],
      bass: ['1.......5.......'],
      pad: ['1...............'],
      bell: ['1---5---+1------', '3-------5---3---'],
    },
  },
  crystal_mine_boss: {
    id: 'crystal_mine_boss',
    bpm: 126,
    root: 50, // D3
    scale: MINOR,
    chords: [0, 5, 6, 4],
    gain: 0.48,
    parts: {
      kick: ['x..x..x.x..x..x.'],
      snare: ['....x.......x..x'],
      hat: ['xxxxxxxxxxxxxxxx'],
      bass: ['11.1.11.11.1.111'],
      guitar: ['1.....1.1.....1.'],
      lead: ['1-1-3-5-6-5-3---', '5-5-6-+1-7-6-5--', '3-3-5-6-7-6-5---', '+1--7--6--5-7---'],
      bell: ['5.......3.......', '+1......5.......'],
    },
    layers: [
      { phases: [2, 3], parts: { arp: ['1351351313513513'], strings: ['1-------3-------'] } },
    ],
  },
  // Đầm Sương Mù §3: ngày synth bass + trống điện tử + marimba ~100; đêm pad tối + cello ~80;
  // boss điện tử + dàn nhạc 120, marimba + sáo trầm; GĐ2 pad mờ; GĐ3 guitar + dàn dây + hợp xướng "a".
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
      marimba: ['1.3.5.3.1.5.3.5.', '5.3.1.3.5.+1.5.3'],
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
      pad: ['1...............'],
      cello: ['1-------5-------', '3-------1-------'],
    },
  },
  mist_swamp_boss: {
    id: 'mist_swamp_boss',
    bpm: 120,
    root: 55,
    scale: MINOR,
    chords: [0, 5, 3, 4], // Gm Eb Cm Dm
    gain: 0.48,
    parts: {
      kick: ['x..x..x.x..x..x.'],
      snare: ['....x.......x...'],
      hat: ['x.xxx.xxx.xxx.xx'],
      bass: ['11.1.11.11.1.111'],
      marimba: ['1.3.5.1.3.5.1.3.', '5.3.1.5.3.1.5.3.'],
      flute: ['5-------3---1---', '6-------5-------'],
    },
    layers: [
      { phases: [2, 3], parts: { pad: ['1...............'] } },
      { phases: [3], parts: { guitar: ['1.....1.1.....1.'], strings: ['1-------5-------'], choir: ['1...............'] } },
    ],
  },
  // Thành Cổ Bánh Răng §4: ngày dàn nhạc + trống công nghiệp ~120; đêm synth arp + tích tắc ~90;
  // boss rock dàn nhạc 132, gõ đe/bánh răng; GĐ2 + guitar; GĐ3 + dây + hợp xướng (BUG-H-12).
  gear_citadel_day: {
    id: 'gear_citadel_day',
    bpm: 120,
    root: 53, // F3 — máy móc, đều tăm tắp
    scale: MINOR,
    chords: [0, 5, 3, 4], // Fm Db Bbm Cm
    gain: 0.42,
    parts: {
      kick: ['x...x...x...x...'],
      snare: ['....x.......x.x.'],
      anvil: ['x.x...x.x.x...x.'],
      hat: ['xxxxxxxxxxxxxxxx'],
      bass: ['1.11.1.11.11.1.1'],
      strings: ['1-------3-------', '5-------3-------'],
      brass: ['1---1-3-5-------', '5---3---1-------'],
    },
  },
  gear_citadel_night: {
    id: 'gear_citadel_night',
    bpm: 90,
    root: 53,
    scale: MINOR,
    chords: [0, 3, 4, 0],
    gain: 0.38,
    parts: {
      kick: ['x.......x.......'],
      tick: ['x...x...x...x...'],
      bass: ['1...1...5...1...'],
      arp: ['1-1-3-1-5-1-3-1-', '1-3-5-+1-5-3-1-3'],
      pad: ['1...............'],
    },
  },
  gear_citadel_boss: {
    id: 'gear_citadel_boss',
    bpm: 132,
    root: 53,
    scale: MINOR,
    chords: [0, 5, 6, 4], // Fm Db Eb Cm
    gain: 0.48,
    parts: {
      kick: ['x..xx.x.x..xx.x.'],
      snare: ['....x.......x..x'],
      hat: ['xxxxxxxxxxxxxxxx'],
      anvil: ['x.....x...x.....'],
      bass: ['11.1.11.11.1.111'],
      brass: ['1---3---5---6---', '5---3---1-------'],
      lead: ['1-1-3-5-6-5-3---', '5-5-6-+1-7-6-5--'],
    },
    layers: [
      { phases: [2, 3], parts: { guitar: ['1.1...1.1.1...1.'] } },
      { phases: [3], parts: { strings: ['1-------3-------'], choir: ['1...............'] } },
    ],
  },
  // Lâu Đài Nhật Nguyệt §5: ngày dàn dây + kèn đồng ~120; đêm choir pad + arp + timpani ~96;
  // boss cuối 140 rock dàn nhạc + điện tử; GĐ2 hai lớp theo pha (ngày kèn đồng, đêm pad + chuông); GĐ3 chủ đề game.
  sun_moon_castle_day: {
    id: 'sun_moon_castle_day',
    bpm: 120,
    root: 64, // E4 — anh hùng, sáng
    scale: MAJOR,
    chords: [0, 4, 5, 3], // E B C#m A
    gain: 0.42,
    parts: {
      kick: ['x.....x...x.....'],
      snare: ['....x.......x...'],
      hat: ['..x...x...x...x.'],
      bass: ['1...1.5.1...1.5.'],
      strings: ['1-------3-------', '5-------3-------'],
      brass: ['5---6---+1--7---', '5---3---2-------', '3---5---6---5---', '+1--------------'],
    },
  },
  sun_moon_castle_night: {
    id: 'sun_moon_castle_night',
    bpm: 96,
    root: 64,
    scale: MINOR,
    chords: [0, 5, 3, 4],
    gain: 0.38,
    parts: {
      timpani: ['x.......x...x...'],
      hat: ['....x.......x...'],
      bass: ['1.......1...5...'],
      choir: ['1...............'],
      arp: ['1-3-5-+1-5-3-1--'],
    },
  },
  sun_moon_castle_boss: {
    id: 'sun_moon_castle_boss',
    bpm: 140,
    root: 52, // E3
    scale: MINOR,
    chords: [0, 5, 6, 4], // Em C D B(m)
    gain: 0.5,
    parts: {
      kick: ['x..x..x.x..x..x.'],
      snare: ['....x.......x..x'],
      hat: ['xxxxxxxxxxxxxxxx'],
      timpani: ['x...............'],
      bass: ['11.1.11.11.1.111'],
      guitar: ['1.....1.1.....1.'],
      strings: ['1-------5-------'],
    },
    layers: [
      { phases: [2], sky: 'day', parts: { brass: ['1---3---5---6---', '5---3---1-------'] } },
      { phases: [2], sky: 'night', parts: { pad: ['1...............'], bell: ['5.......3.......', '+1......5.......'] } },
      // GĐ3: chủ đề game = giai điệu bài tiêu đề (`title`).
      { phases: [3], parts: { lead: ['1--3--5-6--5-3--', '5--3--1-2--3----', '3--5--+1-7--5---', '7--6--5-----5-7-'], brass: ['1---------------'] } },
    ],
  },
};
