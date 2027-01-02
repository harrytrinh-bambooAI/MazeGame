#!/usr/bin/env node
// Tạo sẵn giọng đọc (Google Cloud TTS, vi-VN-Chirp3-HD-Charon, tốc độ 0,9 — giống video) cho MỌI câu app đọc to + toàn bộ thoại nhiệm vụ.
// Dùng:  TTS_KEY_FILE=<đường dẫn tệp khoá> node tools/tts-gen.mjs [--dry] [--max N]
// Ra  :  public/audio/voice/<hash>.mp3 (mono 24 kHz 32 kbps) + public/audio/voice/manifest.json ({voice, rate, files: {câu → tệp}}).
// Cache: tên tệp = sha1(voice|rate|câu); chạy lại chỉ tạo câu mới/đổi; tệp mồ côi (câu đã bỏ/đổi) bị xoá.
// Khoá chỉ đọc từ TTS_KEY_FILE lúc chạy, KHÔNG in / log / ghi ra đâu. Chỉ văn bản câu được gửi lên API. API lỗi thì dừng.
// Nguồn câu (phải khớp những chỗ app gọi speech.speak — test src/app/voiceCoverage.test.ts canh lệch):
//   src/app/tutorials.ts (thẻ hướng dẫn: `tiêu đề. short` và `tiêu đề. body`; biến thể chạm của thẻ 'move'),
//   src/ui/coach.tsx (META touch/keys + 'Giỏi quá!'), src/content/data/story.json + npcs.json (thoại nhiệm vụ: `Tên người nói. câu`, giữ NGUYÊN VĂN),
//   câu ghép của App.ts (src/app/storySpeech.ts), chọn quà boss, bật Đọc to, lối thoát từng vùng, dấu giả.
// Phiên bản: v1.02 · 2027-01-02 · Jarvis
// Lịch sử: v1.02 · thêm câu 1.0.3 (VOICE-103) ‖ v1.01 · thêm câu ghép của App.ts (storySpeech.ts) ‖ v1.00 · tạo
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
export const VOICE = 'vi-VN-Chirp3-HD-Charon';
export const RATE = 0.9;
const OUT = join(ROOT, 'public/audio/voice');

export const normalize = (t) => t.replace(/\s+/g, ' ').trim();
export const fileOf = (text) => createHash('sha1').update(`${VOICE}|${RATE}|${text}`).digest('hex').slice(0, 20) + '.mp3';
const json = (p) => JSON.parse(readFileSync(join(ROOT, p), 'utf8'));

/** Gom mọi câu cần đọc: Map câu (đã chuẩn hóa) → nguồn. */
export async function collectTexts() {
  const out = new Map();
  // K-260101-428: câu nào có trong bảng thì giọng đọc câu mới (bảng dùng chung với src/app/speech.ts).
  const voiced = json('src/app/voiceKeys.json');
  const add = (t, src) => {
    const n = normalize(voiced[normalize(t)] ?? t);
    if (n && !out.has(n)) out.set(n, src);
  };
  // 1. Thẻ hướng dẫn
  const { TUTORIALS } = await import(pathToFileURL(join(ROOT, 'src/app/tutorials.ts')).href);
  for (const t of Object.values(TUTORIALS)) {
    add(`${t.title}. ${t.short}`, `tutorial:${t.id}`);
    add(`${t.title}. ${t.body}`, `tutorial:${t.id}`);
  }
  const mv = TUTORIALS.move;
  if (mv) {
    add(`${mv.title}. Bấm W A S D để đi, J để đánh.`, 'tutorial:move:keys');
    add(`${mv.title}. Đặt ngón tay ở nửa trái màn hình rồi kéo để đi. Chạm nút J để đánh; nút E để mở rương, cửa và nói chuyện.`, 'tutorial:move:touch');
    add(`${mv.title}. ${mv.short}`, 'tutorial:move');
  }
  // 2. Coach
  const coach = readFileSync(join(ROOT, 'src/ui/coach.tsx'), 'utf8');
  const meta = coach.slice(coach.indexOf('const META'), coach.indexOf('const rectOf'));
  for (const m of meta.matchAll(/\b(?:touch|keys): '((?:[^'\\]|\\.)*)'/g)) add(m[1].replace(/\\'/g, "'"), 'coach');
  add('Giỏi quá!', 'coach');
  // 3. Thoại nhiệm vụ / truyện (nguyên văn; tên người nói theo npcs.json như app: speakerRename)
  const story = json('src/content/data/story.json');
  const rename = new Map();
  for (const n of json('src/content/data/npcs.json')) {
    const old = n.storyId ? story.npcs?.[n.storyId]?.name : undefined;
    if (old && old !== n.name) rename.set(old, n.name);
  }
  for (const [id, d] of Object.entries(story.dialogues)) {
    for (const lines of Object.values(d)) {
      if (!Array.isArray(lines)) continue;
      for (const l of lines) add(`${rename.get(l.who) ?? l.who}. ${l.text}`, `dialogue:${id}`);
    }
  }
  // 3b. Câu App.ts GHÉP (bảng nhiệm vụ, Hướng dẫn, rương chọn 1, thoại dự phòng, EP01): tập hữu hạn từ src/app/storySpeech.ts
  const ss = await import(pathToFileURL(join(ROOT, 'src/app/storySpeech.ts')).href);
  const npcList = json('src/content/data/npcs.json');
  const composed = ss.storyComposedTexts({
    story,
    regions: json('src/content/data/regions.json'),
    rarities: json('src/content/data/rarities.json'),
    npcs: npcList,
    epilogueNpcs: ['bao', 'thiet', 'da'], // = App.EPILOGUE_NPCS (test voiceCoverage canh lệch)
    speakerRename: rename,
  });
  for (const [t, src] of composed) add(t, src);
  add(ss.OFFLINE_SPEECH, 'lobbyOffline');
  add('🔒 Vật nhiệm vụ', 'questItemReason'); // = QUEST_ITEM_REASON (domain/items/items.ts)
  // 3c. Nhắc nhiệm vụ (VOICE-NUDGE-01): `mục tiêu. hướng dẫn` theo loại, nguồn content/voiceNudge.json
  const vn = await import(pathToFileURL(join(ROOT, 'src/app/voiceNudge.ts')).href);
  for (const [t, src] of vn.nudgeTexts(json('src/content/data/voiceNudge.json'))) add(t, src);
  // 4. Câu lẻ trong app
  add('Chọn một món quà nhé!', 'bossPick');
  add('Đọc to đã bật', 'readAloud');
  add('Dấu giả! Tìm dấu khác.', 'fakeClue');
  // 5. Câu lẻ ở sảnh / tài khoản / đổi đồ / thắng (IN-11, 26/12): nguyên văn như trong src/ui (lobby, lobbyNet, accountId, accountPin, trade, victory)
  for (const [t, src] of [
    ['Chơi ở nhà, hay với bạn ở xa?', 'lobbyNet:intro'],
    ['Cần máy tính ở nhà bật máy chủ', 'lobbyNet:noserver'],
    ['Hỏi bố mẹ nhé', 'lobbyNet:parent'],
    ['Chưa có đường Internet', 'lobbyNet:nobuild'],
    ['Mất mạng rồi. Bấm thử lại nhé', 'lobbyNet:offline'],
    ['Chưa nối được Internet. Bấm thử lại, hoặc đổi cách chơi nhé!', 'lobby:offlineNet'],
    ['Chờ bạn vào nhé', 'lobby:nudge'],
    ['Đội trưởng chọn bản đồ', 'lobby:nudge'],
    ['Có bạn chưa vào được. Đổi nhân vật nhé', 'lobby:nudge'],
    ['Có bạn chưa vào được. Chọn cách chơi khác nhé.', 'lobby:nudge'],
    ['Chờ đội trưởng chọn nhé.', 'lobby:nudge'],
    ['Trò này mỗi lượt 3 bạn. Con chờ tới lượt nhé.', 'lobby:turn'],
    ['Cách chơi mới, con cần cập nhật game.', 'lobby:nudge'],
    ['Cần có mạng để nhận ID nhé', 'account'],
    ['Chờ một chút nhé', 'account'],
    ['ID chưa đúng, thử lại nhé', 'account'],
    ['Chưa có mạng. Nhờ bố mẹ bật mạng rồi thử lại nhé', 'account'],
    ['Chưa giống nhau, thử lại nhé', 'account'],
    ['Sai nhiều lần, chờ một chút nhé', 'account'],
    ['Sai rồi, thử lại nhé', 'account'],
    ['Có bạn chưa vào được màn này.', 'victory'],
    ['Bạn nhận được lời mời đổi đồ.', 'trade'],
    ['Bạn đồng ý đổi chưa?', 'trade'],
    ['Đổi xong rồi!', 'trade'],
    ['Chưa đủ vàng.', 'trade'],
    ['Balo đầy.', 'trade'],
    ['Bạn đang đổi với người khác.', 'trade'],
    ['Chưa đổi.', 'trade'],
    ['Mất mạng, đã huỷ.', 'trade'],
  ]) add(t, src);
  for (const r of json('src/content/data/regions.json')) add(`Ra lối thoát để mở cổng ${r.name}!`, `exitGuide:${r.id}`);
  // 5b. Câu trong ván «Giữ Cổng» và «Giữ Đèn» (US-102 mục 5)
  const { HOLD_LINES, LAMP_LINES } = await import(pathToFileURL(join(ROOT, 'src/domain/holdGate.ts')).href);
  for (const [id, t] of Object.entries({ ...HOLD_LINES, ...LAMP_LINES })) add(t, `hold:${id}`);
  // 5c. Thẻ khoá (US-103-PHAN-KHOA): hai câu hẹn + mọi câu nói cách mở (chữ đọc, không hình)
  const { lockVoiceTexts } = await import(pathToFileURL(join(ROOT, 'src/domain/lockLines.ts')).href);
  for (const t of lockVoiceTexts({ regions: json('src/content/data/regions.json'), story: json('src/content/data/story.json'), coopQuests: json('src/content/data/coopQuests.json').quests })) add(t, 'lock');
  // 6. Màn chọn trò, chọn vùng (US-102): câu của trò; tên vùng rồi câu của vùng (đọc thành hai câu, = regionLines trong src/ui/modeHow.tsx)
  for (const m of json('src/content/data/modes.json')) add(m.line, `mode:${m.id}`);
  for (const r of json('src/content/data/regions.json')) {
    add(r.name, `modeRegion:${r.id}`);
    add(r.modeLine ?? r.blurb, `modeRegion:${r.id}`);
  }
  // 7. Bản 1.0.3 (Docs/product/VOICE-103.md): tên rồi câu của nhiệm vụ đội; tên vai ở màn thắng; câu về hệ, Phản Ứng Hệ, Thử Đội
  for (const q of json('src/content/data/coopQuests.json').quests) {
    add(q.title, `coopName:${q.id}`);
    if (q.line) add(q.line, `coopLine:${q.id}`);
  }
  const { ROLE_MARKS } = await import(pathToFileURL(join(ROOT, 'src/party/roleBadge.ts')).href);
  for (const [id, b] of Object.entries(ROLE_MARKS)) add(b.label, `role:${id}`);
  for (const [t, src] of [
    ['Mũi tên lên là đánh mạnh đó!', 'he:V1'],
    ['Nhìn hình dưới chân quái, rồi chọn chiêu.', 'he:V2'],
    ['Thuốc giúp bạn nào cũng được.', 'he:V3'],
    ['Hai màu gặp nhau, nổ vui chưa!', 'react:V1'],
    ['Hơi Nước', 'react:V2'],
    ['Cuộn Lửa', 'react:V3'],
    ['Giật Lan', 'react:V4'],
    ['Thú Bóng', 'react:V5'],
    ['Bong Bóng Bay', 'react:V6'],
    ['Thuốc Lâu', 'react:V7'],
    ['Cùng nhau hạ Rắn Độc Sương, mỗi bạn một việc!', 'coopTrial'],
  ]) add(t, src);
  return out;
}

function apiKey() {
  const f = process.env.TTS_KEY_FILE;
  if (!f) throw new Error('Thiếu biến môi trường TTS_KEY_FILE (đường dẫn tệp khoá)');
  const raw = readFileSync(f, 'utf8');
  const m = raw.match(/AIza[0-9A-Za-z_-]{30,}/);
  return m ? m[0] : raw.trim().split('=').pop().trim();
}

async function synth(text, key) {
  const body = JSON.stringify({ input: { text }, voice: { languageCode: 'vi-VN', name: VOICE }, audioConfig: { audioEncoding: 'MP3', speakingRate: RATE } });
  for (let attempt = 0; attempt < 6; attempt++) {
    let res;
    try {
      res = await fetch('https://texttospeech.googleapis.com/v1/text:synthesize', { method: 'POST', headers: { 'x-goog-api-key': key, 'content-type': 'application/json' }, body });
    } catch (e) {
      throw new Error(`TTS LỖI mạng: ${e?.name ?? 'Error'} (dừng, không đổi dịch vụ)`); // không in URL / khoá
    }
    if (res.ok) return Buffer.from((await res.json()).audioContent, 'base64');
    if (res.status === 429 || res.status >= 500) {
      await new Promise((r) => setTimeout(r, 2000 * 2 ** attempt));
      continue;
    }
    let msg = '';
    try {
      msg = String((await res.json())?.error?.message ?? '').slice(0, 160);
    } catch {}
    throw new Error(`TTS LỖI HTTP ${res.status}: ${msg} (dừng, không đổi dịch vụ)`);
  }
  throw new Error('TTS LỖI: quá hạn mức/thử lại nhiều lần (dừng)');
}

function compress(buf) {
  try {
    return execFileSync('ffmpeg', ['-v', 'error', '-i', 'pipe:0', '-ac', '1', '-ar', '24000', '-b:a', '32k', '-f', 'mp3', 'pipe:1'], { input: buf, maxBuffer: 64 << 20 });
  } catch {
    return buf; // không có ffmpeg: giữ nguyên bản Google
  }
}

async function main() {
  const dry = process.argv.includes('--dry');
  const mi = process.argv.indexOf('--max');
  const max = mi > 0 ? Number(process.argv[mi + 1]) : Infinity;
  const texts = await collectTexts();
  mkdirSync(OUT, { recursive: true });
  const todo = [...texts.keys()].filter((t) => !existsSync(join(OUT, fileOf(t))));
  console.log(`Câu cần đọc: ${texts.size} · đã có tệp: ${texts.size - todo.length} · cần tạo: ${todo.length}${dry ? ' (--dry: không gọi API)' : ''}`);
  if (!dry && todo.length) {
    const key = apiKey();
    const queue = todo.slice(0, max);
    let done = 0;
    const worker = async () => {
      for (let t = queue.shift(); t !== undefined; t = queue.shift()) {
        writeFileSync(join(OUT, fileOf(t)), compress(await synth(t, key)));
        if (++done % 25 === 0) console.log(`  … ${done}/${Math.min(todo.length, max)}`);
      }
    };
    await Promise.all([worker(), worker(), worker()]);
  }
  // Manifest chỉ gồm câu đã có tệp; xoá tệp mồ côi.
  const files = {};
  for (const t of [...texts.keys()].sort()) if (existsSync(join(OUT, fileOf(t)))) files[t] = fileOf(t);
  if (!dry) {
    const keep = new Set(Object.values(files));
    for (const f of readdirSync(OUT)) if (f.endsWith('.mp3') && !keep.has(f)) rmSync(join(OUT, f));
    writeFileSync(join(OUT, 'manifest.json'), JSON.stringify({ voice: VOICE, rate: RATE, files }, null, 1) + '\n');
  }
  const n = Object.keys(files).length;
  const bytes = Object.values(files).reduce((a, f) => a + statSync(join(OUT, f)).size, 0);
  console.log(`Manifest: ${n}/${texts.size} câu · tổng ${(bytes / 1024 / 1024).toFixed(2)} MB`);
  if (n < texts.size && !dry && !Number.isFinite(max)) process.exitCode = 1;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) main().catch((e) => (console.error(String(e?.message ?? e)), process.exit(1)));
