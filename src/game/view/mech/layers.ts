// Vẽ đường nhiều lớp (Lâu Đài): cầu tầng trên đá trắng lan can vàng, đổ bóng xuống tầng dưới; cầu thang bậc đá ở hai đầu.
// Mặt cầu vẽ TRÊN nhân vật tầng dưới; bất kỳ bé nào (mình hay đồng đội) ở tầng 0 dưới/sát cầu, hoặc quái dưới cầu → mặt
// cầu mờ về alpha 0,35 trong 150 ms, rời thì về 1,0 (US-M4CASTLE-07, PD-424; logic thuần ở ../castleLights.ts). Anh hùng ở tầng 1 được MazeScene nâng độ sâu lên trên mặt cầu. Có khung art `bridge_upper` / `stair`
// (atlas tiles_sun_moon_castle) thì dùng, thiếu thì vẽ hình khối.
import type Phaser from 'phaser';
import { TILE } from '@/sim/grid';
import { LAYERS_ID, type LayersInstance } from '@/sim/mechanisms/layers';
import { DEPTH } from '../../config';
import { deckShouldFade, stepDeckAlpha } from '../castleLights';
import { MechFrames } from './frames';
import { registerMechView } from './registry';

/** Độ sâu mặt cầu: trên mọi nhân vật tầng dưới, dưới lớp tối. Anh hùng tầng 1 vẽ ở DEPTH.actors + UPPER_HERO + y. */
export const DECK_DEPTH = DEPTH.actors + 50_000;
export const UPPER_HERO = 60_000;

const STONE = 0xe6e9f5;
const STONE_EDGE = 0xb8bed6;
const GOLD = 0xe6b84a;
const UNDER = 0x1b1838;

registerMechView(LAYERS_ID, (scene, world, inst) => {
  const L = inst as LayersInstance;
  const F = new MechFrames(scene, world);
  const ground = scene.add.graphics().setDepth(DEPTH.floorObjects + 1);
  const deck = scene.add.graphics().setDepth(DECK_DEPTH);
  const deckImgs: Phaser.GameObjects.Image[] = [];
  const deckTiles = new Set<number>();
  for (const b of L.bridges) {
    const n = b.path.length;
    b.path.forEach(([tx, ty], i) => {
      const x = tx * TILE;
      const y = ty * TILE;
      const stair = i === 0 || i === n - 1;
      if (stair) {
        // Cầu thang: bậc sáng dần về phía cầu + thành vàng hai bên.
        const toward = i === 0 ? 1 : -1;
        const img = F.img('stair', x + TILE / 2, y + TILE / 2, DEPTH.floorObjects + 2);
        if (img) {
          img.setAngle(b.horizontal ? (toward > 0 ? 0 : 180) : toward > 0 ? 90 : 270);
          return;
        }
        for (let s = 0; s < 4; s++) {
          const shade = [0x8f95b3, 0xaeb4cf, 0xc9cee3, STONE][s]!;
          const k = toward > 0 ? s : 3 - s;
          ground.fillStyle(shade, 1);
          if (b.horizontal) ground.fillRect(x + k * 16, y + 8, 16, TILE - 16);
          else ground.fillRect(x + 8, y + k * 16, TILE - 16, 16);
        }
        ground.fillStyle(GOLD, 1);
        if (b.horizontal) ground.fillRect(x, y + 4, TILE, 4).fillRect(x, y + TILE - 8, TILE, 4);
        else ground.fillRect(x + 4, y, 4, TILE).fillRect(x + TILE - 8, y, 4, TILE);
        return;
      }
      deckTiles.add(ty * world.grid.w + tx);
      // Bóng đổ xuống tầng dưới (dưới cầu + vệt lệch về phía Nam/Đông).
      if (!world.grid.isSolid(tx, ty)) ground.fillStyle(UNDER, 0.45).fillRect(x, y, TILE, TILE);
      ground.fillStyle(UNDER, 0.35);
      if (b.horizontal) ground.fillRect(x, y + TILE, TILE, 12);
      else ground.fillRect(x + TILE, y, 12, TILE);
      const img = F.img('bridge_upper', x + TILE / 2, y + TILE / 2, DECK_DEPTH);
      if (img) {
        img.setAngle(b.horizontal ? 0 : 90);
        deckImgs.push(img);
        return;
      }
      // Mặt cầu đá trắng, mạch ghép, lan can vàng hai bên có trụ.
      deck.fillStyle(STONE, 1);
      if (b.horizontal) {
        deck.fillRect(x, y + 6, TILE, TILE - 12).lineStyle(2, STONE_EDGE, 1).lineBetween(x + TILE / 2, y + 8, x + TILE / 2, y + TILE - 8);
        deck.fillStyle(STONE_EDGE, 1).fillRect(x, y + TILE - 12, TILE, 6);
        deck.fillStyle(GOLD, 1).fillRect(x, y + 4, TILE, 5).fillRect(x, y + TILE - 9, TILE, 5);
        deck.fillRect(x + 2, y, 6, 10).fillRect(x + TILE - 8, y, 6, 10).fillRect(x + 2, y + TILE - 12, 6, 10).fillRect(x + TILE - 8, y + TILE - 12, 6, 10);
      } else {
        deck.fillRect(x + 6, y, TILE - 12, TILE).lineStyle(2, STONE_EDGE, 1).lineBetween(x + 8, y + TILE / 2, x + TILE - 8, y + TILE / 2);
        deck.fillStyle(STONE_EDGE, 1).fillRect(x + TILE - 12, y, 6, TILE);
        deck.fillStyle(GOLD, 1).fillRect(x + 4, y, 5, TILE).fillRect(x + TILE - 9, y, 5, TILE);
        deck.fillRect(x, y + 2, 10, 6).fillRect(x, y + TILE - 8, 10, 6).fillRect(x + TILE - 12, y + 2, 10, 6).fillRect(x + TILE - 12, y + TILE - 8, 10, 6);
      }
    });
  }
  let alpha = 1;
  let fade = false;
  let last = -1;
  return {
    update(_a: number, now: number) {
      const heroes = world.heroes.map((h) => ({ pos: h.pos, layer: L.layerOf(h.seat), removed: h.removed }));
      fade = deckShouldFade(deckTiles, world.grid.w, heroes, world.enemies);
      alpha = stepDeckAlpha(alpha, fade, last < 0 ? 0 : now - last);
      last = now;
      deck.setAlpha(alpha);
      for (const im of deckImgs) im.setAlpha(alpha);
    },
    state: () => ({ deckAlpha: Math.round(alpha * 1000) / 1000, deckFade: fade, deckTiles: deckTiles.size }),
  };
});
