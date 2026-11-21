import { STYLE, CAST, PAGES } from './pages.mjs';
const p = PAGES.find(x => x.id === process.argv[2]);
console.log(`${STYLE}\n\nCharacters (keep designs exactly consistent):\n${p.cast.map(c => '- ' + CAST[c]).join('\n')}\n\nScene: ${p.art}\n\nPortrait page, 9:16.`);
