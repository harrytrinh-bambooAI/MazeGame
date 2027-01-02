// K-260101-308 · #55c: công tắc `?petpick` (PD-1122: app chỉ bật khi ca đạt) đi vào cả ván một mình lẫn ván chung.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const src = (p: string) => readFileSync(p, 'utf8');

describe('AC-103P-2-1 · công tắc ở app', () => {
  it('App đọc ?petpick, mặc định tắt', () => {
    expect(src('src/app/App.ts')).toContain("readonly petPick = typeof location !== 'undefined' && new URLSearchParams(location.search).has('petpick');");
  });
  it('MazeScene: cả hai chỗ dựng màn chỉ truyền petPickup khi công tắc bật', () => {
    expect(src('src/game/scenes/MazeScene.ts').match(/\.\.\.\(this\.app\.petPick \? \{ petPickup: true \} : \{\}\)/g)).toHaveLength(2);
  });
});
