// Đọc & kiểm tra art/spec/<atlas>.json và file SVG nguồn. Mọi lỗi gom lại, báo tiếng Việt.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { KIDS, loadPairStyle, pairClip } from './pair.mjs';

export const FACINGS = ['down', 'side', 'up'];
export const FRAME_EVENTS = ['hit', 'release', 'step', 'block', 'core'];
export const KIND_SIZE = { sprite: 128, still: 128, tile: 64, icon: 64, scene: 480 };
/** Chiều cao khung khi khác chiều rộng (tranh cảnh 16:9 — cảnh kết X-33). Loại khác: vuông. */
export const KIND_H = { scene: 270 };
export const kindH = (kind) => KIND_H[kind] ?? KIND_SIZE[kind];
export const KIND_DIR = { sprite: 'sprites', tile: 'tiles', icon: 'icons', scene: 'scenes' };
const NAME_RE = /^[a-z0-9][a-z0-9_]*$/;

export const pad2 = (n) => String(n).padStart(2, '0');

/** Đọc viewBox của thẻ <svg> gốc; trả chuỗi lỗi hoặc null nếu đúng. */
export function checkViewBox(svgText, size, h = size) {
  const m = svgText.match(/<svg\b[^>]*>/);
  if (!m) return 'không tìm thấy thẻ <svg>';
  const vb = m[0].match(/\bviewBox\s*=\s*["']([^"']+)["']/);
  if (!vb) return `thiếu viewBox (cần "0 0 ${size} ${h}")`;
  const nums = vb[1].trim().split(/[\s,]+/).map(Number);
  if (nums.length !== 4 || nums[0] !== 0 || nums[1] !== 0 || nums[2] !== size || nums[3] !== h)
    return `sai viewBox "${vb[1]}" (cần "0 0 ${size} ${h}")`;
  return null;
}

function listDir(dir) {
  return existsSync(dir) ? readdirSync(dir).filter((f) => !f.startsWith('.')).sort() : [];
}

/** Ghép đầu bé vào mọi khung của thân: điền `svg` cho từng khung (DN-7). Khung của cặp không có file riêng trên đĩa. */
export function composePair(artDir, spec, frames, clips, style = loadPairStyle(artDir)) {
  const spriteDir = join(artDir, 'sprites');
  const read = (name) => readFileSync(join(spriteDir, spec.body, `${name}.svg`), 'utf8');
  const byName = new Map(frames.map((f) => [f.name, f]));
  for (const c of clips) {
    const svgs = pairClip({ body: spec.body, kid: spec.kid, facing: c.facing, clip: c.clip, loop: c.loop, svgs: c.frames.map(read), rest: read(`idle_${c.facing}/00`), spriteDir, style });
    c.frames.forEach((n, i) => (byName.get(n).svg = svgs[i]));
  }
}

/** Khung đứng yên mặt trước của một nhân vật: thân gốc ("mage_f") hoặc cặp ("mage_f_sua"). Dùng cho hero_stills và chân dung. */
export function stillSvg(artDir, hero) {
  const [, body, kid] = /^(.+?_[mf])(?:_([a-z]+))?$/.exec(hero) ?? [];
  if (!body || (kid && !KIDS[kid])) throw new Error(`không hiểu tên nhân vật "${hero}"`);
  const svg = readFileSync(join(artDir, 'sprites', body, 'idle_down/00.svg'), 'utf8');
  if (!kid) return svg;
  return pairClip({ body, kid, facing: 'down', clip: 'idle', loop: false, svgs: [svg], rest: svg, spriteDir: join(artDir, 'sprites'), style: loadPairStyle(artDir) })[0];
}

/**
 * Đọc mọi spec, kiểm hợp lệ, liệt kê khung nguồn. `only` = chỉ đọc các atlas này.
 * @returns {{atlases: object[], errors: string[], warnings: string[]}}
 */
export function loadArt(artDir, only) {
  const errors = [];
  const warnings = [];
  const atlases = [];
  const specDir = join(artDir, 'spec');
  const specFiles = listDir(specDir).filter((f) => f.endsWith('.json') && (!only || only.includes(f.slice(0, -5))));
  for (const a of only ?? []) if (!specFiles.includes(`${a}.json`)) errors.push(`--only: không có art/spec/${a}.json`);
  if (specFiles.length === 0) errors.push(`Không có file spec nào trong ${specDir}`);

  for (const file of specFiles) {
    const where = `art/spec/${file}`;
    let spec;
    try {
      spec = JSON.parse(readFileSync(join(specDir, file), 'utf8'));
    } catch (e) {
      errors.push(`${where}: JSON lỗi cú pháp — ${e.message}`);
      continue;
    }
    const atlas = spec.atlas;
    if (typeof atlas !== 'string' || !NAME_RE.test(atlas)) {
      errors.push(`${where}: "atlas" phải là chuỗi chữ thường/số/gạch dưới, đang là ${JSON.stringify(atlas)}`);
      continue;
    }
    if (file !== `${atlas}.json`) errors.push(`${where}: tên file phải trùng tên atlas ("${atlas}.json")`);
    if (typeof spec.bundle !== 'string' || !NAME_RE.test(spec.bundle))
      errors.push(`${where}: "bundle" phải là chuỗi (core, forest…), đang là ${JSON.stringify(spec.bundle)}`);

    // Ảnh đứng yên của nhân vật (DN-7): một khung 128×128 mỗi nhân vật, không có clip.
    if (spec.stills !== undefined) {
      const frames = [];
      for (const hero of Array.isArray(spec.stills) ? spec.stills : []) {
        try {
          frames.push({ name: hero, file: '', rel: `${where} › ${hero}`, group: hero, svg: stillSvg(artDir, hero) });
        } catch (e) {
          errors.push(`${where} › "${hero}": ${e.message}`);
        }
      }
      if (!frames.length) errors.push(`${where}: "stills" phải là danh sách tên nhân vật`);
      for (const fr of frames) [fr.w, fr.h] = [KIND_SIZE.still, kindH('still')];
      atlases.push({ atlas, bundle: spec.bundle, kind: 'still', size: KIND_SIZE.still, h: kindH('still'), frames, clips: [] });
      continue;
    }
    // Cặp "bé + nghề khác" (DN-7): mượn clip của thân, khung ghép trong bộ nhớ.
    const pair = spec.body !== undefined;
    if (pair) {
      const bodySpec = join(specDir, `${spec.body}.json`);
      if (!KIDS[spec.kid] || atlas !== `${spec.body}_${spec.kid}` || !/_[mf]$/.test(spec.body) || !existsSync(bodySpec)) {
        errors.push(`${where}: cặp cần "body" là thân nghề có spec, "kid" là ${Object.keys(KIDS).join(' | ')}, tên atlas "<body>_<kid>"`);
        continue;
      }
      spec.kind = 'sprite';
      spec.clips = JSON.parse(readFileSync(bodySpec, 'utf8')).clips;
    }

    // Xác định loại atlas theo thư mục nguồn tồn tại.
    const kinds = Object.keys(KIND_DIR).filter((k) => existsSync(join(artDir, KIND_DIR[k], atlas)));
    if (spec.kind !== undefined && !KIND_DIR[spec.kind])
      errors.push(`${where}: "kind" chỉ nhận sprite | tile | icon | scene`);
    let kind = spec.kind ?? (spec.clips ? 'sprite' : kinds[0]);
    if (!kind) {
      errors.push(`${where}: không thấy thư mục nguồn art/sprites/${atlas}, art/tiles/${atlas} hay art/icons/${atlas}`);
      continue;
    }
    if (!spec.kind && !spec.clips && kinds.length > 1)
      errors.push(`${where}: atlas "${atlas}" có ở nhiều thư mục (${kinds.join(', ')}) — thêm "kind" vào spec để chọn`);
    const srcDir = join(artDir, KIND_DIR[kind], pair ? spec.body : atlas);
    if (!existsSync(srcDir)) {
      errors.push(`${where}: thiếu thư mục nguồn art/${KIND_DIR[kind]}/${atlas}`);
      continue;
    }
    const size = KIND_SIZE[kind];
    const h = kindH(kind);
    const frames = []; // {name, file, group}
    const clips = [];

    if (kind === 'sprite') {
      if (!spec.clips || typeof spec.clips !== 'object' || Object.keys(spec.clips).length === 0) {
        errors.push(`${where}: atlas sprite cần "clips" (ít nhất 1 clip)`);
        continue;
      }
      const usedDirs = new Set();
      for (const clipName of Object.keys(spec.clips).sort()) {
        const c = spec.clips[clipName];
        const cw = `${where} › clip "${clipName}"`;
        if (!NAME_RE.test(clipName)) errors.push(`${cw}: tên clip chỉ dùng chữ thường/số/gạch dưới`);
        if (!Number.isInteger(c.frames) || c.frames < 1) errors.push(`${cw}: "frames" phải là số nguyên ≥ 1`);
        if (typeof c.fps !== 'number' || !(c.fps > 0) || c.fps > 60) errors.push(`${cw}: "fps" phải trong (0, 60]`);
        if (typeof c.loop !== 'boolean') errors.push(`${cw}: "loop" phải là true/false`);
        const facings = c.facings ?? ['down'];
        if (!Array.isArray(facings) || facings.length === 0 || facings.some((f) => !FACINGS.includes(f)))
          errors.push(`${cw}: "facings" chỉ gồm down | side | up, đang là ${JSON.stringify(c.facings)}`);
        else if (new Set(facings).size !== facings.length) errors.push(`${cw}: "facings" bị lặp`);
        const events = {};
        for (const [k, v] of Object.entries(c.events ?? {})) {
          const i = Number(k);
          if (!Number.isInteger(i) || i < 0 || i >= c.frames)
            errors.push(`${cw}: sự kiện ở khung ${k} nằm ngoài 0…${c.frames - 1} (chỉ số khung tính từ 0)`);
          else if (!FRAME_EVENTS.includes(v))
            errors.push(`${cw}: sự kiện "${v}" không hợp lệ (chỉ: ${FRAME_EVENTS.join(', ')})`);
          else events[i] = v;
        }
        if (!Number.isInteger(c.frames) || !Array.isArray(facings)) continue;
        for (const facing of facings) {
          const dirName = `${clipName}_${facing}`;
          usedDirs.add(dirName);
          const dir = join(srcDir, dirName);
          const rel = `art/sprites/${atlas}/${dirName}`;
          if (!existsSync(dir)) {
            errors.push(`${cw}: thiếu thư mục khung ${rel}/ (cần ${c.frames} file 00.svg…${pad2(c.frames - 1)}.svg)`);
            continue;
          }
          const want = Array.from({ length: c.frames }, (_, i) => `${pad2(i)}.svg`);
          const have = listDir(dir);
          const missing = want.filter((f) => !have.includes(f));
          const extra = have.filter((f) => !want.includes(f));
          if (missing.length)
            errors.push(`${cw}: thiếu khung ${missing.map((f) => `${rel}/${f}`).join(', ')} (spec ${c.frames} khung, đánh số từ 00)`);
          if (extra.length)
            errors.push(`${cw}: thừa file ${extra.map((f) => `${rel}/${f}`).join(', ')} (spec chỉ ${c.frames} khung — sửa "frames" hoặc xóa file)`);
          const frameNames = [];
          for (const f of want) {
            if (!have.includes(f)) continue;
            const name = `${dirName}/${f.slice(0, -4)}`;
            frames.push({ name, file: join(dir, f), rel: `${rel}/${f}`, group: dirName });
            frameNames.push(name);
          }
          clips.push({
            key: `${atlas}.${clipName}.${facing}`,
            clip: clipName,
            facing,
            group: dirName,
            frames: frameNames,
            fps: c.fps,
            loop: c.loop,
            events: Object.keys(events).length ? events : undefined,
          });
        }
      }
      for (const d of listDir(srcDir)) {
        if (!usedDirs.has(d)) warnings.push(`art/sprites/${atlas}/${d}: không có trong spec — bỏ qua`);
      }
    } else {
      if (spec.clips) errors.push(`${where}: atlas ${kind} không dùng "clips"`);
      const files = listDir(srcDir);
      for (const f of files) {
        const full = join(srcDir, f);
        if (statSync(full).isDirectory() || !f.endsWith('.svg')) {
          warnings.push(`art/${KIND_DIR[kind]}/${atlas}/${f}: không phải file .svg — bỏ qua`);
          continue;
        }
        const name = f.slice(0, -4);
        if (!/^[a-z0-9][a-z0-9_-]*$/.test(name))
          errors.push(`art/${KIND_DIR[kind]}/${atlas}/${f}: tên file chỉ dùng chữ thường/số/gạch dưới/gạch ngang`);
        frames.push({ name, file: full, rel: `art/${KIND_DIR[kind]}/${atlas}/${f}`, group: name });
      }
      if (frames.length === 0) errors.push(`${where}: thư mục art/${KIND_DIR[kind]}/${atlas} không có file .svg nào`);
    }

    // Kiểm viewBox + đọc nội dung.
    if (pair) {
      try {
        composePair(artDir, spec, frames, clips);
      } catch (e) {
        errors.push(`${where}: không ghép được — ${e.message}`);
        continue;
      }
    }
    for (const fr of frames) {
      fr.svg ??= readFileSync(fr.file, 'utf8');
      // `sizes`: { "<khung>": [rộng, cao] } cho khung khác cỡ chung của loại (vd icon đứng 48×96 trong atlas ô 64) — K-260101-216.
      [fr.w, fr.h] = spec.sizes?.[fr.name] ?? [size, h];
      const err = checkViewBox(fr.svg, fr.w, fr.h);
      if (err) errors.push(`${fr.rel}: ${err}`);
    }
    for (const n of Object.keys(spec.sizes ?? {})) if (!frames.some((f) => f.name === n)) errors.push(`${where}: "sizes" có khung "${n}" không tồn tại`);
    // `group`: atlas riêng nhưng tra khung chung tên với atlas khác (vd icons_skills_beastmaster thuộc nhóm icons_skills) — S99-05.
    if (spec.group !== undefined && (typeof spec.group !== 'string' || !NAME_RE.test(spec.group))) errors.push(`${where}: "group" phải là chuỗi chữ thường/số/gạch dưới`);
    atlases.push({ atlas, group: spec.group, bundle: spec.bundle, kind, size, h, frames, clips });
  }

  // Trùng tên atlas giữa các spec không thể xảy ra (tên file = atlas), nhưng kiểm trùng khung trong atlas.
  for (const a of atlases) {
    const seen = new Set();
    for (const f of a.frames) {
      if (seen.has(f.name)) errors.push(`atlas "${a.atlas}": trùng tên khung "${f.name}"`);
      seen.add(f.name);
    }
  }
  return { atlases, errors, warnings };
}
