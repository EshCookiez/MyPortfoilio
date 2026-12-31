// Makes the two font files in src/fonts/. You only need this to change a font.
// It uses three free packages that the site itself doesn't need, so install them just for this:
//
//   npm install --no-save subset-font@2 @fontsource-variable/inter-tight@6 @fontsource/ibm-plex-mono@6
//   node scripts/fonts.ts
//
// Inter Tight is cut down to weights 400 to 600 and to Western European letters: 47 KB becomes 25 KB.
// IBM Plex Mono is copied as it is, because its license keeps the name "Plex" for unchanged files.
import { copyFileSync, readFileSync, writeFileSync } from 'node:fs';

const FROM = 'node_modules';
const TO = 'src/fonts';

// @ts-ignore installed only for this script
const { default: subset } = await import('subset-font');

const letters = [...between(0x20, 0x7e), ...between(0xa0, 0xff), 'ıŒœŠšŽžŸ–—‘’‚“”„†‡•…‰‹›€™←↑→↓−×÷′″'].join('');
const inter = readFileSync(`${FROM}/@fontsource-variable/inter-tight/files/inter-tight-latin-wght-normal.woff2`);

writeFileSync(
  `${TO}/inter-tight.woff2`,
  await subset(inter, letters, {
    targetFormat: 'woff2',
    variationAxes: { wght: { min: 400, max: 600, default: 400 } },
    preserveNameIds: [0, 1, 2, 3, 4, 5, 6, 13, 14], // keeps the copyright and license inside the file
  }),
);
copyFileSync(`${FROM}/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff2`, `${TO}/ibm-plex-mono.woff2`);
copyFileSync(`${FROM}/@fontsource-variable/inter-tight/LICENSE`, `${TO}/inter-tight-OFL.txt`);
copyFileSync(`${FROM}/@fontsource/ibm-plex-mono/LICENSE`, `${TO}/ibm-plex-mono-OFL.txt`);

function between(first: number, last: number) {
  return Array.from({ length: last - first + 1 }, (_, i) => String.fromCodePoint(first + i));
}
