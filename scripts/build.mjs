// Builds every SVG in assets/ from the data below. Run: node scripts/build.mjs
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const FONT = 'Arial,Helvetica,sans-serif';
const THEMES = {
  dark: { bg: '#0f1520', card: '#121a27', stroke: '#2a3446', text: '#eef2f7', muted: '#9ba7b8', amber: '#f2b65a', teal: '#5fd1c4', coral: '#ef8a7a' },
  light: { bg: '#ffffff', card: '#f7f9fc', stroke: '#d6dde7', text: '#18212e', muted: '#566275', amber: '#b4741a', teal: '#17857a', coral: '#c0503f' },
};
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const out = (path, svg) => { mkdirSync(path.replace(/\/[^/]+$/, ''), { recursive: true }); writeFileSync(path, svg); };

// Seeded PRNG so rebuilds give the same petals.
let seed = 11;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

// Animated cover: banner.png embedded, with falling petals, a glowing sun and water glints on top.
// Coordinates match the 1580×725 picture (window opening ≈ x 275–1305, y 60–640).
function banner() {
  const W = 1580, H = 725;
  const png = readFileSync('assets/banner.png').toString('base64');
  const petals = Array.from({ length: 36 }, () => {
    const x = 290 + rnd() * 1000, y = 70 + rnd() * 190, fall = 330 + rnd() * 240;
    const sway = 30 + rnd() * 50, drift = -60 + rnd() * 140, dur = (9 + rnd() * 8).toFixed(1), begin = (-rnd() * 17).toFixed(1);
    const s = rnd() < 0.5 ? 9 : 12, fill = rnd() < 0.6 ? '#f4d9e3' : '#e3aec4';
    const path = `M${x.toFixed(0)} ${y.toFixed(0)} q${sway.toFixed(0)} ${(fall / 4).toFixed(0)} ${(drift / 2).toFixed(0)} ${(fall / 2).toFixed(0)} t${(drift / 2).toFixed(0)} ${(fall / 2).toFixed(0)}`;
    return `<g opacity="0"><rect width="${s}" height="${s - 3}" fill="${fill}"/><rect x="3" y="${s - 3}" width="${s - 6}" height="3" fill="${fill}"/>`
      + `<animateMotion path="${path}" dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/>`
      + `<animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.08;.8;1" dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/></g>`;
  }).join('');
  const glints = Array.from({ length: 14 }, (_, i) => {
    const x = 300 + rnd() * 980, y = 578 + rnd() * 50, w = 14 + rnd() * 40, dur = (3 + rnd() * 4).toFixed(1);
    return `<rect x="${x.toFixed(0)}" y="${y.toFixed(0)}" width="${w.toFixed(0)}" height="5" fill="${i % 3 ? '#d9b8c8' : '#f3a07e'}" opacity="0"><animate attributeName="opacity" values="0;.7;0" dur="${dur}s" begin="${(-rnd() * 6).toFixed(1)}s" repeatCount="indefinite"/></rect>`;
  }).join('');
  out('assets/banner.svg', `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="t">
<title id="t">Pixel-art view from a wooden veranda: cherry blossom petals falling over red pagodas by a lake at sunset.</title>
<defs><clipPath id="win"><rect x="275" y="60" width="1030" height="580"/></clipPath><radialGradient id="glow"><stop offset="0" stop-color="#ffb08a" stop-opacity=".55"/><stop offset="1" stop-color="#ffb08a" stop-opacity="0"/></radialGradient></defs>
<image width="${W}" height="${H}" style="image-rendering:pixelated" href="data:image/png;base64,${png}"/>
<g clip-path="url(#win)">
<circle cx="900" cy="304" r="70" fill="url(#glow)"><animate attributeName="r" values="60;78;60" dur="6s" repeatCount="indefinite"/><animate attributeName="opacity" values=".6;1;.6" dur="6s" repeatCount="indefinite"/></circle>
${glints}
${petals}
</g>
</svg>`);
}

function focus() {
  const words = ['SOC & blue team', 'Applied AI', 'Hackathon builds'];
  // Each word owns a third of the 12 s loop, with short cross-fades.
  const vals = ['1;1;0;0;0;0;1', '0;0;1;1;0;0;0', '0;0;0;0;1;1;0'];
  const texts = words.map((w, i) => `<text x="360" y="34" text-anchor="middle" opacity="${i ? 0 : 1}">${esc(w)} _<animate attributeName="opacity" dur="12s" values="${vals[i]}" keyTimes="0;.28;.34;.61;.67;.95;1" repeatCount="indefinite"/></text>`).join('');
  const head = `<svg xmlns="http://www.w3.org/2000/svg" width="720" height="54" viewBox="0 0 720 54" role="img" aria-label="${esc(words.join(', '))}"><style>text{font:18px monospace;fill:#b4741a}@media(prefers-color-scheme:dark){text{fill:#f2b65a}}</style>`;
  out('assets/focus.svg', head + texts + '</svg>');
  out('assets/focus-static.svg', head + `<text x="360" y="34" text-anchor="middle">${esc(words.join(" · "))}</text></svg>`);
}

function button(name, label, dot) {
  const w = Math.round(52 + label.length * 7 + 24);
  out(`assets/links/${name}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="34" viewBox="0 0 ${w} ${34}" role="img" aria-label="${label}"><rect x=".5" y=".5" width="${w - 1}" height="33" rx="17" fill="#141c2b" stroke="#3a4760"/><circle cx="18" cy="17" r="3" fill="${dot}"/><text x="30" y="21" font-family="${FONT}" font-size="12" fill="#eef2f7">${label}</text><path d="M${w - 20} 20l6-6m-6 0h6v6" fill="none" stroke="#f2b65a" stroke-width="1.2"/></svg>`);
}

// 5×7 pixel font, uppercase only. Each glyph is 7 rows of 5 cells.
const GLYPHS = Object.fromEntries(Object.entries({
  A: '.###.|#...#|#...#|#####|#...#|#...#|#...#', B: '####.|#...#|#...#|####.|#...#|#...#|####.', C: '.###.|#...#|#....|#....|#....|#...#|.###.',
  D: '####.|#...#|#...#|#...#|#...#|#...#|####.', E: '#####|#....|#....|####.|#....|#....|#####', F: '#####|#....|#....|####.|#....|#....|#....',
  G: '.###.|#...#|#....|#.###|#...#|#...#|.####', H: '#...#|#...#|#...#|#####|#...#|#...#|#...#', I: '.###.|..#..|..#..|..#..|..#..|..#..|.###.',
  J: '..###|...#.|...#.|...#.|...#.|#..#.|.##..', K: '#...#|#..#.|#.#..|##...|#.#..|#..#.|#...#', L: '#....|#....|#....|#....|#....|#....|#####',
  M: '#...#|##.##|#.#.#|#.#.#|#...#|#...#|#...#', N: '#...#|#...#|##..#|#.#.#|#..##|#...#|#...#', O: '.###.|#...#|#...#|#...#|#...#|#...#|.###.',
  P: '####.|#...#|#...#|####.|#....|#....|#....', Q: '.###.|#...#|#...#|#...#|#.#.#|#..#.|.##.#', R: '####.|#...#|#...#|####.|#.#..|#..#.|#...#',
  S: '.####|#....|#....|.###.|....#|....#|####.', T: '#####|..#..|..#..|..#..|..#..|..#..|..#..', U: '#...#|#...#|#...#|#...#|#...#|#...#|.###.',
  V: '#...#|#...#|#...#|#...#|#...#|.#.#.|..#..', W: '#...#|#...#|#...#|#.#.#|#.#.#|#.#.#|.#.#.', X: '#...#|#...#|.#.#.|..#..|.#.#.|#...#|#...#',
  Y: '#...#|#...#|.#.#.|..#..|..#..|..#..|..#..', Z: '#####|....#|...#.|..#..|.#...|#....|#####',
  0: '.###.|#...#|#..##|#.#.#|##..#|#...#|.###.', 1: '..#..|.##..|..#..|..#..|..#..|..#..|.###.', 2: '.###.|#...#|....#|...#.|..#..|.#...|#####',
  3: '####.|....#|....#|.###.|....#|....#|####.', 4: '...#.|..##.|.#.#.|#..#.|#####|...#.|...#.', 5: '#####|#....|####.|....#|....#|#...#|.###.',
  6: '.###.|#....|#....|####.|#...#|#...#|.###.', 7: '#####|....#|...#.|..#..|.#...|.#...|.#...', 8: '.###.|#...#|#...#|.###.|#...#|#...#|.###.',
  9: '.###.|#...#|#...#|.####|....#|....#|.###.', ' ': '.....|.....|.....|.....|.....|.....|.....',
  '.': '.....|.....|.....|.....|.....|.##..|.##..', ',': '.....|.....|.....|.....|.##..|..#..|.#...', "'": '..#..|..#..|.#...|.....|.....|.....|.....',
  '/': '....#|....#|...#.|..#..|.#...|#....|#....', '·': '.....|.....|.##..|.##..|.....|.....|.....', '-': '.....|.....|.....|.###.|.....|.....|.....',
  '+': '.....|..#..|..#..|#####|..#..|..#..|.....', ':': '.....|.##..|.##..|.....|.##..|.##..|.....',
}).map(([k, v]) => [k, v.split('|')]));

// One <path> of squares for a grid of strings; `on(ch)` says which cells to fill.
const cells = (rows, x, y, s, on = (ch) => ch !== '.') => rows.flatMap((row, r) => [...row].map((ch, i) => on(ch) ? `M${x + i * s} ${y + r * s}h${s}v${s}h-${s}z` : '')).join('');
const ptext = (str, x, y, s, fill) => {
  const d = [...str.toUpperCase()].map((ch, i) => cells(GLYPHS[ch] ?? GLYPHS[' '], x + i * 6 * s, y, s)).join('');
  return `<path d="${d}" fill="${fill}"/>`;
};
const ptextWidth = (str, s) => str.length * 6 * s - s;
const logo = (name) => readFileSync(`assets/logos/${name}.txt`, 'utf8').trim().split(/\r?\n/); // CRLF on Windows: a stray \r would draw a pixel column

const TROPHY = ['#.#####.#', '#.#####.#', '.#######.', '..#####..', '...###...', '....#....', '...###...', '..#####..'];

// Argus card: pixel font, pixel eye, AITU (team) and Qostanai Hub (venue) emblems with their names.
function argus(theme) {
  const c = THEMES[theme], W = 840, H = 312, S = 3;
  const brand = theme === 'dark' ? { n: c.text, b: '#3fa0ff' } : { n: '#0d1b3e', b: '#2b8fe0' };
  // Eye: lens outline, iris ring and pupil on a 25×13 grid.
  const eye = Array.from({ length: 13 }, (_, y) => Array.from({ length: 25 }, (_, x) => {
    const dx = x - 12, dy = y - 6, edge = 6 * (1 - (dx / 12.5) ** 2), r = Math.hypot(dx, dy);
    if (r < 1.6) return 'p';
    if (Math.abs(r - 3.2) < 0.7) return 'i';
    if (Math.abs(Math.abs(dy) - edge) < 0.7) return 'o';
    return dy === 0 && x % 2 === 0 ? 's' : '.';
  }).join(''));
  const ex = 640, ey = 62, es = 6;
  const bracket = (x, y, sx, sy) => `<path d="M${x} ${y}h${sx * 18}v${sy * 6}h${-sx * 12}v${sy * 12}h${-sx * 6}z" fill="${c.teal}"/>`;
  const aitu = logo('aitu'), qh = logo('qostanai-hub');
  const row = 222, A = 4, Q = 5; // emblem cell sizes
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" shape-rendering="crispEdges" role="img" aria-labelledby="title desc">
<title id="title">Argus — 1st place, Qostanai AI Industry Hackathon 2026</title>
<desc id="desc">Local exam proctoring on the student's PC: phone and gaze detection, teacher review. Python, YOLOv8, CLIP, MediaPipe. Team F5 represented Astana IT University; the hackathon was held at Qostanai Hub.</desc>
<path d="M12 0H${W - 12}V6H${W - 6}V12H${W}V${H - 12}H${W - 6}V${H - 6}H${W - 12}V${H}H12V${H - 6}H6V${H - 12}H0V12H6V6H12Z" fill="${c.card}"/>
<path d="M12 0H${W - 12}V6H${W - 6}V12H${W}V${H - 12}H${W - 6}V${H - 6}H${W - 12}V${H}H12V${H - 6}H6V${H - 12}H0V12H6V6H12ZM15 3V9H9V15H3V${H - 15}H9V${H - 9}H15V${H - 3}H${W - 15}V${H - 9}H${W - 9}V${H - 15}H${W - 3}V15H${W - 9}V9H${W - 15}V3Z" fill="${c.stroke}" fill-rule="evenodd"/>
<path d="${cells(TROPHY, 24, 22, S)}" fill="${c.amber}"/>
${ptext('1st place · Qostanai AI Industry Hackathon 2026', 60, 24, S - 1, c.amber)}
${ptext('Argus', 24, 52, 8, c.text)}
<rect x="${24 + ptextWidth('Argus', 8) + 12}" y="52" width="24" height="56" fill="${c.amber}"><animate attributeName="opacity" values="1;1;0;0" keyTimes="0;.5;.5;1" dur="1.2s" repeatCount="indefinite"/></rect>
${ptext("Local exam proctoring on the student's PC.", 24, 128, 2, c.muted)}
${ptext('Phone + gaze detection, teacher review.', 24, 148, 2, c.muted)}
${ptext('Python / YOLOv8 / CLIP / MediaPipe', 24, 178, 2, c.teal)}
${bracket(ex - 18, ey - 18, 1, 1)}${bracket(ex + 25 * es + 18, ey - 18, -1, 1)}${bracket(ex - 18, ey + 13 * es + 18, 1, -1)}${bracket(ex + 25 * es + 18, ey + 13 * es + 18, -1, -1)}
<path d="${cells(eye, ex, ey, es, (ch) => ch === 'o' || ch === 'i')}" fill="${c.amber}"/>
<path d="${cells(eye, ex, ey, es, (ch) => ch === 'p')}" fill="${c.text}"/>
<path d="${cells(eye, ex, ey, es, (ch) => ch === 's')}" fill="${c.coral}"><animate attributeName="opacity" values=".9;.3;.9" dur="2.4s" repeatCount="indefinite"/></path>
<path d="${Array.from({ length: 67 }, (_, i) => `M${24 + i * 12} 204h6v3h-6z`).join('')}" fill="${c.stroke}"/>
<path d="${cells(aitu, 24, row, A, (ch) => ch === 'n')}" fill="${brand.n}"/><path d="${cells(aitu, 24, row, A, (ch) => ch === 'b')}" fill="${brand.b}"/>
${ptext('Team F5 represented', 112, row + 14, 2, c.muted)}
${ptext('Astana IT University', 112, row + 36, 3, c.text)}
<path d="${cells(qh, 500, row + 6, Q)}" fill="${theme === 'dark' ? c.text : '#111111'}"/>
${ptext('Arena', 594, row + 14, 2, c.muted)}
${ptext('Qostanai Hub', 594, row + 36, 3, c.text)}
</svg>`;
}

const STACK = [
  ['SECURITY', 'coral', ['Splunk · SPL · Wazuh', 'Sysmon · Wireshark · Nmap', 'SIEM · MITRE ATT&CK']],
  ['AI / ML', 'amber', ['Python · YOLOv8 · CLIP', 'MediaPipe · OpenCV', 'LLM evaluation · prompts']],
  ['BUILD', 'teal', ['FastAPI · SQLite · SQL', 'TypeScript · React', 'Linux · GitHub Actions']],
];

function stack(theme) {
  const c = THEMES[theme];
  const panels = STACK.map(([head, accent, rows], i) => {
    const x = 1 + i * 282;
    return `<rect x="${x}" y="1" width="274" height="190" rx="14" fill="${c.card}" stroke="${c.stroke}"/><rect x="${x + 20}" y="23" width="22" height="3" rx="1.5" fill="${c[accent]}"/><text x="${x + 52}" y="29" font-family="${FONT}" font-size="13" font-weight="700" letter-spacing="1.4" fill="${c[accent]}">${head}</text>`
      + rows.map((r, j) => `<text x="${x + 20}" y="${76 + j * 40}" font-family="${FONT}" font-size="16" fill="${c.text}">${esc(r)}</text>`).join('');
  }).join('');
  const label = STACK.map(([h, , r]) => `${h}: ${r.join(', ')}`).join('. ').replace(/ · /g, ', ');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="840" height="192" viewBox="0 0 840 192" role="img" aria-labelledby="title"><title id="title">${esc(label)}</title>${panels}</svg>`;
}

banner();
focus();
button('email', 'Email', '#f2b65a');
button('linkedin', 'LinkedIn', '#ef8a7a');
for (const theme of ['dark', 'light']) {
  out(`assets/projects/argus-${theme}.svg`, argus(theme));
  out(`assets/stack-${theme}.svg`, stack(theme));
}
console.log('built assets/');
