import Phaser from 'phaser';
import { COLORS, FONT } from '../config';

/** Nút bo tròn, to, dễ bấm cho trẻ em. */
export function createButton(
  scene: Phaser.Scene,
  x: number,
  y: number,
  label: string,
  onClick: () => void,
  width = 240,
  height = 72,
) {
  const bg = scene.add.graphics();
  const draw = (color: number) => {
    bg.clear();
    bg.fillStyle(COLORS.accentDark, 1).fillRoundedRect(-width / 2, -height / 2 + 6, width, height, 20);
    bg.fillStyle(color, 1).fillRoundedRect(-width / 2, -height / 2, width, height, 20);
  };
  draw(COLORS.accent);

  const text = scene.add.text(0, -2, label, {
    fontFamily: FONT, fontSize: '32px', color: COLORS.text, fontStyle: 'bold',
  }).setOrigin(0.5);

  const button = scene.add.container(x, y, [bg, text])
    .setSize(width, height)
    .setInteractive({ useHandCursor: true });

  button.on('pointerover', () => { draw(0xff8a65); button.setScale(1.05); });
  button.on('pointerout', () => { draw(COLORS.accent); button.setScale(1); });
  button.on('pointerup', onClick);

  return button;
}
