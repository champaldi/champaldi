// Builds every SVG in assets/ from the data below. Run: node scripts/build.mjs
import { mkdirSync, writeFileSync } from 'node:fs';

const FONT = 'Arial,Helvetica,sans-serif';
const THEMES = {
  dark: { bg: '#0f1520', card: '#121a27', stroke: '#2a3446', text: '#eef2f7', muted: '#9ba7b8', amber: '#f2b65a', teal: '#5fd1c4', coral: '#ef8a7a' },
  light: { bg: '#ffffff', card: '#f7f9fc', stroke: '#d6dde7', text: '#18212e', muted: '#566275', amber: '#b4741a', teal: '#17857a', coral: '#c0503f' },
};
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const out = (path, svg) => { mkdirSync(path.replace(/\/[^/]+$/, ''), { recursive: true }); writeFileSync(path, svg); };
const stripAnim = (svg) => svg.replace(/<animate[^>]*\/>/g, '').replace(/<animateMotion[^>]*\/>/g, '');

// Seeded PRNG so rebuilds give the same stars and skyline.
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

function banner() {
  const W = 1200, H = 360;
  const stars = Array.from({ length: 90 }, (_, i) => {
    const x = (rnd() * W).toFixed(1), y = (rnd() * 210).toFixed(1), r = (0.6 + rnd() * 1.3).toFixed(2);
    const anim = i % 3 === 0 ? `<animate attributeName="opacity" values="1;.2;1" dur="${(3 + rnd() * 5).toFixed(1)}s" begin="${(rnd() * 4).toFixed(1)}s" repeatCount="indefinite"/>` : '';
    return `<circle cx="${x}" cy="${y}" r="${r}" fill="#f6efe0" opacity="${(0.4 + rnd() * 0.6).toFixed(2)}">${anim}</circle>`;
  }).join('');
  // Two skyline layers; windows only on the near one.
  const skyline = (base, minH, maxH, color, windows) => {
    let x = 0, g = '', w = '';
    while (x < W) {
      const bw = 26 + rnd() * 46, bh = minH + rnd() * (maxH - minH);
      if (x > 700 && x < 820) { x += bw; continue; } // leave room for the tower
      g += `<rect x="${x.toFixed(1)}" y="${(base - bh).toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}"/>`;
      if (windows) for (let wy = base - bh + 10; wy < base - 8; wy += 14) for (let wx = x + 6; wx < x + bw - 6; wx += 10)
        if (rnd() < 0.16) w += `<rect x="${wx.toFixed(1)}" y="${wy.toFixed(1)}" width="4" height="5" rx="1"/>`;
      x += bw + 2;
    }
    return `<g fill="${color}">${g}</g>` + (w ? `<g fill="#f2b65a" opacity=".75">${w}</g>` : '');
  };
  // Observation tower with a golden sphere, standing over the city.
  const tower = `<g>
    <path d="M752 300 L756 176 L764 176 L768 300 Z" fill="#28324a"/>
    <path d="M756 178 C742 160 736 140 742 118 M764 178 C778 160 784 140 778 118 M758 178 C750 158 750 136 752 116 M762 178 C770 158 770 136 768 116" stroke="#28324a" stroke-width="3" fill="none"/>
    <circle cx="760" cy="112" r="34" fill="#f2b65a" opacity=".12"><animate attributeName="opacity" values=".12;.28;.12" dur="6s" repeatCount="indefinite"/></circle>
    <circle cx="760" cy="112" r="16" fill="url(#sphere)"/>
  </g>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="t">
  <title id="t">An original night skyline: a golden-sphere tower above a city, stars and a signal running along the horizon.</title>
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a0f1c"/><stop offset=".65" stop-color="#16213a"/><stop offset="1" stop-color="#2b2a44"/></linearGradient>
    <radialGradient id="sphere" cx=".38" cy=".35" r=".7"><stop offset="0" stop-color="#ffe3a3"/><stop offset=".6" stop-color="#f2b65a"/><stop offset="1" stop-color="#b8782a"/></radialGradient>
    <linearGradient id="trail" x1="0" x2="1"><stop offset="0" stop-color="#5fd1c4" stop-opacity="0"/><stop offset="1" stop-color="#5fd1c4"/></linearGradient>
    <clipPath id="frame"><rect width="${W}" height="${H}" rx="18"/></clipPath>
  </defs>
  <g clip-path="url(#frame)">
    <rect width="${W}" height="${H}" fill="url(#sky)"/>
    ${stars}
    <circle cx="1050" cy="78" r="26" fill="#f6efe0"/><circle cx="1062" cy="70" r="24" fill="#0d1424"/>
    ${skyline(300, 40, 110, '#141c2d', false)}
    ${tower}
    ${skyline(312, 20, 70, '#0e1522', true)}
    <rect y="312" width="${W}" height="48" fill="#0b111c"/>
    <path d="M0 312H${W}" stroke="#2a3446"/>
    <rect x="-160" y="310" width="160" height="3" rx="1.5" fill="url(#trail)"><animate attributeName="x" from="-160" to="${W}" dur="7s" repeatCount="indefinite"/></rect>
  </g>
</svg>`;
  out('assets/banner.svg', svg);
  out('assets/banner-static.svg', stripAnim(svg));
}

function focus() {
  const words = ['Cybersecurity', 'Applied AI', 'Hackathon builds'];
  // Each word owns a third of the 12 s loop, with short cross-fades.
  const vals = ['1;1;0;0;0;0;1', '0;0;1;1;0;0;0', '0;0;0;0;1;1;0'];
  const texts = words.map((w, i) => `<text x="360" y="34" text-anchor="middle" opacity="${i ? 0 : 1}">${w} _<animate attributeName="opacity" dur="12s" values="${vals[i]}" keyTimes="0;.28;.34;.61;.67;.95;1" repeatCount="indefinite"/></text>`).join('');
  const head = `<svg xmlns="http://www.w3.org/2000/svg" width="720" height="54" viewBox="0 0 720 54" role="img" aria-label="${words.join(', ')}"><style>text{font:18px monospace;fill:#b4741a}@media(prefers-color-scheme:dark){text{fill:#f2b65a}}</style>`;
  out('assets/focus.svg', head + texts + '</svg>');
  out('assets/focus-static.svg', head + `<text x="360" y="34" text-anchor="middle">${words.join(' · ')}</text></svg>`);
}

function button(name, label, dot) {
  const w = Math.round(52 + label.length * 7 + 24);
  out(`assets/links/${name}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="34" viewBox="0 0 ${w} ${34}" role="img" aria-label="${label}"><rect x=".5" y=".5" width="${w - 1}" height="33" rx="17" fill="#141c2b" stroke="#3a4760"/><circle cx="18" cy="17" r="3" fill="${dot}"/><text x="30" y="21" font-family="${FONT}" font-size="12" fill="#eef2f7">${label}</text><path d="M${w - 20} 20l6-6m-6 0h6v6" fill="none" stroke="#f2b65a" stroke-width="1.2"/></svg>`);
}

const PROJECTS = [
  {
    id: 'argus', no: '01', kicker: 'LOCAL AI PROCTORING · HACKATHON', title: 'Argus',
    lines: ['Exam proctoring that runs entirely on the student’s PC.', 'Phone and gaze detection, remote-access checks, teacher review.'],
    tech: 'Python / YOLOv8 / CLIP / MediaPipe',
    art: (c) => `<path d="M10 20v-12h12M118 8h12v12M130 70v12h-12M22 82h-12v-12" stroke="${c.teal}" stroke-width="2.5" fill="none"/>
      <path d="M22 45c14-20 32-28 48-28s34 8 48 28c-14 20-32 28-48 28s-34-8-48-28z" fill="none" stroke="${c.amber}" stroke-width="2.5"/>
      <circle cx="70" cy="45" r="14" fill="none" stroke="${c.amber}" stroke-width="2.5"/><circle cx="70" cy="45" r="5" fill="${c.amber}"/>
      <path d="M14 45h112" stroke="${c.coral}" stroke-width="1.5" opacity=".7"/>`,
  },
  {
    id: 'safecode-ai', no: '02', kicker: 'PULL-REQUEST SECURITY REVIEW', title: 'SafeCode AI',
    lines: ['A GitHub Action that scans only the lines a pull request changes.', 'AST rules, a false-positive filter and inline suggested fixes.'],
    tech: 'Python / AST / GitHub Actions / FastAPI',
    art: (c) => [0, 1, 2, 3, 4].map((i) => {
      const color = [c.muted, c.coral, c.teal, c.muted, c.coral][i], sign = ['', '−', '+', '', '−'][i];
      return `<rect x="0" y="${6 + i * 16}" width="96" height="11" rx="3" fill="${color}" opacity="${sign ? 0.35 : 0.15}"/><text x="4" y="${15 + i * 16}" font-family="monospace" font-size="10" fill="${color}">${sign}</text>`;
    }).join('') + `<path d="M124 10l22 8v20c0 16-10 28-22 34-12-6-22-18-22-34V18z" fill="none" stroke="${c.amber}" stroke-width="2.5"/><path d="m114 40 7 7 13-14" stroke="${c.teal}" stroke-width="2.5" fill="none"/>`,
  },
  {
    id: 'qazscore', no: '03', kicker: 'EDTECH · IELTS PREPARATION', title: 'QazScore',
    lines: ['Free IELTS Listening and Reading practice in Russian and Kazakh.', 'Guided training, theory modules and a timed reading workspace.'],
    tech: 'TypeScript / React / Vite / PostgreSQL',
    art: (c) => [5.5, 6, 6.5, 7, 7.5, 8].map((v, i) => {
      const h = (v - 4.5) * 18;
      return `<rect x="${8 + i * 22}" y="${80 - h}" width="14" height="${h}" rx="3" fill="${i === 5 ? c.amber : c.teal}" opacity="${0.35 + i * 0.12}"/>`;
    }).join('') + `<path d="M0 82h140" stroke="${c.stroke}" stroke-width="1.5"/><text x="139" y="8" text-anchor="end" font-family="${FONT}" font-size="12" font-weight="700" fill="${c.amber}">Band 8.0</text>`,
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
  ['AI / ML', 'amber', ['Python · YOLOv8 · CLIP', 'MediaPipe · OpenCV', 'LLM evaluation · prompts']],
  ['BACKEND', 'teal', ['FastAPI · SQLite', 'PostgreSQL · pytest', 'GitHub Actions · Docker']],
  ['FRONTEND', 'coral', ['TypeScript · React', 'Vite · HTML / CSS', 'Cloudflare Pages · Vercel']],
];

function stack(theme) {
  const c = THEMES[theme];
  const panels = STACK.map(([head, accent, rows], i) => {
    const x = 1 + i * 282;
    return `<rect x="${x}" y="1" width="274" height="190" rx="14" fill="${c.card}" stroke="${c.stroke}"/><rect x="${x + 20}" y="23" width="22" height="3" rx="1.5" fill="${c[accent]}"/><text x="${x + 52}" y="29" font-family="${FONT}" font-size="13" font-weight="700" letter-spacing="1.4" fill="${c[accent]}">${head}</text>`
      + rows.map((r, j) => `<text x="${x + 20}" y="${76 + j * 40}" font-family="${FONT}" font-size="16" fill="${c.text}">${r}</text>`).join('');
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
