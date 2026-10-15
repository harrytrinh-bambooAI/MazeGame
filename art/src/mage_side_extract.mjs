#!/usr/bin/env node
// Trích tư thế hướng ngang (side) của Pháp sư từ "Dải khung · phương án A" trên bảng nhân vật → art/src/<atlas>.side.json.
// Chạy 1 lần khi bảng thiết kế đổi: node art/src/mage_side_extract.mjs  (rồi node art/src/mage_m.mjs / mage_f.mjs).
//
// Nguồn: Design/02-nhan-vat/3-phap-su/nam/mage-male.dc.html, nu/mage-female.dc.html (phương án A, ĐÃ CHỐT).
// Mỗi khung dải (ô 96×200, mặt đất y = 186) → danh sách lớp theo đúng thứ tự vẽ:
//   ["use", id, x, y, xoay°, tỉLệ]  — bộ phận rig (<use href="#mmA-…">), tọa độ so với điểm neo chân;
//   ["glow", "staff"|"core"|"fx", x, y, r, op] — quầng sáng tròn (mmA-glow);
//   ["raw", svg] — hiệu ứng khác (vệt, tia, viên cầu…), đã dời về hệ tọa độ điểm neo.
// Điểm neo x = tâm bóng đổ khung đầu của clip (giữ cố định trong clip), y = mặt đất 186.
// Bỏ: nền ô, số khung, nhãn, vệt tốc độ (trang trí bảng). Khung hurt bọc filter mmA-hurt → cờ "rim".
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '../..');
const GROUND = 186;
const STRIPS = ['idle', 'run', 'attack_orb', 'attack_scepter', 'hurt', 'rescued', 'levelup', 'transform'];
const KEEP = { idle: 'idle', run: 'run', attack_orb: 'attack_wand', attack_scepter: 'attack_scepter', hurt: 'hurt' };

/** Cắt thẻ <svg …>…</svg> cân bằng bắt đầu từ vị trí st. */
function balancedSvg(s, st) {
  const re = /<svg\b|<\/svg>/g;
  re.lastIndex = st;
  let d = 0, m;
  while ((m = re.exec(s))) {
    d += m[0] === '<svg' ? 1 : -1;
    if (d === 0) return s.slice(st, re.lastIndex);
  }
  throw new Error('svg không cân bằng');
}

/** Tách nội dung thành các phần tử cấp cao nhất (thẻ tự đóng hoặc khối <g>…</g>/<text>…</text>). */
function topLevel(s) {
  const out = [];
  let i = 0;
  while (i < s.length) {
    const lt = s.indexOf('<', i);
    if (lt < 0) break;
    const gt = s.indexOf('>', lt);
    const tag = s.slice(lt, gt + 1);
    const name = /^<(\w+)/.exec(tag)[1];
    if (tag.endsWith('/>')) {
      out.push(tag);
      i = gt + 1;
      continue;
    }
    // Khối có thẻ đóng: đếm lồng cùng tên.
    const re = new RegExp(`<${name}\\b[^>]*?(/?)>|</${name}>`, 'g');
    re.lastIndex = lt;
    let d = 0, m, end = -1;
    while ((m = re.exec(s))) {
      if (m[0].startsWith('</')) d--;
      else if (!m[1]) d++;
      if (d === 0) {
        end = re.lastIndex;
        break;
      }
    }
    out.push(s.slice(lt, end));
    i = end;
  }
  return out;
}

const num = (v) => +(+v).toFixed(2);

function parseFrame(inner, ax) {
  const layers = [];
  let rim = false;
  const items = topLevel(inner);
  const walk = (list) => {
    for (const el of list) {
      if (/^<rect\b/.test(el) || /^<text\b/.test(el)) continue;
      if (/^<ellipse\b[^>]*cy="186"/.test(el) && /fill="#000"/.test(el)) continue; // bóng đổ — rig tự vẽ
      if (/stroke="#9EA3D6"/.test(el) && /^<g\b/.test(el)) continue; // vệt tốc độ (trang trí bảng)
      const filt = /^<g filter="url\(#m[mf]A-hurt\)">([\s\S]*)<\/g>$/.exec(el);
      if (filt) {
        rim = true;
        walk(topLevel(filt[1]));
        continue;
      }
      const u = /^<use href="#(m[mf]A-[\w-]+)" transform="([^"]*)"\/>$/.exec(el);
      if (u) {
        const t = u[2];
        const tr = /translate\(([-\d.]+),\s*([-\d.]+)\)/.exec(t);
        const ro = /rotate\(([-\d.]+)\)/.exec(t);
        const sc = /scale\(([-\d.]+)\)/.exec(t);
        layers.push(['use', u[1].slice(4), num(tr[1] - ax), num(tr[2] - GROUND), ro ? num(ro[1]) : 0, sc ? num(sc[1]) : 1]);
        continue;
      }
      const gl = /^<circle cx="([-\d.]+)" cy="([-\d.]+)" r="([-\d.]+)" fill="url\(#m[mf]A-glow\)" opacity="([-\d.]+)"\/>$/.exec(el);
      if (gl) {
        layers.push(['glow', 'fx', num(gl[1] - ax), num(gl[2] - GROUND), num(gl[3]), num(gl[4])]);
        continue;
      }
      layers.push(['raw', `<g transform="translate(${num(-ax)},${-GROUND})">${el}</g>`]);
    }
  };
  walk(items);
  // Gắn nhãn quầng sáng: ngay trước gậy/quyền trượng = "staff", ngay sau thân (trước lõi) = "core".
  for (let i = 0; i < layers.length; i++) {
    const l = layers[i];
    if (l[0] !== 'glow') continue;
    const next = layers.slice(i + 1).find((x) => x[0] === 'use');
    const prev = [...layers.slice(0, i)].reverse().find((x) => x[0] === 'use');
    if (next && next[1] === 'core' && prev && prev[1] === 'torso') l[1] = 'core';
    else if (next && (next[1] === 'staff' || next[1] === 'scepter')) l[1] = 'staff';
  }
  return { layers, ...(rim ? { rim: true } : {}) };
}

function extract(htmlRel, prefix) {
  const html = readFileSync(join(ROOT, htmlRel), 'utf8');
  const sec = html.indexOf('Dải khung · phương án A');
  if (sec < 0) throw new Error(`${htmlRel}: không thấy "Dải khung · phương án A"`);
  // defs của dải khung: thẻ <svg width="0"> ngay trước tiêu đề.
  const defsStart = html.lastIndexOf('<svg width="0"', sec);
  const defsSvg = balancedSvg(html, defsStart);
  const defs = /<defs>([\s\S]*)<\/defs>/.exec(defsSvg)[1];
  const out = { _note: '', defs, prefix };
  let pos = sec;
  for (const name of STRIPS) {
    const st = html.indexOf('<svg role="img"', pos);
    const row = balancedSvg(html, st);
    pos = st + row.length;
    if (!KEEP[name]) continue;
    const label = html.slice(Math.max(0, st - 1500), st);
    if (!label.includes(name === 'attack_orb' ? 'attack_orb' : name === 'attack_scepter' ? 'attack_scepter' : `>${name}<`))
      throw new Error(`${htmlRel}: dải "${name}" không khớp nhãn`);
    const body = row.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
    const frames = topLevel(body).filter((s) => s.startsWith('<svg'));
    let ax = null;
    out[KEEP[name]] = frames.map((f) => {
      const inner = f.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
      if (ax === null) ax = +/<ellipse cx="([-\d.]+)" cy="186"/.exec(inner)[1];
      return parseFrame(inner, ax);
    });
  }
  out._note = `Tư thế hướng ngang trích tự động bởi art/src/mage_side_extract.mjs từ ${htmlRel} — "Dải khung · phương án A" (ĐÃ CHỐT). Đơn vị dải khung, gốc = điểm neo chân. KHÔNG sửa tay.`;
  return out;
}

for (const [atlas, rel, prefix] of [
  ['mage_m', 'Design/02-nhan-vat/3-phap-su/nam/mage-male.dc.html', 'mmA'],
  ['mage_f', 'Design/02-nhan-vat/3-phap-su/nu/mage-female.dc.html', 'mfA'],
]) {
  const data = extract(rel, prefix);
  writeFileSync(join(HERE, `${atlas}.side.json`), JSON.stringify(data, null, 1) + '\n');
  const counts = Object.entries(data).filter(([k]) => !k.startsWith('_') && k !== 'defs' && k !== 'prefix').map(([k, v]) => `${k} ${v.length}`);
  console.log(`✓ ${atlas}.side.json: ${counts.join(', ')}`);
}
