// HP-5 (TECH-100-PAIR-LOAD mục 6): chỉ một nơi ghép tên hình "nghề_giới[_bé]", để bé đổi nghề hiện đúng ở mọi chỗ.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { portraitFrame, portraitOf } from '@/domain/character/look';

const files = (dir: string): string[] => readdirSync(dir).flatMap((f) => { const p = join(dir, f); return statSync(p).isDirectory() ? files(p) : /(?<!\.test)\.tsx?$/.test(p) ? [p] : []; });
const COMPOSE = /\}_\$\{[^}]*(female|gender|\bg\b|\.g\b|\bsx\b)|\b(guardian|ranger|mage|assassin|alchemist|beastmaster)_\$\{/;

describe('HP-5 · tên hình nhân vật', () => {
  it('không nơi nào ngoài look.ts tự ghép tên hình', () => {
    const hits = files(join(process.cwd(), 'src'))
      .filter((p) => !p.endsWith('domain/character/look.ts'))
      .flatMap((p) => readFileSync(p, 'utf8').split('\n').flatMap((l, i) => (COMPOSE.test(l) ? [`${p.split('/src/')[1]}:${i + 1}`] : [])));
    expect(hits).toEqual([]);
  });

  it('bé giữ nghề gốc: khung chân dung y như cũ; bé đổi nghề: có đuôi bé', () => {
    expect(portraitFrame('guardian', 'f')).toBe('guardian_female');
    expect(portraitFrame('guardian', 'male', 'sua')).toBe('guardian_male');
    expect(portraitFrame('mage', 'female', 'sua')).toBe('mage_female_sua');
    expect(portraitOf({ classId: 'mage', gender: 'female', flags: { 'look:sua': true } })).toBe('mage_female_sua');
  });
});
