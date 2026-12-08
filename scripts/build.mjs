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

const PROJECTS = [
  {
    id: 'argus', no: '01', kicker: 'LOCAL AI PROCTORING · 1ST PLACE, QOSTANAI AI HACKATHON', title: 'Argus',
    lines: ['Exam proctoring that runs entirely on the student’s PC.', 'Phone and gaze detection, remote-access checks, teacher review.'],
    tech: 'Python / YOLOv8 / CLIP / MediaPipe',
    art: (c) => `<path d="M10 20v-12h12M118 8h12v12M130 70v12h-12M22 82h-12v-12" stroke="${c.teal}" stroke-width="2.5" fill="none"/>
      <path d="M22 45c14-20 32-28 48-28s34 8 48 28c-14 20-32 28-48 28s-34-8-48-28z" fill="none" stroke="${c.amber}" stroke-width="2.5"/>
      <circle cx="70" cy="45" r="14" fill="none" stroke="${c.amber}" stroke-width="2.5"/><circle cx="70" cy="45" r="5" fill="${c.amber}"/>
      <path d="M14 45h112" stroke="${c.coral}" stroke-width="1.5" opacity=".7"/>`,
  },
];

function card(p, theme) {
  const c = THEMES[theme];
  const t = (x, y, size, fill, s, extra = '') => `<text x="${x}" y="${y}" fill="${fill}" font-family="${FONT}" font-size="${size}" ${extra}>${esc(s)}</text>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="840" height="190" viewBox="0 0 840 190" role="img" aria-labelledby="title desc"><title id="title">${esc(p.title)}</title><desc id="desc">${esc(p.lines.join(' '))}</desc>
<rect x="1" y="1" width="838" height="188" rx="16" fill="${c.card}" stroke="${c.stroke}"/>
<path d="M24 23h30" stroke="${c.teal}" stroke-width="3"/>${t(68, 27, 10, c.amber, p.kicker, 'letter-spacing="1.2" font-weight="700"')}
${t(24, 67, 32, c.text, p.title, 'font-weight="700"')}
${t(24, 100, 15, c.muted, p.lines[0])}${t(24, 123, 15, c.muted, p.lines[1])}
${t(24, 165, 12, c.teal, p.tech, 'letter-spacing=".5"')}
<g transform="translate(640 48)">${p.art(c)}</g>
${t(816, 165, 11, c.muted, p.no, 'text-anchor="end"')}</svg>`;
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
  for (const p of PROJECTS) out(`assets/projects/${p.id}-${theme}.svg`, card(p, theme));
  out(`assets/stack-${theme}.svg`, stack(theme));
}
console.log('built assets/');
