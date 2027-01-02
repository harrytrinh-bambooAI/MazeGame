// K-260101-313 · đội bot gạt được hai đĩa của Gương Nhật Nguyệt (hai bé khác nhau, hai đĩa khác nhau).
// Màn phẳng: bài đo việc chia đĩa, không đo đường đi qua cơ chế Lâu Đài.
import { Bot } from '../bot';
import { mkCoop, quest } from './coopKit';

for (const [name, n, gone] of [['2 bé', 2, []], ['3 bé', 3, []], ['3 bé, bé giữa đã rời', 3, [1]]] as const)
  it(`đội bot ${name}: gạt xong hai đĩa`, () => {
    const w = mkCoop(n, { templateId: 'st_together', target: 2, storyId: 'coop_castle' });
    for (const i of gone) w.removeSeat(i);
    const bots = w.heroes.map((_, i) => new Bot(w, i));
    for (let t = 0; t < 20 * 60 && quest(w).progress < 2; t++) w.step(bots.map((b) => b.input()));
    expect(quest(w).progress).toBe(2);
    expect(quest(w).vals?.['solo'] ?? 0).toBe(0);
  });
