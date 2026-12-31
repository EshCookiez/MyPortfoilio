// Makes the copy of Under Pressure that plays inside the page. The game's own repository is only read.
//
//   npm run game -- "path/to/PromptQuest/PromptQuest- Galactic Pulse"
//
// Differences from the original: nothing loads from other sites, no buttons to the main menu, and Escape belongs
// to the page, which stops the game with it. The copy stays out of git (.gitignore) until the team agrees that this
// site may host the game. Without it, the Lab shows no Play button.
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const [from] = process.argv.slice(2);
if (!from) throw new Error('Which folder is the game in?  npm run game -- <folder>');
const TO = 'public/play/under-pressure';

const files = [
  'gameSpaceStyles.css',
  'assets/Boss.png',
  'assets/ship.png',
  'assets/enemy.gif',
  'assets/Tank.png',
  'assets/backgrounds/in.png',
  'sounds/bgmusic.mp3',
  'sounds/damage.mp3',
  'sounds/dead.mp3',
  'sounds/powerup.mp3',
  'sounds/shoot.mp3',
];

/** What the game used of Tailwind and Google Fonts, plus two of its own rules that lived in a file it no longer loads. */
const styles = `<style>
    @font-face { font-family:'Orbitron'; src:url('orbitron.woff2') format('woff2'); font-weight:400 900; font-display:swap; }
    *, ::before, ::after { box-sizing:border-box; border:0 solid; }
    html { line-height:1.5; }
    h1, h2, h3, p { margin:0; font-size:inherit; font-weight:inherit; }
    button { padding:0; background:none; color:inherit; font:inherit; }
    svg { display:block; }
  </style>`;
const lastStyles = `
    #gameCanvas { background:#000 url('assets/backgrounds/in.png') center / cover no-repeat; }
    /* Low windows: the boxes scroll instead of losing their top. */
    #draftOverlay, #gameOverOverlay, #pauseOverlay { overflow:auto; align-items:safe center; }
  </style>`;

/** Every change, as [what it is now, what it becomes]. Each must be there exactly once, or the script stops. */
const changes: [string, string][] = [
  ['<title>Galactic Pulse – Game Space</title>', '<title>Under Pressure</title>\n  <meta name="robots" content="noindex">'],
  ['<script src="https://cdn.tailwindcss.com"></script>', styles],
  ['  <link rel="preconnect" href="https://fonts.googleapis.com">\n', ''],
  ['  <link href="https://fonts.googleapis.com/css2?family=Orbitron:wght@600;700;900&display=swap" rel="stylesheet">\n', ''],
  ['  <link rel="stylesheet" href="gameSpaceBackgroundOverride.css">\n', ''],
  ['\n  </style>\n</head>', `${lastStyles}\n</head>`],
  ['title="Pause (Esc)"', 'title="Pause (P)"'],
  ['<span><kbd>Esc</kbd> Pause</span>', '<span><kbd>P</kbd> Pause</span>'],
  ['<kbd>Esc</kbd><kbd>P</kbd></div><div>Pause / resume', '<kbd>P</kbd></div><div>Pause / resume'],
  ['          <button id="menuBtn" class="secondary">Main Menu</button>\n', ''],
  ['          <button id="pauseMenuBtn" class="secondary">Main Menu</button>\n', ''],
  ["    document.getElementById('menuBtn').onclick=()=>{ window.location.href='MainMenu.html'; };\n", ''],
  ["    document.getElementById('pauseMenuBtn').onclick = () => { window.location.href = 'MainMenu.html'; };\n", ''],
];

let page = readFileSync(join(from, 'GameSpace.html'), 'utf8').replaceAll('\r\n', '\n');
for (const [now, next] of changes) {
  const count = page.split(now).length - 1;
  if (count !== 1) throw new Error(`Found ${count} times instead of once, so the game has changed: ${now.trim().slice(0, 80)}`);
  page = page.replace(now, () => next);
}
const outside = page.match(/https?:\/\/[^\s"')]+/g)?.filter((url) => !url.includes('www.w3.org'));
if (outside) throw new Error(`The game still loads something from another site: ${outside.join(', ')}`);

for (const file of files) {
  mkdirSync(dirname(join(TO, file)), { recursive: true });
  copyFileSync(join(from, file), join(TO, file));
}
copyFileSync('art/game/orbitron.woff2', join(TO, 'orbitron.woff2'));
copyFileSync('art/game/orbitron-OFL.txt', join(TO, 'orbitron-OFL.txt'));
writeFileSync(join(TO, 'game.html'), page);
console.log(`${files.length + 3} files in ${TO}`);
