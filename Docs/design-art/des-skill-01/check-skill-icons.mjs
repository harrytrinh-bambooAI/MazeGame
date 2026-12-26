// Kiểm DES-SKILL-01: mọi id chiêu (skills.json) + đòn J (atk_<weaponTypes.id>) có khung trong atlas icons_skills (1× và 2×).
// Chạy từ gốc repo: node Docs/design-art/des-skill-01/check-skill-icons.mjs  → thoát 1 nếu thiếu.
import { readFileSync } from 'node:fs';
const j = (p) => JSON.parse(readFileSync(p, 'utf8'));
const skills = j('src/content/data/skills.json').map((s) => s.id);
const atk = j('src/content/data/weaponTypes.json').map((w) => `atk_${w.id}`);
let bad = 0;
for (const scale of ['', '@2x']) {
  const frames = new Set(Object.keys(j(`public/assets/atlases/icons_skills${scale}.json`).frames));
  const miss = [...skills, ...atk].filter((id) => !frames.has(id));
  const extra = [...frames].filter((f) => !skills.includes(f) && !atk.includes(f));
  console.log(`icons_skills${scale || '@1x'}: ${frames.size} khung · chiêu ${skills.length - skills.filter((i) => miss.includes(i)).length}/${skills.length} · đòn J ${atk.length - atk.filter((i) => miss.includes(i)).length}/${atk.length} · thiếu: ${miss.join(', ') || '0'} · thừa: ${extra.join(', ') || '0'}`);
  bad += miss.length;
}
process.exit(bad ? 1 : 0);
