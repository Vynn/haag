/*
  Kurragömma's face: a Mora clock, after the painted clocks of Dalarna. It
  draws what glance.js tells it: the places round the rim and a hand for
  each person (design/kurragoemma-study.html, docs/design.md#kurragömma).
  License: GPL-3.0

  Håg's cel shading throughout: a hard-edged highlight on the upper left, a
  shadow on the lower right, no gradients. Lengths are in units, a hundredth
  of the screen's shorter side.
*/

const R = 35;              // the dial's radius
const LABEL = 2.7;         // the names' size, ...
const MIN_PX = 10;         // ... never under this many pixels, ...
const MIN_FIT = .7;        // ... and shrunk to fit no further than this share of it
const LABEL_R = .92;       // the names' circle, as a share of R, as below
const HOME_UP = 1.22;      // Home's name, larger than the others
const MOST = 12;           // sections at most
const HAND = .72;          // the longest hand
const STEP = .06;          // from one hand to the next, ...
const SPREAD = .36;        // ... and from the longest to the shortest at most
const ZIP = 9;             // degrees between hands sharing a place
const TIP = .085 * R;      // the ring at a hand's tip
const TIME = 4.4;          // the clock's size
const FONT = "'Haag Open Sans', system-ui, sans-serif";

// [night, day]; each becomes a CSS variable that follows Håg's day and night.
const COLORS = {
  // The painted case, the hood and its beads, the enamel.
  caseA: ['#223044', '#C7D5D6'], caseB: ['#1C2738', '#BBCBCC'],
  hood: ['#2C3B50', '#A9BEC1'], hoodHi: ['#3B4D66', '#CFDCDC'], hoodLo: ['#1D2737', '#8EA5A9'],
  bead: ['#6E7F98', '#E4ECEA'], beadHi: ['#8E9FB6', '#FFFFFF'], beadLo: ['#4A5A72', '#BCCBCB'],
  enamel: ['#D6CFBF', '#FCFAF4'], enamelHi: ['#E4DED1', '#FFFFFF'], enamelLo: ['#BCB4A3', '#E8E2D5'],
  // Shadows: the hood's on the enamel; the hands', drawn at half opacity; on the case.
  shade: ['#ABA393', '#DAD3C5'], cast: ['#807767', '#B8AC96'], drop: ['#04070D', '#29393D'],
  // Black paint and iron; a monogram on its person's color.
  ink: ['#16161B', '#1E1E24'], inkHi: ['#3A3A44', '#4A4A55'], mono: ['#16161B', '#FFFFFF'],
  brass: ['#9C7C38', '#C9A24A'], brassHi: ['#BE9C52', '#E8C96E'], brassLo: ['#6E5626', '#9A7A2C'],
  glass: ['#151D2A', '#8FA3A8'], glassLo: ['#0D131D', '#7D9196'],
  // The painted flowers.
  liner: ['#E3D9C3', '#FFF8E8'], ochre: ['#C29A45', '#DCA73F'],
  tulip: ['#D8CFBD', '#F4EEE2'], tulipHi: ['#EAE3D5', '#FFFFFF'], tulipLo: ['#B3A994', '#DCD5C6'],
  bluef: ['#7AA0CC', '#2F5E8F'], bluefHi: ['#A2C1E3', '#4F80B5'], bluefLo: ['#5A7DA8', '#1F466F'],
  rose: ['#C25B4E', '#C2412F'], roseHi: ['#DB7B6C', '#E0705C'], roseLo: ['#8E3B33', '#8C2A1E'], roseCup: ['#6A2622', '#701E16'],
  leaf: ['#5E8A5C', '#4C7A45'], leafHi: ['#7CA678', '#6A9A60'], leafLo: ['#3F6440', '#355A31'],
  // The tomte.
  hat: ['#B5443A', '#C0392B'], hatHi: ['#D2685C', '#E05A4A'], hatLo: ['#84302A', '#8C261C'],
  beard: ['#D9D3C7', '#EFEAE0'], nose: ['#E3A08A', '#E89A80'], coat: ['#556680', '#5C6F8A'], pants: ['#3A4558', '#44526A'],
};
const mixed = ([night, day]) => `color-mix(in oklab, ${day} calc(var(--haag-daylight) * 100%), ${night})`;

const fill = c => `style="fill:var(--${c})"`;
const stroke = (c, w) => `style="fill:none;stroke:var(--${c});stroke-width:${w}"`;
const esc = s => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
const rad = a => a * Math.PI / 180;
const polar = (cx, cy, r, a) => [cx + r * Math.sin(rad(a)), cy - r * Math.cos(rad(a))];
// A circle as a path, so circles can be joined into one shape.
const circ = (x, y, r) => `M${x - r},${y}a${r},${r} 0 1,0 ${2 * r},0a${r},${r} 0 1,0 ${-2 * r},0Z`;

// Håg's cel shading: the shape in its color, a hard-edged highlight on the
// upper left and a shadow on the lower right. `rot` turns the shape about
// (ox, oy); the light stays on the upper left.
let uid = 0;
function cel(defs, d, [base, hi, lo], k = 1, rot = 0, ox = 0, oy = 0) {
  const id = `c${uid++}`, t = rad(-rot);
  const dx = -k * Math.cos(t) + k * Math.sin(t), dy = -k * Math.sin(t) - k * Math.cos(t);
  defs.push(`<path id="${id}" d="${d}"/><clipPath id="${id}a"><use href="#${id}"/></clipPath>`
    + `<clipPath id="${id}b"><use href="#${id}" transform="translate(${dx} ${dy})"/></clipPath>`);
  const g = `<g clip-path="url(#${id}a)"><use href="#${id}" ${fill(lo)}/>`
    + `<use href="#${id}" transform="translate(${dx} ${dy})" ${fill(hi)}/>`
    + `<g clip-path="url(#${id}b)"><use href="#${id}" transform="translate(${-dx} ${-dy})" ${fill(base)}/></g></g>`;
  return rot ? `<g transform="rotate(${rot} ${ox} ${oy})">${g}</g>` : g;
}

// Curves. Shapes run through few points, joined by smooth cubic curves
// (Catmull-Rom, each tangent scaled to the segment's length, so points can be
// far apart where a line runs straight and close where it curls), written to
// two decimals.
const f2 = v => Math.round(v * 100) / 100;
const pt = ([x, y]) => `${f2(x)},${f2(y)}`;
function crBody(pts, closed = false) {
  const n = pts.length, at = i => pts[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
  const dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
  let d = '';
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2), l = dist(p1, p2);
    const k1 = l / (3 * (dist(p0, p1) + l) || 1), k2 = l / (3 * (l + dist(p2, p3)) || 1);
    d += `C${pt([p1[0] + (p2[0] - p0[0]) * k1, p1[1] + (p2[1] - p0[1]) * k1])} ${pt([p2[0] - (p3[0] - p1[0]) * k2, p2[1] - (p3[1] - p1[1]) * k2])} ${pt(p2)}`;
  }
  return d;
}
const cr = (pts, closed = false) => `M${pt(pts[0])}${crBody(pts, closed)}${closed ? 'Z' : ''}`;
// The length along a line of points to each of them.
function lengths(pts) {
  const len = [0];
  for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return len;
}
// Just enough of a line's points to follow it: one wherever it has turned by
// `turn` radians, or run `step`, since the last.
function sparse(pts, step = 3, turn = .45) {
  const out = [pts[0]];
  let run = 0, bend = 0;
  for (let i = 1; i < pts.length - 1; i++) {
    const [a, b, c] = [pts[i - 1], pts[i], pts[i + 1]], u = [b[0] - a[0], b[1] - a[1]], v = [c[0] - b[0], c[1] - b[1]];
    run += Math.hypot(...u); bend += Math.abs(Math.atan2(u[0] * v[1] - u[1] * v[0], u[0] * v[0] + u[1] * v[1]));
    if (run >= step || bend >= turn) { out.push(b); run = 0; bend = 0; }
  }
  out.push(pts[pts.length - 1]);
  return out;
}
// A cubic Bézier as points, for laying things along it.
const bez = (a, b, c, d, n = 28) => Array.from({ length: n + 1 }, (_, i) => {
  const t = i / n, s = 1 - t;
  return [0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]);
});
// A curl: on from p along dir, turning to one side (+1 or -1) as it tightens.
function curl(p, dir, r, turn, side, n = 24) {
  let [x, y] = p, a = Math.atan2(dir[1], dir[0]);
  const st = turn / n;
  return Array.from({ length: n }, (_, i) => {
    a += side * st; const rr = r * (1 - .65 * i / n);
    x += rr * st * Math.cos(a); y += rr * st * Math.sin(a);
    return [x, y];
  });
}
// Points beside a path, swinging from side to side across it.
function weave(pts, amp, waves) {
  return pts.map((p, j) => {
    const q = pts[Math.min(j + 1, pts.length - 1)], o = pts[Math.max(j - 1, 0)], dx = q[0] - o[0], dy = q[1] - o[1], l = Math.hypot(dx, dy) || 1;
    const off = amp * Math.sin(waves * Math.PI * j / (pts.length - 1));
    return [p[0] - dy / l * off, p[1] + dx / l * off];
  });
}
// A brush stroke along points: its width w(t) from start (0) to end (1), or
// tapering from w0 to w1. Only points a..b are drawn, so a piece can be laid
// over another stem where the two weave.
function brush(pts, w0, w1 = w0, a = 0, b = pts.length - 1) {
  const n = pts.length - 1, W = typeof w0 === 'function' ? w0 : t => w0 + (w1 - w0) * t, len = lengths(pts), L = [], Rt = [];
  for (let i = a; i <= b; i++) {
    const p = pts[i], q = pts[Math.min(i + 1, n)], o = pts[Math.max(i - 1, 0)], dx = q[0] - o[0], dy = q[1] - o[1], l = Math.hypot(dx, dy) || 1, w = W(len[i] / len[n]) / 2;
    L.push([p[0] - dy / l * w, p[1] + dx / l * w]); Rt.push([p[0] + dy / l * w, p[1] - dx / l * w]);
  }
  Rt.reverse();
  return `M${pt(L[0])}${crBody(L)}L${pt(Rt[0])}${crBody(Rt)}Z`;
}
// A round eye, where a curl ends.
const eye = ([x, y], r) => circ(f2(x), f2(y), f2(r));
// Pointed at both ends, full in the middle, as a liner brush lays a highlight.
const swell = w => t => w * Math.sin(Math.PI * t) ** .8;

// Light falls from the upper left: how squarely a direction faces it (-1 to 1),
// and the tone that gives, of [base, highlight, shadow].
const facing = ([dx, dy]) => -(dx + dy) / (Math.SQRT2 * (Math.hypot(dx, dy) || 1));
const toneOf = (v, [base, hi, lo], t = .4) => v > t ? hi : v < -t ? lo : base;
// A frame at p turned to angle phi: at(f, s) is f along it and s across.
const frame = (p, phi) => { const c = Math.cos(phi), s = Math.sin(phi); return (f, q) => [p[0] + f * c - q * s, p[1] + f * s + q * c]; };
const LEAF = ['leaf', 'leafHi', 'leafLo'], BLUE = ['bluef', 'bluefHi', 'bluefLo'], ROSE = ['rose', 'roseHi', 'roseLo'];
const HOOD = ['hood', 'hoodHi', 'hoodLo'], BRASS = ['brass', 'brassHi', 'brassLo'];

// Shadows. While SIL is a list, painted shapes add their outlines to it, so
// a raised piece can cast one shadow on the wood below. An outline given as
// "#id" reuses that path rather than repeating it.
let SIL = null;
const sil = d => { if (SIL) SIL.push(d); return d; };
// A shape that is its own outline, kept once.
const painted = (d, color, id = `s${uid++}`) => { sil(`#${id}`); return `<g ${fill(color)}><path id="${id}" d="${d}"/></g>`; };
const castShadow = (ds, off) => `<g transform="translate(${off} ${off})" style="opacity:var(--dropA);fill:var(--drop)">${ds.map(d => d[0] === '#' ? `<use href="${d}"/>` : `<path d="${d}"/>`).join('')}</g>`;
// Light along a carved edge, where a moved copy of the shape (cel) would cross
// the lines beside it: a ribbon on the edge's inner side (or outer, side = 1),
// up to w wide where the edge faces the light (want = 1) or turns from it
// (-1), thinning to nothing well before it runs along the light. The edge's
// points run clockwise.
function shade(pts, w, want, side = -1) {
  const n = pts.length - 1, len = lengths(pts);
  const across = (i, r) => { const q = pts[Math.min(i + r, n)], o = pts[Math.max(i - r, 0)], dx = q[0] - o[0], dy = q[1] - o[1], l = Math.hypot(dx, dy) || 1; return [dy / l, -dx / l]; };
  // Judged over a longer stretch than the direction, so small ripples don't
  // show; and where an edge turns sharply, thinning over some length.
  const k = pts.map((_, i) => w * Math.max(0, (want * facing(across(i, 2)) - .15) / .85));
  for (let i = 1; i <= n; i++) k[i] = Math.min(k[i], k[i - 1] + .4 * (len[i] - len[i - 1]));
  for (let i = n - 1; i >= 0; i--) k[i] = Math.min(k[i], k[i + 1] + .4 * (len[i + 1] - len[i]));
  const at = pts.map((p, i) => { const [x, y] = across(i, 1); return { p, k: k[i], q: [p[0] + side * k[i] * x, p[1] + side * k[i] * y] }; });
  let d = '';
  for (let i = 0; i < at.length; i++) {
    if (!at[i].k) continue;
    const from = Math.max(0, i - 1);
    while (i < at.length - 1 && at[i].k) i++;
    const run = at.slice(from, i + 1);
    // Where the edge only just turns to the light, leave it out.
    if (Math.max(...run.map(r => r.k)) < .25 * w) continue;
    const back = run.map(r => r.q).reverse();
    d += `M${pt(run[0].p)}${crBody(run.map(r => r.p))}L${pt(back[0])}${crBody(back)}Z`;
  }
  return d;
}
// The same round a circle, both ways: `up` where it faces the light, `down`
// where it turns away.
function shadeRound(cx, cy, r, w, up, down, side) {
  const round = from => Array.from({ length: 61 }, (_, i) => polar(cx, cy, r, from + 6 * i));
  return (up ? `<path d="${shade(round(135), w, 1, side)}" ${fill(up)}/>` : '') + (down ? `<path d="${shade(round(-45), w, -1, side)}" ${fill(down)}/>` : '');
}

/* ---------- The painted flowers ---------- */

// A leaf from p toward angle phi, l long and about 1.4w wide, its midrib bowed
// by c (a fraction of w). The half turned from the light is painted over it,
// darker, with a fine light stroke along the lit edge.
function leaf(p, phi, l, w, c = 0, [base, hi, lo] = LEAF) {
  const at = frame(p, phi), j = (f, s) => pt(at(f * l, s * w));
  const half = s => `M${j(0, 0)}C${j(.3, s + c)} ${j(.75, .9 * s + c)} ${j(1, .6 * c)}Q${j(.5, 1.3 * c)} ${j(0, 0)}Z`;
  const s = facing([-Math.sin(phi), Math.cos(phi)]) > 0 ? 1 : -1;
  const whole = sil(`M${j(0, 0)}C${j(.3, 1 + c)} ${j(.75, .9 + c)} ${j(1, .6 * c)}C${j(.75, -.9 + c)} ${j(.3, -1 + c)} ${j(0, 0)}Z`);
  const edge = [[.14, .36], [.36, .55], [.6, .52], [.82, .3]].map(([f, q]) => at(f * l, (s * q + c * (1 - .4 * f)) * w));
  return `<path d="${whole}" ${fill(base)}/><path d="${half(-s)}" ${fill(lo)}/><path d="${brush(edge, swell(Math.min(.24, .2 * w)))}" ${fill(hi)}/>`;
}
// A teardrop from its point at p toward angle phi, round at its far end: a
// petal, or a dab of paint.
function dab(p, phi, l, w) {
  const at = frame(p, phi), j = (f, s) => pt(at(f * l, s * w));
  return `M${j(0, 0)}C${j(.35, 1)} ${j(1, 1.25)} ${j(1, 0)}C${j(1, -1.25)} ${j(.35, -1)} ${j(0, 0)}Z`;
}
// A small blue flower, s a petal's length: five petals, lighter toward the light.
function bloom(x, y, s, rot = 18) {
  const by = { bluef: '', bluefHi: '', bluefLo: '' };
  for (let j = 0; j < 5; j++) {
    const a = rad(rot + j * 72), d = [Math.cos(a), Math.sin(a)];
    by[toneOf(facing(d), BLUE)] += dab([x + .15 * s * d[0], y + .15 * s * d[1]], a, s, .48 * s);
  }
  sil(circ(f2(x), f2(y), f2(.3 * s)));
  return Object.entries(by).map(([c, d]) => d && painted(d, c)).join('')
    + `<circle cx="${f2(x)}" cy="${f2(y)}" r="${f2(.3 * s)}" ${fill('ochre')}/><circle cx="${f2(x - .09 * s)}" cy="${f2(y - .09 * s)}" r="${f2(.11 * s)}" ${fill('liner')}/>`;
}
// A painted rose of radius r: seven petals round its back, lighter toward the
// light and laid over toward it; a dark cup with a curled bud; a light bowl
// petal in front; fine light strokes.
function paintedRose(x, y, r) {
  const petals = Array.from({ length: 7 }, (_, j) => j * 360 / 7 + 8).map(a => [a, facing([Math.sin(rad(a)), -Math.cos(rad(a))])]).sort((p, q) => p[1] - q[1]);
  let b = '';
  sil(petals.map(([a]) => { const [px, py] = polar(x, y, .5 * r, a); return circ(f2(px), f2(py), f2(.48 * r)); }).join(''));
  for (const [a, v] of petals) { const [px, py] = polar(x, y, .5 * r, a); b += `<circle cx="${f2(px)}" cy="${f2(py)}" r="${f2(.48 * r)}" ${fill(toneOf(v, ROSE, .5))}/>`; }
  b += `<circle cx="${f2(x)}" cy="${f2(y)}" r="${f2(.6 * r)}" ${fill('rose')}/>`
    + `<ellipse cx="${f2(x)}" cy="${f2(y - .16 * r)}" rx="${f2(.43 * r)}" ry="${f2(.3 * r)}" ${fill('roseCup')}/>`;
  // The bud: a curl turning in, inside the cup.
  const bud = Array.from({ length: 9 }, (_, j) => { const [px, py] = polar(0, 0, (.27 - .025 * j) * r, 215 + 45 * j); return [x + px, y - .16 * r + .7 * py]; });
  b += `<path d="${brush(bud, t => r * (.13 - .08 * t))}" ${fill('rose')}/>`;
  // The bowl: a crescent across the front, from below the middle on either side.
  const l0 = polar(x, y, .62 * r, -100), l1 = polar(x, y, .62 * r, 100), ri = 1.72 * r, ca = [x, y + .22 * r - ri];
  b += `<path d="M${pt(l0)}A${f2(.62 * r)},${f2(.62 * r)} 0 0,0 ${pt(l1)}A${f2(ri)},${f2(ri)} 0 0,1 ${pt(l0)}Z" ${fill('roseHi')}/>`;
  const onBowl = [-17, -11, -5, 1].map(t => [ca[0] + (ri + .08 * r) * Math.sin(rad(t)), ca[1] + (ri + .08 * r) * Math.cos(rad(t))]);
  const onBack = [-72, -58, -44, -30].map(a => polar(x, y, .8 * r, a));
  return b + `<path d="${brush(onBowl, swell(.08 * r))}${brush(onBack, swell(.09 * r))}" ${fill('liner')}/>`;
}
// A tulip from p (its stem end) toward angle phi, z its size, closed: the tip
// of a petal at the back, and two in front, the one toward the light wrapped
// over the other.
function tulip(p, phi, z) {
  const at = frame(p, phi), j = (f, s) => pt(at(f * z, s * z)), w = facing([-Math.sin(phi), Math.cos(phi)]) > 0 ? 1 : -1;
  const petal = (d, c) => `<path d="${sil(d)}" ${fill(c)}/>`;
  return petal(eye(at(.4 * z, 0), .5 * z), 'leafLo')
    + petal(`M${j(1.2, -.9)}C${j(2.6, -1)} ${j(3.6, -.7)} ${j(4, 0)}C${j(3.6, .7)} ${j(2.6, 1)} ${j(1.2, .9)}Z`, 'tulip')
    + petal(`M${j(.45, 0)}C${j(.4, -1.3 * w)} ${j(1.7, -2 * w)} ${j(3.6, -1.15 * w)}C${j(3.5, -.25 * w)} ${j(2.7, .5 * w)} ${j(1.2, .8 * w)}Z`, 'tulipLo')
    + petal(`M${j(.45, 0)}C${j(.4, 1.3 * w)} ${j(1.7, 2 * w)} ${j(3.6, 1.15 * w)}C${j(3.4, .15 * w)} ${j(2.4, -.85 * w)} ${j(.85, -1 * w)}Q${j(.5, -.6 * w)} ${j(.45, 0)}Z`, 'tulip')
    + `<path d="${brush([[.9, .85], [1.6, 1.2], [2.3, 1.25], [3, 1.12]].map(([f, q]) => at(f * z, q * w * z)), swell(.3 * z))}" ${fill('tulipHi')}/>`;
}

// Folk flower painting in a corner of the case, filling the triangle between
// the dial and the screen's edges: two fine stems cross in the corner and run
// out along its edges, a tendril weaving over and under each; a rose where
// they cross, tulips and small blue flowers, every one on a stem of its own.
// (x0, y0) is the corner, (sx, sy) point into the screen, S is its size. A leg
// stops short where `clear` says it would come too close to the crown or the
// hood. Painted in low relief: the whole casts a slight shadow on the case.
function spandrel(x0, y0, sx, sy, S, clear) {
  const base = ([u, v]) => [x0 + sx * (2.5 + u * S), y0 + sy * (2.5 + v * S)], k = S / 30;
  const legs = [([u, v]) => base([v, u]), base];
  // Whether a frame is mirrored on the screen, and an angle in it on the screen.
  const hand = m => { const [a, b, c] = [m([0, 0]), m([1, 0]), m([0, 1])]; return Math.sign((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])); };
  const toScreen = (m, p, a) => { const [x, y] = m(p), [x1, y1] = m([p[0] + Math.cos(a), p[1] + Math.sin(a)]); return Math.atan2(y1 - y, x1 - x); };
  const ang = (pts, i) => Math.atan2(pts[i + 1][1] - pts[i - 1][1], pts[i + 1][0] - pts[i - 1][0]);
  const lf = (m, p, a, l, w, c) => leaf(m(p), toScreen(m, p, a), l * S, w * S, c / w * hand(m));
  const stem = (d, id) => painted(d, 'leaf', id);
  // A flower's own stem, w wide where it leaves p and bowed by b of its
  // length, ending inside the flower at q.
  const sprig = (m, p, q, b = 0, w = .011) => {
    const [dx, dy] = [q[0] - p[0], q[1] - p[1]], on = t => [p[0] + t * dx - b * dy, p[1] + t * dy + b * dx];
    return stem(brush(sparse(bez(p, on(.33), on(.67), q, 12).map(m), 1.5), w * S, .7 * w * S));
  };
  const turn = ([x, y]) => 18 + (x * 7 + y * 13) % 72;   // each blue flower turned its own way
  SIL = [];
  let under = '', leaves = '', stems = '', top = '', flowers = '';
  // Behind the rose, leaves fan out from edge to edge, toward the dial.
  const C = [.38, .38], X = [.2, .2];   // the rose, and where the legs cross
  for (const [da, l] of [[-.95, .26], [-.35, .3], [.35, .3], [.95, .26]]) leaves += lf(base, C, Math.PI / 4 + da, l, .062, da > 0 ? -.012 : .012);
  const P0 = [.1, .36], P1 = [.14, .16];
  for (const m of legs) {
    // How far along its edge this leg can reach and stay clear.
    const ok = r => { for (let u = .3; u <= r; u += .03) if (!clear(m([u, .05])) || !clear(m([.95 * u, .33]))) return false; return true; };
    let r = .98;
    while (r > .5 && !ok(r)) r -= .03;
    // The leg: from a curl in the corner, across the diagonal, out along the edge to a curl.
    const P2 = [Math.min(.4, .45 * r), .06], P3 = [.98 * r, .07];
    const tail = curl(P0, [P0[0] - P1[0], P0[1] - P1[1]], .06, 1.7 * Math.PI, 1).reverse(), mid = bez(P0, P1, P2, P3, 40);
    const main = [...tail, ...mid, ...curl(P3, [P3[0] - P2[0], P3[1] - P2[1]], .04, 1.6 * Math.PI, 1)];
    // The tendril: out of the stem, over it, under it, and free in a curl of its own.
    const fine = bez(P0, P1, P2, P3, 60), tw = weave(fine.slice(20, 56), .045, 2.6), te = tw.length - 1;
    const tend = [...tw, ...curl(tw[te], [tw[te][0] - tw[te - 1][0], tw[te][1] - tw[te - 1][1]], .03, 1.5 * Math.PI, 1, 16)];
    const ms = sparse(main.map(m)), legId = `s${uid++}`, tendId = `s${uid++}`;
    const tp = tend.map(m);
    under += stem(brush(sparse(tp, 1.2, .3), .011 * S, .006 * S) + eye(tp[tp.length - 1], .0065 * S), tendId);
    for (const [i, a, l, w] of [[24, .75, .2, .055], [44, .75, .17, .05], [56, -.7, .1, .032]]) leaves += lf(m, fine[i], ang(fine, i) + a, l, w, .012);
    // A tulip on a short stem, leaning toward the dial.
    const tb = fine[40], th = [tb[0] + .05, tb[1] + .14], ta = 1.15, z = .038;
    under += sprig(m, tb, [th[0] + .6 * z * Math.cos(ta), th[1] + .6 * z * Math.sin(ta)], -.08);
    // Blue flowers: one tucked behind the rose, one past the tulip where it's clear.
    const b1 = [tw[7][0], tw[7][1] + .05], b2 = [.7, .33], far = r > .8 && clear(m(b2));
    under += sprig(m, tw[4], b1, 0, .008) + (far ? sprig(m, fine[46], b2, .1, .009) : '');
    flowers += tulip(m(th), toScreen(m, th, ta), z * S) + bloom(...m(b1), 1.35 * k, turn(m(b1))) + (far ? bloom(...m(b2), 1.35 * k, turn(m(b2))) : '');
    // Near the end, a small rose where the leg is long enough for one, else a blue flower.
    const fe = fine[52], fr = [fe[0], fe[1] + (r > .8 ? .13 : .1)];
    under += sprig(m, fine[50], fr, .08);
    flowers += r > .8 ? paintedRose(...m(fr), 2.25 * k) : bloom(...m(fr), 1.35 * k, turn(m(fr)));
    // The stem swells where it crosses the corner and thins toward its curl;
    // a round eye ends each.
    stems += stem(brush(ms, t => S * (.024 - .015 * t)) + eye(ms[0], .016 * S) + eye(ms[ms.length - 1], .0085 * S), legId);
    // A light stroke along the stem's lit side, where it runs straight.
    const ml = lengths(main.map(m)), sl = lengths(ms), t0 = ml[tail.length] / ml[ml.length - 1], t1 = ml[tail.length + mid.length - 1] / ml[ml.length - 1];
    const seg = ms.filter((_, i) => { const t = sl[i] / sl[sl.length - 1]; return t > t0 + .15 * (t1 - t0) && t < t1 - .2 * (t1 - t0); });
    if (seg.length > 2) {
      const nrm = seg.map((p, i) => { const q = seg[Math.min(i + 1, seg.length - 1)], o = seg[Math.max(i - 1, 0)], dx = q[0] - o[0], dy = q[1] - o[1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l]; });
      const side = Math.sign(nrm.reduce((s, q) => s + facing(q), 0)) || 1;
      stems += `<path d="${brush(seg.map((p, i) => [p[0] + side * nrm[i][0] * .004 * S, p[1] + side * nrm[i][1] * .004 * S]), swell(.006 * S))}" ${fill('leafHi')}/>`;
    }
    // Where the tendril first crosses the stem, the same tendril again on top,
    // its shadow falling on the stem alone.
    const [cx, cy] = m(fine[20 + Math.round(te / 2.6)]), near = `${legId}n`, on = `${legId}o`;
    top += `<clipPath id="${near}"><path d="${eye([cx, cy], .05 * S)}"/></clipPath><clipPath id="${on}"><use href="#${legId}"/></clipPath>`
      + `<g clip-path="url(#${near})"><g clip-path="url(#${on})"><use href="#${tendId}" transform="translate(.3 .3)" style="fill:var(--drop);opacity:var(--dropA)"/></g><use href="#${tendId}" ${fill('leaf')}/></g>`;
  }
  // In the corner, a small blue flower; at the crossing, the rose, a tulip beyond it.
  const b0 = [.08, .08], t3 = [.5, .5], z = .038;
  under += sprig(base, X, b0, .12);
  stems += sprig(base, X, C, 0, .02) + sprig(base, C, [t3[0] + .4 * z, t3[1] + .4 * z], 0, .016);
  flowers += bloom(...base(b0), 1.35 * k, turn(base(b0))) + tulip(base(t3), toScreen(base, t3, Math.PI / 4), z * S);
  const rose = paintedRose(...base(C), 3.9 * k), shadow = castShadow(SIL, .35);
  SIL = null;
  return shadow + under + leaves + stems + top + flowers + rose;
}

/* ---------- The crown, the hood and the case ---------- */

// The crest's shape, for the crown and for keeping the corner flowers clear of
// it. It rises from the hood at 10 and 2 o'clock to a peak, and is only as tall
// as the screen allows above the dial. Where there's room (portrait), a brass
// finial stands on the peak; where there's little, the crest is fuller toward
// its ends instead. Points are (across, up): across 1 is 2 o'clock, up 1 the peak.
const CREST = [[0, 1], [.06, .9], [.1, .7], [.16, .66], [.24, .76], [.31, .7], [.36, .54], [.46, .48], [.56, .5], [.64, .42], [.76, .3], [.86, .26], [.94, .2], [.985, .1], [1, 0]];
function crestShape({ cy }) {
  const r0 = 1.17 * R, room = cy - r0 - 1.2, tall = room > 14, rf = 1.9;
  const H = Math.min(.5 * R, room - (tall ? 2 * rf + .6 : 0)), g = tall ? 1 : .7;
  // The points mirrored, and a smooth line through them (Catmull-Rom), finely
  // sampled for measuring.
  const K = [...CREST.slice(1).reverse().map(([u, v]) => [-u, v]), ...CREST], pts = [];
  for (let i = 0; i < K.length - 1; i++) {
    const p0 = K[Math.max(i - 1, 0)], p1 = K[i], p2 = K[i + 1], p3 = K[Math.min(i + 2, K.length - 1)];
    for (let j = 0; j < 8; j++) {
      const t = j / 8;
      pts.push([0, 1].map(k => .5 * (2 * p1[k] + (p2[k] - p0[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t * t + (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * t ** 3)));
    }
  }
  pts.push(K[K.length - 1]);
  // Evened out a little, so it turns without corners.
  let hp = pts.map(([u, v]) => [u, H * Math.max(0, v) ** g]);
  for (let n = 0; n < 8; n++) hp = hp.map((p, i) => i && i < hp.length - 1 ? [0, 1].map(k => (hp[i - 1][k] + 2 * p[k] + hp[i + 1][k]) / 4) : p);
  // Its height above the hood at a point across it; none beyond its ends.
  const height = u => {
    const i = hp.findIndex(p => p[0] >= u);
    if (i <= 0) return 0;
    const [u0, h0] = hp[i - 1], [u1, h1] = hp[i];
    return h0 + (h1 - h0) * (u - u0) / ((u1 - u0) || 1);
  };
  return { r0, tall, rf, pts: hp, height };
}

// Flowers painted along the crown: a vine either side of a rose at the top,
// thinning as it goes to end in a curl, small blue flowers on its outer swings
// and pairs of leaves on its inner ones. P(a, f) is the place at angle a, f of
// the way from `rin` to `rout(a)`.
function crownPainting({ cx, cy, rin, rout, span }, rx, ry, rr) {
  const step = 10, gap = 9, P = (a, f) => polar(cx, cy, rin + f * (rout(a) - rin), a), deep = a => rout(a) - rin;
  const wave = a => .5 + .18 * Math.sin(Math.PI * (a - gap) / step);
  let b = '', reach = gap;
  while (reach < span && deep(reach + 1) >= 1.8) reach++;
  for (const s of [-1, 1]) {
    // From the middle of the rose, which hides where the two vines meet.
    const pts = [], f0 = (cy - ry - rin) / (rout(0) - rin);
    for (let a = 0; a <= reach; a += 1) { const t = Math.min(1, a / gap), e = t * t * (3 - 2 * t); pts.push(P(s * a, f0 + (wave(a) - f0) * e)); }
    const [p, q] = pts.slice(-2);
    // The curl turns to the side with more room.
    pts.push(...curl(q, [q[0] - p[0], q[1] - p[1]], Math.min(1, .26 * deep(reach)), 1.6 * Math.PI, wave(reach) < .5 ? -s : s, 16));
    b += `<path d="${brush(sparse(pts, 1.5, .35), t => .46 - .24 * t)}${eye(pts[pts.length - 1], .2)}" ${fill('leaf')}/>`;
  }
  for (let k = 0; gap + step * (k + .5) <= reach - 3; k++) for (const side of [-1, 1]) {
    const a = side * (gap + step * (k + .5)), s = Math.max(3.2, Math.min(deep(a), 7));
    if (k % 2 === 0) { const [x, y] = P(a, .68); b += bloom(x, y, .23 * s, a); continue; }
    // Along the band either way, tilted outward.
    const [x, y] = P(a, .32), ox = Math.sin(rad(a)), oy = -Math.cos(rad(a));
    for (const t of [-1, 1]) b += leaf([x, y], Math.atan2(.8 * t * Math.sin(rad(a)) + .6 * oy, .8 * t * Math.cos(rad(a)) + .6 * ox), .62 * s, .19 * s, .2 * t);
  }
  // The rose at the top, set on two leaves.
  return b + leaf([rx, ry], Math.PI + .3, 1.9 * rr, .5 * rr, -.2) + leaf([rx, ry], -.3, 1.9 * rr, .5 * rr, .2) + paintedRose(rx, ry, rr);
}

// The crown: a carved crest with flowers painted along it. It adds its
// outline to `out`, for its shadow.
function crown(defs, g, out) {
  const { cx, cy } = g, c = crestShape(g), { r0, tall, rf } = c, h0 = c.height(0), rb = r0 - 3;
  const at = ([u, h]) => polar(cx, cy, r0 + h, u * 60);
  // Its edge, ending under the hood, which covers it.
  const edge = sparse([[-1, -3], [-1, -1], ...c.pts, [1, -1], [1, -3]].map(at), .55, .12);
  const outline = `${cr(edge)}A${f2(rb)},${f2(rb)} 0 0,0 ${pt(edge[0])}Z`;
  out.push(outline);
  let b = `<path d="${outline}" ${fill('hood')}/><path d="${shade(edge, .8, 1)}" ${fill('hoodHi')}/><path d="${shade(edge, .8, -1)}" ${fill('hoodLo')}/>`;
  // A V-cut groove inside the edge, everywhere the same distance from it, so
  // the two never meet, and running down under the hood. Its far wall catches
  // the light.
  const d = 1.35, u1 = 1 - d / (rad(60) * r0);
  const inner = u => Math.min(...c.pts.map(([v, h]) => { const x = (v - u) * rad(60) * (r0 + h); return Math.abs(x) < d ? h - Math.sqrt(d * d - x * x) : Infinity; }));
  const gv = sparse([[-u1, -2], [-u1, -1], [-u1, 0], ...c.pts.filter(([u]) => Math.abs(u) < u1).map(([u]) => [u, inner(u)]), [u1, 0], [u1, -1], [u1, -2]].map(at), .55, .12);
  b += `<path d="${shade(gv, .42, 1)}${shade(gv, .42, -1, 1)}" ${fill('hoodHi')}/><path d="${brush(gv, .28)}" ${fill('hoodLo')}/>`;
  // A seam where it meets the hood, from one end of the groove to the other.
  b += `<path d="${brush(Array.from({ length: 25 }, (_, i) => at([u1 * (i / 12 - 1), .05])), .42)}" ${fill('hoodLo')}/>`;
  const rin = r0 + .5, rout = a => r0 + c.height(a / 60) - d - .4, bh = rout(0) - rin;
  const rr = Math.min(.36 * bh, 3.4), [rx, ry] = polar(cx, cy, rin + (tall ? .42 : .5) * bh, 0);
  b += crownPainting({ cx, cy, rin, rout, span: 57 }, rx, ry, rr);
  if (!tall) return b;
  // A turned brass finial on the peak: a neck, a collar, a ball.
  const py = cy - r0 - h0, neck = `M${f2(cx - .6)},${f2(py + .4)}L${f2(cx - .3)},${f2(py - .7)}L${f2(cx + .3)},${f2(py - .7)}L${f2(cx + .6)},${f2(py + .4)}Z`;
  const collar = `M${f2(cx - .95)},${f2(py - .7)}a.95,.38 0 1,0 1.9,0a.95,.38 0 1,0 -1.9,0Z`, ball = circ(cx, f2(py - .9 - rf), rf);
  out.push(neck, collar, ball);
  return b + `<path d="${neck}" ${fill('brassLo')}/>` + cel(defs, collar, BRASS, .2) + cel(defs, ball, BRASS, .35);
}

// The hood round the dial, turned wood: a rounded rim, a cove inside it (lit
// on its far side, as a hollow is), and carved beads at its inner edge.
function hood(defs, { cx, cy }) {
  let beads = '';
  for (let i = 0; i < 44; i++) { const [x, y] = polar(cx, cy, 1.04 * R, i * 360 / 44); beads += circ(f2(x), f2(y), f2(.034 * R)); }
  return `<circle cx="${cx}" cy="${cy}" r="${1.17 * R}" ${fill('hood')}/>` + shadeRound(cx, cy, 1.17 * R, 1.25, 'hoodHi', 'hoodLo')
    + shadeRound(cx, cy, 1.125 * R, .7, 'hoodLo', 'hoodHi') + shadeRound(cx, cy, 1.08 * R, .7, 'hoodHi', 'hoodLo', 1)
    + cel(defs, beads, ['bead', 'beadHi', 'beadLo'], .3);
}

// A tomte riding the pendulum's bob; (x, y) is the top of the bob.
function rider(defs, x, y) {
  const p = (u, v) => `${x + u},${y + v}`;
  return `<path d="M${p(-2.3, -1)}h1.5v4.1h-1.5ZM${p(.8, -1)}h1.5v4.1h-1.5Z" ${fill('pants')}/>`
    + `<ellipse cx="${x - 1.6}" cy="${y + 3.3}" rx="1.2" ry=".75" ${fill('ink')}/><ellipse cx="${x + 1.6}" cy="${y + 3.3}" rx="1.2" ry=".75" ${fill('ink')}/>`
    + cel(defs, `M${p(-3, .3)}L${p(-2.3, -5)}L${p(2.3, -5)}L${p(3, .3)}Q${p(0, 1.1)} ${p(-3, .3)}Z`, ['coat', 'coat', 'pants'], .4)
    + `<circle cx="${x - 3.1}" cy="${y - .5}" r=".95" ${fill('hat')}/><circle cx="${x + 3.1}" cy="${y - .5}" r=".95" ${fill('hat')}/>`
    + `<path d="M${p(-2.8, -6.6)}Q${p(-3.3, -2)} ${p(0, -.5)}Q${p(3.3, -2)} ${p(2.8, -6.6)}Z" ${fill('beard')}/>`
    + `<path d="M${p(-1, -4.2)}Q${p(0, -2.2)} ${p(1, -4.2)}" ${stroke('tulipLo', .25)}/>`
    + cel(defs, `M${p(-3.2, -6.1)}Q${p(-2.6, -11)} ${p(1.9, -14.4)}Q${p(1.1, -10.4)} ${p(3.2, -6.1)}Q${p(0, -5.4)} ${p(-3.2, -6.1)}Z`, ['hat', 'hatHi', 'hatLo'], .5)
    + `<circle cx="${x}" cy="${y - 6}" r="1.1" ${fill('nose')}/>`;
}

// The window in the case below the dial, framed like the hood, the frame
// casting a shadow into it. The pendulum swings in it, drawn apart.
function windowFrame(defs, { cx, w, x0, x1, y0, y1 }) {
  const arch = (e = 0, o = 0) => `M${f2(x0 - e + o)},${f2(y1 + e + o)}L${f2(x0 - e + o)},${f2(y0 + w / 2 + o)}A${f2(w / 2 + e)},${f2(w / 2 + e)} 0 0,1 ${f2(x1 + e + o)},${f2(y0 + w / 2 + o)}L${f2(x1 + e + o)},${f2(y1 + e + o)}Z`;
  const id = `w${uid++}`;
  defs.push(`<clipPath id="${id}"><path d="${arch()}"/></clipPath>`);
  return castShadow([arch(2.4)], .9)
    + cel(defs, arch(2.4), HOOD, .6) + cel(defs, arch(1.2), HOOD, -.4)
    + `<path d="${arch()}" ${fill('glass')}/>`
    + `<path clip-path="url(#${id})" fill-rule="evenodd" d="M${f2(x0 - 3)},${f2(y0 - 3)}H${f2(x1 + 3)}V${f2(y1 + 3)}H${f2(x0 - 3)}Z${arch(0, .9)}" ${fill('glassLo')}/>`;
}
// The pendulum at rest, a tomte riding its bob.
function pendulum({ cx, cy, win: { x0, y0, y1, w } }) {
  const defs = [], rb = .17 * R, by = y1 - rb - 4;
  // The bob's engraving: V-cut rings, dark with a light edge below.
  const ring = r => `<circle cx="${cx + .15}" cy="${f2(by + .15)}" r="${f2(r)}" ${stroke('brassHi', .2)}/><circle cx="${cx}" cy="${f2(by)}" r="${f2(r)}" ${stroke('brassLo', .25)}/>`;
  const b = `<line x1="${cx}" y1="${cy}" x2="${cx}" y2="${f2(by)}" ${stroke('brassLo', .7)}/><line x1="${cx - .15}" y1="${cy}" x2="${cx - .15}" y2="${f2(by - rb)}" ${stroke('brassHi', .18)}/>`
    + cel(defs, circ(cx, f2(by), f2(rb)), BRASS, .6) + ring(.13 * R) + ring(.075 * R)
    + cel(defs, circ(cx, f2(by), f2(.03 * R)), BRASS, .2) + rider(defs, cx, by - rb + .6);
  return svg([x0, y0, w, y1 - y0], defs, b, 'class="pend"');
}
// Light on the window's glass, in two faint streaks at Håg's 45 degrees,
// running past the glass at both ends. `a` is where one meets the left side,
// `t` its height there, both in widths of the window.
function glass({ x0, y0, y1, w }) {
  const streak = (a, t) => {
    const at = (x, y) => pt([x0 + x * w, y0 + y * w]);
    return `<path d="M${at(-.2, a + .2)}L${at(1.2, a - 1.2)}V${f2(y0 + (a + t - 1.2) * w)}L${at(-.2, a + t + .2)}Z" style="fill:#fff;fill-opacity:calc(.06 + .16 * var(--haag-daylight))"/>`;
  };
  return svg([x0, y0, w, y1 - y0], [], streak(.95, .24) + streak(1.32, .08));
}

/* ---------- The names ---------- */

// A name's width in em.
const measure = document.createElement('canvas').getContext('2d');
function textEm(text, weight = 600) {
  measure.font = `${weight} 100px ${FONT}`;
  return measure.measureText(text).width / 100 + .06 * text.length;
}
const sizing = px => {
  const floor = MIN_PX * 100 / px;
  return { size: Math.max(LABEL, floor), least: Math.max(MIN_FIT * LABEL, floor) };
};
const roomFor = n => .9 * 2 * Math.PI * LABEL_R * R / n;

/**
 * How many sections fit on a screen whose shorter side is `px`: the longest
 * of the states' names must fit its section at the least size. Never under
 * Home, the states and one zone; never over MOST.
 */
export function sectionsFor(px, states) {
  const longest = Math.max(...states.map(s => textEm(s))), { least } = sizing(px);
  let n = MOST;
  while (n > states.length + 2 && longest * least > roomFor(n)) n--;
  return n;
}

// The names on arcs outside the markings; on the lower half they run the
// other way, so they read upright. All share one size, the largest at which
// every name fits its section; one still too long is cut short. Home is bold
// and a step larger. Capitals are centred on one circle.
function labels(defs, { cx, cy, px }, names) {
  const n = names.length, room = roomFor(n), rL = LABEL_R * R, { size, least } = sizing(px), up = i => i ? 1 : HOME_UP;
  const em = (t, i) => textEm(t, i ? 600 : 700) * up(i);
  const s0 = Math.max(least, Math.min(size, ...names.map((t, i) => room / em(t, i))));
  return names.map((name, i) => {
    let text = name;
    if (em(text, i) * s0 > room) {
      while (text.length > 1 && em(`${text}…`, i) * s0 > room) text = text.slice(0, -1).trimEnd();
      text += '…';
    }
    const s = s0 * up(i), cap = s * .72, a = i * 360 / n, flip = a > 90 && a < 270, r = rL + (flip ? cap / 2 : -cap / 2), id = `l${uid++}`;
    const [p, q] = [polar(cx, cy, r, flip ? a + 60 : a - 60), polar(cx, cy, r, flip ? a - 60 : a + 60)];
    defs.push(`<path id="${id}" d="M${pt(p)}A${f2(r)},${f2(r)} 0 0,${flip ? 0 : 1} ${pt(q)}"/>`);
    return `<text class="name" style="font-size:${f2(s)}px;font-weight:${i ? 600 : 700}"><textPath href="#${id}" startOffset="50%" text-anchor="middle">${esc(text)}</textPath></text>`;
  }).join('');
}

/* ---------- The hands ---------- */

// A heavy pierced hand, L long, pointing up from the center: a tapering
// shaft, an openwork spade, a counterweight with a hole, and a pointer past
// its ring.
function shaft(L) {
  const s = .085 * R, y = -.6 * L, w0 = .028 * R, w1 = .011 * R, tr = TIP, pl = .045 * R, pb = .022 * R;
  const spade = k => `M0,${y - s * k}C${.45 * s * k},${y - .55 * s * k} ${.75 * s * k},${y - .15 * s * k} ${.5 * s * k},${y + .2 * s * k}`
    + `C${.3 * s * k},${y + .45 * s * k} ${.08 * s * k},${y + .35 * s * k} 0,${y + .15 * s * k}`
    + `C${-.08 * s * k},${y + .35 * s * k} ${-.3 * s * k},${y + .45 * s * k} ${-.5 * s * k},${y + .2 * s * k}`
    + `C${-.75 * s * k},${y - .15 * s * k} ${-.45 * s * k},${y - .55 * s * k} 0,${y - s * k}Z`;
  return `<path d="M${-w0},0L${-.6 * w1},${y + .15 * s}L${.6 * w1},${y + .15 * s}L${w0},0Z`
    + `M${-.8 * w1},${y - .9 * s}L${-.5 * w1},${-L + tr * .9}L${.5 * w1},${-L + tr * .9}L${.8 * w1},${y - .9 * s}Z`
    + `M${-.7 * w1},0L${-.7 * w1},${.13 * R}L${.7 * w1},${.13 * R}L${.7 * w1},0Z`
    + `M${-pb},${-L - .75 * tr}L${-.85 * pb},${-L - tr}Q${-.2 * pb},${-L - tr - .45 * pl} 0,${-L - tr - pl}`
    + `Q${.2 * pb},${-L - tr - .45 * pl} ${.85 * pb},${-L - tr}L${pb},${-L - .75 * tr}Z"/>`
    + `<path fill-rule="evenodd" d="${spade(1)}${spade(.48)}${circ(0, .17 * R, .045 * R)}${circ(0, .17 * R, .02 * R)}"/>`;
}

// A monogram: the first letter of each word of a name, up to three; of a
// single word, its first two letters.
function monogram(name) {
  const words = name.trim().split(/\s+/).map(w => [...w]);
  return words.length > 1 ? words.slice(0, 3).map(w => w[0]).join('').toUpperCase() : (words[0][0] ?? '?').toUpperCase() + (words[0][1] ?? '');
}

/* ---------- The whole clock ---------- */

// Where things go on a screen `w` by `h` pixels. Where there's room below
// the dial, it sits higher, over a window for the pendulum.
const WINDOW = 36;   // the least height of one that holds it
function geometry(w, h) {
  const px = Math.min(w, h), W = w * 100 / px, H = h * 100 / px, cx = W / 2, below = 1.17 * R + 5, foot = 9;
  const least = 55 + below + WINDOW + foot;
  if (H < least) return { px, W, H, cx, cy: H / 2 };
  const cy = 55 + .22 * (H - least), ww = .78 * R;
  return { px, W, H, cx, cy, win: { cx, w: ww, x0: cx - ww / 2, x1: cx + ww / 2, y0: cy + below, y1: H - foot } };
}

const svg = ([x, y, w, h], defs, body, more = '') => `<svg viewBox="${f2(x)} ${f2(y)} ${f2(w)} ${f2(h)}" aria-hidden="true" ${more}><defs>${defs.join('')}</defs>${body}</svg>`;

// All that doesn't move. The case's paint is the stage's background.
function still(g, names) {
  const { W, H, cx, cy, win } = g, defs = [], n = names.length;
  let b = win ? windowFrame(defs, win) : '';
  // Flowers in the corners, as far as each corner allows: clear of the crest
  // and the hood, whose edge at angle a is `edge(a)`, and of the window.
  const c = crestShape(g), edge = a => Math.abs(a) < 60 ? c.r0 + c.height(a / 60) : c.r0;
  const toward = (x, y) => Math.atan2(x - cx, cy - y) * 180 / Math.PI;
  const clear = ([x, y]) => Math.hypot(x - cx, y - cy) > edge(toward(x, y)) + 2;
  for (const [x, y, sx, sy] of [[0, 0, 1, 1], [W, 0, -1, 1], [0, H, 1, -1], [W, H, -1, -1]]) {
    let S = Math.min((Math.hypot(cx - x, cy - y) - edge(toward(x, y)) - 5.5) / .82, 36);
    if (win && y === H) S = Math.min(S, (W - win.w) / 2 - 8);
    b += spandrel(x, y, sx, sy, S, clear);
  }
  // The crown and the hood stand out from the case, casting a shadow on it.
  const out = [], top = crown(defs, g, out);
  b += castShadow([...out, circ(cx, cy, 1.17 * R)], 1) + top + hood(defs, g);
  // The dial: white enamel, domed a little, the hood's rim casting a thin
  // shadow on its upper left.
  b += cel(defs, circ(cx, cy, R), ['enamel', 'enamelHi', 'enamelLo'], 1.1) + shadeRound(cx, cy, R, 1.1, 'shade');
  // Markings inside the names: a thick rule and a thin one, three ticks
  // between places, the middle one longer, and a four-pointed star at each
  // place, larger at Home.
  b += `<circle cx="${cx}" cy="${cy}" r="${.825 * R}" ${stroke('ink', .34)}/><circle cx="${cx}" cy="${cy}" r="${.76 * R}" ${stroke('ink', .16)}/>`;
  for (let i = 0; i < n; i++) {
    for (let j = 1; j < 4; j++) {
      const a = (i + j / 4) * 360 / n, [x0, y0] = polar(cx, cy, .825 * R, a), [x1, y1] = polar(cx, cy, (j === 2 ? .76 : .79) * R, a);
      b += `<line x1="${f2(x0)}" y1="${f2(y0)}" x2="${f2(x1)}" y2="${f2(y1)}" ${stroke('ink', j === 2 ? .3 : .18)}/>`;
    }
    const a = i * 360 / n, [x, y] = polar(cx, cy, .79 * R, a), z = i ? 1 : 1.2, j = (u, v) => pt([x + u * z, y + v * z]);
    b += `<path d="M${j(0, -1.8)}Q${j(.17, -.17)} ${j(.85, 0)}Q${j(.17, .17)} ${j(0, 1.8)}Q${j(-.17, .17)} ${j(-.85, 0)}Q${j(-.17, -.17)} ${j(0, -1.8)}Z" transform="rotate(${f2(a)} ${f2(x)} ${f2(y)})" ${fill('ink')}/>`;
  }
  b += labels(defs, g, names);
  // Under the time, Håg as the maker, and a painted flourish: an S either
  // way ending in a curl, a small diamond between.
  const my = cy + .47 * R + 3;
  let flo = `M${cx},${f2(my + .9)}L${cx + .55},${f2(my + 1.5)}L${cx},${f2(my + 2.1)}L${cx - .55},${f2(my + 1.5)}Z`;
  for (const s of [-1, 1]) {
    const sc = bez([cx + s * .8, my + 1.5], [cx + s * 2, my + .4], [cx + s * 2.9, my + 2.6], [cx + s * 4.3, my + 1.5], 12);
    flo += brush(sparse([...sc, ...curl(sc[12], [sc[12][0] - sc[11][0], sc[12][1] - sc[11][1]], .55, 1.5 * Math.PI, -s, 16)]), t => .32 * (1 - .7 * t));
  }
  b += `<text class="mark" x="${f2(cx + .3)}" y="${f2(my)}" text-anchor="middle">HÅG</text><path d="${flo}" ${fill('ink')}/>`;
  return svg([0, 0, W, H], defs, b);
}

// The hands, longest first, with their shadows on the dial under them all.
// `data-tip`: how far out a ring sits; its monogram stays upright.
function hands(g, people) {
  const { W, H, cx, cy } = g, defs = [], step = Math.min(STEP, SPREAD / Math.max(1, people.length - 1));
  let under = '', tipsUnder = '', shafts = '', tips = '';
  people.forEach(({ name, color }, i) => {
    const L = (HAND - i * step) * R, m = monogram(name);
    under += `<g data-i="${i}" data-off=".9" ${fill('cast')}>${shaft(L)}</g>`;
    tipsUnder += `<g data-i="${i}" data-off=".9" data-tip="${f2(L)}"><circle r="${f2(TIP + .3)}" ${fill('cast')}/></g>`;
    shafts += `<g data-i="${i}" ${fill('ink')}>${shaft(L)}</g>`;
    tips += `<g data-i="${i}" data-tip="${f2(L)}"><circle r="${f2(TIP)}" style="fill:${color};stroke:var(--ink);stroke-width:.55"/>`
      + `<text class="mono${m.length > 2 ? ' three' : ''}" text-anchor="middle" y="${m.length > 2 ? .68 : .86}">${esc(m)}</text></g>`;
  });
  return svg([0, 0, W, H], defs, `<g opacity=".5">${under}${tipsUnder}</g>${shafts}`
    + cel(defs, circ(cx, cy, .065 * R), ['ink', 'inkHi', 'ink'], .5) + `<circle cx="${cx}" cy="${cy}" r=".7" ${fill('brass')}/>${tips}`);
}

export const STYLE = `
  :host { display: block; }
  .stage {
    ${Object.entries(COLORS).map(([k, c]) => `--${k}: ${mixed(c)};`).join(' ')}
    --dropA: calc(.42 - .2 * var(--haag-daylight));   /* how dark shadows on the case are */
    position: relative;
    width: 100%;
    height: 100%;
    overflow: hidden;
    /* The case's paint, Håg's split a slight change in it. */
    background: linear-gradient(var(--haag-split), var(--caseA) 50%, var(--caseB) 50%);
    font-family: ${FONT};
  }
  :host([between]) .stage { background: none; }
  /* Layers of their own: moving hands and fades don't paint the face again. */
  .face, .hands { position: absolute; inset: 0; will-change: opacity; }
  .window { position: absolute; overflow: hidden; }
  .window[hidden] { display: none; }
  svg { position: absolute; inset: 0; width: 100%; height: 100%; }
  .name { fill: var(--ink); letter-spacing: .06em; }
  .mark { fill: var(--ink); font-size: 1.7px; font-weight: 700; letter-spacing: .35em; }
  .mono { fill: var(--mono); font-size: 2.4px; font-weight: 700; letter-spacing: .02em; }
  .mono.three { font-size: 1.9px; }
  .hands [data-i] { transition: transform 1.8s cubic-bezier(.65, 0, .35, 1); }
  .hands.placed [data-i] { transition: none; }
  .pend { overflow: visible; animation: swing 1.2s cubic-bezier(.37, 0, .63, 1) infinite alternate; }
  .stage.paused .pend { animation-play-state: paused; }
  @keyframes swing { from { transform: rotate(-3.2deg); } to { transform: rotate(3.2deg); } }
  @media (prefers-reduced-motion: reduce) {
    .hands [data-i] { transition: none; }
    .pend { animation: none; }
  }
`;

// Colors for Håg, which doesn't see the stage's own: the case's two tones,
// and the face's ink for the clock.
export const CASE = [mixed(COLORS.caseA), mixed(COLORS.caseB)];
const INK = mixed(COLORS.ink);

// What fades between glances.
export const SCENE = '.face, .window, .hands';
// The clock's slot is under the hands, so they pass over the time.
export const TEMPLATE = `<div class="stage paused"><div class="face" role="img"></div><div class="window" hidden></div><slot name="clock"></slot><div class="hands"></div></div>`;

export class Face {
  constructor(stage) {
    this._stage = stage;
    [this._face, this._window, this._hands] = ['.face', '.window', '.hands'].map(s => stage.querySelector(s));
    this._angles = new Map();   // person → degrees, counting on past 360 so a hand turns the short way
  }

  // True when the size changed. Draw again after it.
  resize() {
    const w = this._stage.clientWidth, h = this._stage.clientHeight, key = `${w} ${h}`;
    if (!w || !h || key === this._size) return false;
    this._size = key;
    this._g = geometry(w, h);
    return true;
  }

  // The typeface loaded: measure and draw everything again.
  stale() { this._stillKey = this._handsKey = null; }

  get px() { return this._g?.px; }

  /**
   * names: the sections, clockwise from Home. people: [{ id, name, color,
   * at }], `at` the index of their section. With `swing`, hands move to their
   * places; otherwise they're put there. label: the face, in words.
   */
  draw({ names, people, swing, label }) {
    const g = this._g;
    if (!g) return;
    this._face.setAttribute('aria-label', label);
    const stillKey = JSON.stringify([this._size, names]), handsKey = JSON.stringify([this._size, people.map(p => [p.id, p.name, p.color])]);
    if (stillKey !== this._stillKey) {
      if (!this._stillKey || this._stillSize !== this._size) this._drawWindow(g);
      this._stillKey = stillKey;
      this._stillSize = this._size;
      this._face.innerHTML = still(g, names);
    }
    const fresh = handsKey !== this._handsKey;
    if (fresh) {
      this._handsKey = handsKey;
      this._hands.innerHTML = hands(g, people);
    }
    this._point(g, names.length, people, swing && !fresh);
  }

  _drawWindow(g) {
    const { win, W, H } = g, el = this._window, pc = v => `${f2(100 * v)}%`;
    el.hidden = !win;
    if (!win) { el.innerHTML = ''; return; }
    const h = win.y1 - win.y0;
    Object.assign(el.style, { left: pc(win.x0 / W), top: pc(win.y0 / H), width: pc(win.w / W), height: pc(h / H),
      borderRadius: `50% 50% 0 0 / ${pc(win.w / 2 / h)} ${pc(win.w / 2 / h)} 0 0` });
    el.innerHTML = pendulum(g) + glass(win);
    el.querySelector('.pend').style.transformOrigin = `50% ${pc((g.cy - win.y0) / h)}`;
  }

  // Each hand to its place. Where people share one, the longest hand points
  // straight at it and the rest, as they get shorter, alternate ZIP degrees
  // to its left (anticlockwise) and right, like a zipper.
  _point({ cx, cy }, n, people, swing) {
    this._hands.classList.toggle('placed', !swing);
    if (swing) void this._hands.offsetWidth;   // from here on they swing
    const count = [];
    const angles = people.map(({ id, at }) => {
      const k = count[at] = (count[at] ?? -1) + 1, to = at * 360 / n + (k ? (k % 2 ? -ZIP : ZIP) : 0), was = this._angles.get(id) ?? to;
      const a = was + ((to - was) % 360 + 540) % 360 - 180;
      this._angles.set(id, a);
      return a;
    });
    for (const el of this._hands.querySelectorAll('[data-i]')) {
      const a = angles[el.dataset.i], o = +el.dataset.off || 0, tip = el.dataset.tip;
      el.style.transform = `translate(${f2(cx + o)}px, ${f2(cy + o)}px) rotate(${f2(a)}deg)${tip ? ` translate(0, ${-tip}px) rotate(${f2(-a)}deg)` : ''}`;
    }
  }

  // Where Håg's clock goes: centered where a Mora clock names its village.
  // Its box is .8em high, the baseline set in it by the typeface's metrics.
  clock(measureClock) {
    const g = this._g;
    if (!g) return null;
    const k = g.px / 100, size = TIME * k, { width } = measureClock(size);
    measure.font = `100px ${FONT}`;
    const { fontBoundingBoxAscent: up, fontBoundingBoxDescent: down } = measure.measureText('0');
    return { x: g.cx * k - width / 2, y: (g.cy + .47 * R) * k - size * (.4 + (up - down) / 200), size, color: INK };
  }
}
