// Icon ứng dụng (PWA, favicon): mê cung tối + đèn sáng ở giữa. Chạy: node tools/make-icons.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
import { Resvg } from '@resvg/resvg-js';

const svg = (pad) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <defs>
    <radialGradient id="glow" cx="50%" cy="50%" r="50%">
      <stop offset="0" stop-color="#FFE98A" stop-opacity="0.95"/>
      <stop offset="0.45" stop-color="#FFD23F" stop-opacity="0.45"/>
      <stop offset="1" stop-color="#FFD23F" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="512" height="512" rx="${pad ? 0 : 96}" fill="#14122B"/>
  <g transform="translate(${pad ? 64 : 0} ${pad ? 64 : 0}) scale(${pad ? 0.75 : 1})">
    <g fill="none" stroke="#3B3A7A" stroke-width="30" stroke-linecap="square">
      <path d="M64 64 H448 V448 H64 Z"/>
      <path d="M144 144 H368 V368 H200"/>
      <path d="M144 144 V300"/>
      <path d="M64 224 H100"/>
      <path d="M448 300 H412"/>
      <path d="M256 64 V100"/>
    </g>
    <g fill="none" stroke="#9BFF3C" stroke-width="10" stroke-linecap="round" opacity="0.9">
      <path d="M80 448 H128 V400 H100 V224"/>
    </g>
    <circle cx="256" cy="256" r="150" fill="url(#glow)"/>
    <g transform="translate(256 262)">
      <rect x="-30" y="-78" width="60" height="16" rx="6" fill="#FF7A1A"/>
      <path d="M-14 -96 a14 14 0 0 1 28 0" fill="none" stroke="#FF7A1A" stroke-width="8"/>
      <path d="M-42 -62 H42 L34 50 H-34 Z" fill="#2A2756" stroke="#FF7A1A" stroke-width="8" stroke-linejoin="round"/>
      <path d="M-26 -48 H26 L20 38 H-20 Z" fill="#FFE98A"/>
      <path d="M0 -36 L12 -6 L0 26 L-12 -6 Z" fill="#FFFFFF"/>
      <rect x="-40" y="50" width="80" height="16" rx="6" fill="#FF7A1A"/>
    </g>
  </g>
</svg>`;

mkdirSync('public/icons', { recursive: true });
for (const [name, size, pad] of [['icon-192', 192, false], ['icon-512', 512, false], ['icon-maskable-512', 512, true]]) {
  const png = new Resvg(svg(pad), { fitTo: { mode: 'width', value: size } }).render().asPng();
  writeFileSync(`public/icons/${name}.png`, png);
}
writeFileSync('public/favicon.svg', svg(false));
console.log('icons: public/icons/*.png, public/favicon.svg');
