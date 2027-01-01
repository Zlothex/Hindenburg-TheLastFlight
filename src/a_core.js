'use strict';
// ===== Temel yardımcılar =====
const TAU = Math.PI * 2, $ = q => document.querySelector(q);
let c = null, LG = 1, now = 0;
const store = { m: {}, get(k) { try { const v = localStorage.getItem(k); if (v != null) return v; } catch (e) { } return this.m[k] ?? null; }, set(k, v) { this.m[k] = v; try { localStorage.setItem(k, v); } catch (e) { } }, del(k) { delete this.m[k]; try { localStorage.removeItem(k); } catch (e) { } } };
const CFG = Object.assign({ mus: 70, sfx: 80, lang: -1, big: 0 }, (() => { try { return JSON.parse(store.get('hb-set')); } catch (e) { return null; } })());
{ const n = (navigator.language || 'en').slice(0, 2); LG = CFG.lang >= 0 ? CFG.lang : n === 'tr' ? 0 : n === 'de' ? 2 : 1; }
const T = s => { const a = String(s ?? '').split('|'); return (a.length > 2 ? a[LG] : a[0]).trim(); };
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, k) => a + (b - a) * k;
const ease = k => k * k * (3 - 2 * k);
const rnd = s => { const v = Math.sin(s * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
const wait = ms => new Promise(r => setTimeout(r, ms));
// ===== Renk =====
const hx = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const memo = new Map();
const sh = (h, a) => { const k = h + a; let v = memo.get(k); if (v) return v; const p = hx(h), q = a > 0 ? [255, 236, 205] : [20, 12, 22], m = Math.abs(a); v = '#' + p.map((x, i) => Math.round(lerp(x, q[i], m)).toString(16).padStart(2, '0')).join(''); memo.set(k, v); return v; };
const al = (h, a) => h + Math.round(clamp(a, 0, 1) * 255).toString(16).padStart(2, '0');
// ===== Çizim =====
const R = (x, y, w, h, f) => { c.fillStyle = f; c.fillRect(x, y, w, h); };
const RR = (x, y, w, h, r, f) => { c.fillStyle = f; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
const O = (x, y, r, f) => { c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
const E = (x, y, a, b, f, r = 0) => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, a, b, r, 0, TAU); c.fill(); };
const P = (p, f) => { c.fillStyle = f; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); c.fill(); };
const LN = (x1, y1, x2, y2, s, w = 2) => { c.strokeStyle = s; c.lineWidth = w; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); };
const SV = (d, f, s, w = 1.5) => { const p = typeof d === 'string' ? sv(d) : d; if (f) { c.fillStyle = f; c.fill(p); } if (s) { c.strokeStyle = s; c.lineWidth = w; c.stroke(p); } };
const svm = new Map(), sv = d => { let p = svm.get(d); if (!p) { p = new Path2D(d); if (svm.size < 4000) svm.set(d, p); } return p; };
const lin = (x1, y1, x2, y2, ...s) => { const g = c.createLinearGradient(x1, y1, x2, y2); s.forEach((k, i) => Array.isArray(k) ? g.addColorStop(k[0], k[1]) : g.addColorStop(i / (s.length - 1), k)); return g; };
const rad = (x, y, r, ...s) => { const g = c.createRadialGradient(x, y, 0, x, y, r); s.forEach((k, i) => Array.isArray(k) ? g.addColorStop(k[0], k[1]) : g.addColorStop(i / (s.length - 1), k)); return g; };
const TX = (s, x, y, f, size = 14, font = 'Limelight', a = 'center', wg = 400) => { c.fillStyle = f; c.font = `${wg} ${size}px "${font}",Georgia,serif`; c.textAlign = a; c.fillText(s, x, y); };
const mk = (w, h) => { const k = document.createElement('canvas'); k.width = Math.max(1, Math.round(w)); k.height = Math.max(1, Math.round(h)); return k; };
const paint = (w, h, s, fn) => { const k = mk(w * s, h * s), o = c; c = k.getContext('2d'); c.scale(s, s); c.lineJoin = 'round'; fn(); c = o; return k; };
// ışık lekesi
const glows = new Map();
function glowS(col) { let g = glows.get(col); if (!g) { g = paint(128, 128, 1, () => R(0, 0, 128, 128, rad(64, 64, 64, col, [.25, al(col, .55)], [.6, al(col, .15)], [1, al(col, 0)]))); glows.set(col, g); } return g; }
const glow = (x, y, r, col, a = .5) => { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = a; c.drawImage(glowS(col), x - r, y - r, r * 2, r * 2); c.restore(); };
// dokular
const wood = (x, y, w, h, b, sd = 1) => {
  R(x, y, w, h, lin(x, y, x, y + h, sh(b, .12), b, sh(b, -.22)));
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  for (let i = 0; i < w / 5; i++) { const gx = x + rnd(i + sd) * w, a = .04 + rnd(i + sd + 5) * .1; c.strokeStyle = rnd(i + 3) > .4 ? `rgba(30,12,5,${a})` : `rgba(255,220,170,${a * .7})`; c.lineWidth = .6 + rnd(i + 7) * 1.6; c.beginPath(); c.moveTo(gx, y); c.bezierCurveTo(gx + rnd(i + 11) * 14 - 7, y + h * .3, gx + rnd(i + 12) * 14 - 7, y + h * .7, gx + rnd(i + 13) * 6 - 3, y + h); c.stroke(); }
  c.restore();
};
const bevel = (x, y, w, h, a = .3, t = 2) => { LN(x, y + h, x, y, `rgba(255,232,190,${a})`, t); LN(x, y, x + w, y, `rgba(255,232,190,${a})`, t); LN(x + w, y, x + w, y + h, `rgba(20,8,10,${a * 1.5})`, t); LN(x, y + h, x + w, y + h, `rgba(20,8,10,${a * 1.5})`, t); };
const panel = (x, y, w, h, b, sd) => { wood(x, y, w, h, b, sd); bevel(x, y, w, h); R(x + 14, y + 14, w - 28, h - 28, 'rgba(0,0,0,.08)'); bevel(x + 14, y + 14, w - 28, h - 28, -.0 + .22, 1.5); };
const brass = (x, y, w, h, v) => R(x, y, w, h, v ? lin(x, y, x + w, y, '#6b4a1a', '#e8c46e', '#fff0bd', '#b4812f', '#5a3b14') : lin(x, y, x, y + h, '#8a6426', '#f5da90', '#c79640', '#5e3f16'));
const metal = (x, y, w, h, v) => R(x, y, w, h, v ? lin(x, y, x + w, y, '#5c6468', '#c9d1d2', '#eef2f0', '#8e989b', '#4d5559') : lin(x, y, x, y + h, '#8b9598', '#e9edeb', '#a5afb1', '#596165'));
const shadow = (x, y, w, a = .45) => { c.save(); c.translate(x, y); c.scale(1, .16); O(0, 0, w, rad(0, 0, w, `rgba(8,4,10,${a})`, [.6, `rgba(8,4,10,${a * .5})`], [1, 'rgba(8,4,10,0)'])); c.restore(); };
const fan = (x, y, r, col, w = 2, n = 7) => { c.strokeStyle = col; c.lineWidth = w; for (let i = 0; i <= n; i++) { const a = Math.PI + Math.PI * i / n; c.beginPath(); c.moveTo(x + Math.cos(a) * r * .25, y + Math.sin(a) * r * .25); c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); c.stroke(); } for (const k of [.25, 1]) { c.beginPath(); c.arc(x, y, r * k, Math.PI, TAU); c.stroke(); } };

// ===== İnsanlar =====
const SK = ['#f2cdae', '#e9b994', '#dba67c', '#b97f57'];
const LOOK = {
  me: { skin: SK[0], hair: '#6b3f22', hs: 'side', cl: 'steward', top: '#f1eee4', bot: '#20242e', eye: '#4a7a8c', young: 1 },
  hagen: { skin: SK[1], hair: '#8d8a86', hs: 'slick', cl: 'steward', top: '#ece8dc', bot: '#1b1e27', beard: 'pencil', old: 1, eye: '#5a6a5a' },
  cap: { skin: SK[1], hair: '#c9c6bf', hs: 'slick', hat: 'peak', hatc: '#1a2338', cl: 'officer', top: '#1f2a44', bot: '#1a2136', beard: 'full', old: 1, eye: '#4c6f93', wide: 1 },
  bruno: { skin: SK[1], hair: '#2d211b', hs: 'side', cl: 'officer', top: '#26324d', bot: '#1c2438', phones: 1, eye: '#5b4630' },
  sarnow: { skin: SK[1], hair: '#1d1716', hs: 'slick', cl: 'suit', top: '#4a2f3c', bot: '#3a2530', shirt: '#efe6d4', tie: '#b58a3a', beard: 'mous', wide: 1, mono: 1, eye: '#4b3a22' },
  ilse: { skin: SK[0], hair: '#b5532a', hs: 'wave', fem: 1, cl: 'gown', top: '#1f6b62', bot: '#1f6b62', neck: 'pearl', eye: '#3f8a63', lip: '#b3293a' },
  wynn: { skin: SK[1], hair: '#a5824f', hs: 'side', cl: 'suit', top: '#6b6a4e', bot: '#56553f', shirt: '#f0ead9', tie: '#7d2d2a', glass: 1, eye: '#55708a', old: 1 },
  greta: { skin: SK[0], hair: '#e6c77d', hs: 'bob', fem: 1, hat: 'beret', hatc: '#a3322f', cl: 'jacket', top: '#3c4a66', bot: '#2f3b53', shirt: '#f2ecdd', eye: '#4d84b0', lip: '#c0483f' },
  velten: { skin: SK[0], hair: '#3b3634', hs: 'slick', cl: 'suit', top: '#30343c', bot: '#272a31', shirt: '#eceae2', tie: '#1b1d22', glass: 2, thin: 1, eye: '#7c8a92', old: 1 },
  rehm: { skin: SK[2], hair: '#5a3c25', hs: 'rough', cl: 'overall', top: '#56687a', bot: '#56687a', shirt: '#b9a888', beard: 'stub', eye: '#4d6a4a' },
  otto: { skin: SK[1], hair: '#7c4a2a', hs: 'rough', hat: 'chef', hatc: '#f6f3ea', cl: 'chef', top: '#f3f0e6', bot: '#8a8f98', beard: 'mous', wide: 1, eye: '#54381f' },
  lotte: { skin: SK[0], hair: '#dcb063', hs: 'braids', fem: 1, kid: 1, cl: 'gown', top: '#c9574b', bot: '#c9574b', neck: 'collar', eye: '#4d7fa5', lip: '#d58a80' },
  anna: { skin: SK[0], hair: '#4a2f22', hs: 'bun', fem: 1, cl: 'jacket', top: '#6d5577', bot: '#5c4766', shirt: '#efe5d6', eye: '#5a4326', lip: '#a84a48' },
};
const taper = (x1, y1, r1, x2, y2, r2, f) => { const a = Math.atan2(y2 - y1, x2 - x1), s = Math.sin(a), q = Math.cos(a); c.fillStyle = f; c.beginPath(); c.moveTo(x1 - s * r1, y1 + q * r1); c.lineTo(x2 - s * r2, y2 + q * r2); c.arc(x2, y2, r2, a + Math.PI / 2, a - Math.PI / 2, true); c.lineTo(x1 + s * r1, y1 - q * r1); c.arc(x1, y1, r1, a - Math.PI / 2, a + Math.PI / 2, true); c.fill(); };
const MOOD = { n: 0, calm: 0, angry: 1, sad: -1, fear: -1.3, sly: .5, warm: -.25 };
// baş: merkez (0,0), sağa 3/4 bakar; taç -60, çene 54
function head(k, o = {}) {
  const s = k.skin, d = sh(s, -.26), d2 = sh(s, -.42), l = sh(s, .28), H = k.hair, Hd = sh(H, -.4), Hl = sh(H, .3), f = k.fem, m = MOOD[o.mood || 'n'] || 0;
  c.lineCap = 'round';
  // arka saç
  if (k.hs === 'bob') SV('M-20-56C-62-46-58 30-44 40C-30 48-14 40-12 26L-8-30z', lin(-58, 0, -8, 0, Hd, H, Hd));
  if (k.hs === 'wave') { SV('M-18-58C-58-56-60-18-52 0C-62 14-54 36-38 36C-24 44-14 32-14 20z', lin(-58, -30, -8, 20, H, Hd)); c.globalAlpha = .5; SV('M-46-32C-56-14-40-8-50 6C-58 20-44 26-34 30M-34-42C-44-22-30-12-38 4', null, Hl, 2.4); c.globalAlpha = 1; }
  if (k.hs === 'bun') { O(-44, 2, 20, rad(-50, -6, 24, Hl, H, Hd)); SV('M-58 0C-50-14-34-12-28 0M-56 8C-46-2-36 2-30 10', null, al(Hd, .6), 1.6); }
  if (k.hs === 'braids') { for (let i = 0; i < 4; i++) E(-38 - i * 1.5, 14 + i * 15, 10 - i, 9.5, lin(-48, 0, -28, 0, Hd, Hl, H)); P([-46, 70, -34, 70, -30, 80, -50, 80], '#d9e4ee'); }
  // kulak
  E(-29, 3, 8, 12.5, lin(-36, 0, -22, 0, d2, s), -.12); SV('M-32-3C-26-4-25 4-29 9', null, al(d2, .7), 1.6);
  // yüz
  const F = f || k.kid || k.young ? 'M-33-26C-35 0-33 15-25 28C-17 42-1 53 11 53C22 53 32 41 37 25C40 12 41-4 39-17C36-50-30-56-33-26z' : k.thin ? 'M-31-28C-33 0-30 18-24 32C-17 46-2 57 11 57C22 57 30 47 34 30C38 12 39-4 38-18C35-52-28-58-31-28z' : 'M-34-26C-36 2-34 18-29 32C-21 47-4 56 12 56C27 56 36 44 39 28C41 12 42-4 40-17C37-50-31-56-34-26z';
  SV(F, lin(-36, 0, 42, -8, d2, [.24, d], [.55, s], [.85, l], [1, sh(s, .12)]));
  c.save(); c.clip(sv(F));
  O(30, 20, 17, rad(30, 20, 17, 'rgba(214,92,70,.24)', 'rgba(214,92,70,0)')); O(-12, 21, 17, rad(-12, 21, 17, 'rgba(190,70,60,.2)', 'rgba(190,70,60,0)'));
  R(-40, 34, 90, 30, lin(0, 34, 0, 60, al(d2, 0), al(d2, .5)));
  R(-40, -60, 90, 42, lin(0, -42, 0, -18, al(d2, .55), al(d2, 0)));
  E(-4, -6, 15, 10, al(d2, .22)); E(26, -6, 12, 9, al(d2, .2));
  if (k.old) { c.globalAlpha = .55; SV('M24 20C30 26 31 32 29 37M0 20C-6 26-6 32-3 38M-16 6C-10 9-3 9 3 6M20 6C25 9 31 8 34 5M-8-30C4-33 20-33 30-30M-4-37C8-39 18-39 26-37', null, d2, 1.3); c.globalAlpha = 1; }
  if (k.beard === 'stub') { c.globalAlpha = .35; SV('M-31 12C-24 20-14 24-6 24C4 18 22 18 30 24C36 22 38 14 39 10L44 60L-40 60z', sh(H, -.2)); c.globalAlpha = 1; }
  c.restore();
  // gözler
  const look = o.look || 0, bl = o.blink, ey = -4;
  for (const [x, w] of [[-4, 10.5], [26, 8.8]]) {
    const h = (k.kid ? 8 : f ? 7 : 5.6) * (m < -1 ? 1.25 : m > .8 ? .8 : 1);
    if (bl) { SV(`M${x - w} ${ey + 1}Q${x} ${ey + 5} ${x + w} ${ey + 1}`, null, '#2a1712', f ? 2.8 : 2.2); continue; }
    const p = `M${x - w} ${ey + 1.5}Q${x - 1} ${ey - h * 1.5} ${x + w} ${ey}Q${x} ${ey + h * 1.15} ${x - w} ${ey + 1.5}z`;
    SV(p, '#f7f1e6'); c.save(); c.clip(sv(p)); const ix = x + 2 + look * 3; O(ix, ey, 5.3, k.eye); O(ix, ey, 5.3, rad(ix, ey + 2, 6, al(sh(k.eye, .5), .8), al(k.eye, 0))); O(ix, ey, 2.5, '#120c0c'); R(x - w, ey - h * 1.5, w * 2, 4, 'rgba(40,15,15,.28)'); c.restore(); O(ix + 1.8, ey - 2, 1.4, '#fff');
    SV(`M${x - w} ${ey + 1.5}Q${x - 1} ${ey - h * 1.5} ${x + w} ${ey}`, null, '#2a1712', f ? 2.9 : 2.1);
    if (f) SV(`M${x - w} ${ey + 1}l-3.500-2.500M${x + w} ${ey}l3-3`, null, '#2a1712', 1.6);
    SV(`M${x - w * .7} ${ey + h * .75}Q${x} ${ey + h * 1.2} ${x + w * .7} ${ey + h * .6}`, null, al(d2, .6), 1.1);
  }
  const bc = k.old && k.hs !== 'slick' ? H : Hd, by = k.kid ? -19 : -17; c.strokeStyle = bc; c.lineWidth = f ? 2.4 : 4.2;
  c.beginPath(); c.moveTo(-17, by + 3 - m * 1.6); c.quadraticCurveTo(-6, by - 5 - Math.abs(m), 7, by + m * 4); c.stroke(); c.beginPath(); c.moveTo(18, by + m * 4); c.quadraticCurveTo(26, by - 5, 35, by + 3 - m * 1.6); c.stroke();
  // burun
  if (f || k.kid) { SV('M15 7C18 11 19 15 16 17C14 18 12 18 10 17', null, al(d2, .7), 1.7); E(14, 8, 1.6, 4, al(l, .6), -.3); } else { SV('M13-6C16 2 22 9 22 14C22 19 15 20 10 18', null, al(d2, .75), 2.2); SV('M11-4C14 4 17 10 15 17C11 19 7 17 6 15C9 10 10 2 11-4z', al(d2, .2)); E(17, 9, 2, 4.5, al(l, .6), -.3); }
  // ağız
  const mo = o.mouth || 0, my = k.thin ? 35 : 33, lip = k.lip || sh(s, -.36), sm = m < -.9 ? 2.5 : m > .6 ? 1.5 : m < 0 || f ? -3 : -1;
  if (mo > .15) { E(13, my, 8 - mo, 1.5 + mo * 5, '#4a1519'); E(13, my - mo * 3.2, 5.5, 1.5, '#f4ece0'); if (f) { SV(`M4 ${my}Q13 ${my - 7 - mo * 4} 22 ${my - 1}`, null, lip, 2.6); SV(`M5 ${my + 1}Q13 ${my + 6 + mo * 5} 21 ${my + 1}`, null, lip, 3); } }
  else if (f) { SV(`M2 ${my + sm * .6}C7 ${my - 4} 11 ${my - 4} 13 ${my - 2}C16 ${my - 4} 20 ${my - 3} 24 ${my + sm * .6}C18 ${my + 7} 8 ${my + 7} 2 ${my + sm * .6}z`, lip); SV(`M2 ${my + sm * .6}Q13 ${my + 2.5} 24 ${my + sm * .6}`, null, sh(lip, -.5), 1.3); }
  else { SV(`M1 ${my + sm}Q13 ${my + 2.5} 25 ${my + sm}`, null, sh(s, -.62), 2.2); SV(`M7 ${my + 7}Q14 ${my + 9} 20 ${my + 6}`, null, al(d2, .55), 1.8); }
  // sakal
  if (k.beard === 'mous') SV('M14 23C6 20-4 25-9 33C0 33 8 31 14 27C20 31 28 32 34 30C31 24 22 20 14 23z', lin(0, 20, 0, 34, Hl, H, Hd));
  if (k.beard === 'pencil') SV('M14 25C7 24 1 26-3 29M14 25C20 24 26 25 30 28', null, H, 2.6);
  if (k.beard === 'full') { SV(`M-33 2C-30 14-20 20-10 22C0 17 24 17 31 22C37 20 40 10 40 2C46 30 38 66 14 68C-14 68-34 36-33 2z`, lin(-30, 10, 30, 60, Hd, H, Hl)); SV('M14 23C5 20-5 24-9 31C0 32 8 30 14 28C20 31 27 31 33 29C30 23 22 20 14 23z', Hl); if (mo > .15) E(13, my + 1, 7, 1 + mo * 4, '#4a1519'); else SV('M4 33Q13 36 22 33', null, Hd, 2); c.globalAlpha = .4; SV('M-18 34C-12 46-4 56 2 62M0 44C4 52 8 58 12 64M20 44C22 52 20 58 18 63M32 32C32 44 28 52 26 58', null, '#fff', 1.4); c.globalAlpha = 1; }
  // saç önü
  const hg = lin(-36, -60, 36, -30, Hd, [.45, H], [.68, Hl], [1, H]);
  if (k.hs === 'side') SV('M-36 2C-46-34-30-66 6-64C34-64 46-44 41-18C38-28 34-34 26-36C10-32-10-34-22-40C-26-30-26-16-28-8C-30-4-33 0-36 2z', hg);
  if (k.hs === 'slick') { SV('M-36 4C-46-32-30-62 6-61C32-61 43-44 40-22C36-32 30-38 22-40C2-42-16-38-24-28C-28-18-27-8-29-4z', hg); c.globalAlpha = .35; SV('M-34-20C-28-46-8-56 18-54M-34-10C-30-40-12-50 8-49', null, '#fff', 1.6); c.globalAlpha = 1; }
  if (k.hs === 'rough') SV('M-37 6C-50-30-36-62-10-62C-6-70 4-62 10-66C18-70 24-60 32-58C46-46 44-28 41-16C36-22 36-30 28-28C22-34 14-26 6-32C-2-26-12-34-20-26C-26-20-26-8-29-4z', hg);
  if (k.hs === 'wave') { SV('M-36 12C-50-24-34-66 4-65C38-65 48-38 42-10C38-22 36-30 24-36C14-24-2-30-14-26C-26-20-26-4-30 6z', hg); c.globalAlpha = .55; SV('M-34-22C-24-46-10-36 2-48C14-58 26-50 34-40M-30-8C-26-28-14-26-4-34', null, Hl, 2.6); c.globalAlpha = 1; }
  if (k.hs === 'bob') SV('M-40 18C-54-20-38-64 4-64C38-64 48-38 42-8C38-20 34-26 30-34C14-22-8-26-20-32C-28-18-26 2-32 22z', hg);
  if (k.hs === 'bun' || k.hs === 'braids') { SV('M-36 6C-46-30-32-62 4-62C34-62 46-40 41-14C36-28 24-40 8-42C-8-38-22-24-28-4z', hg); c.globalAlpha = .4; SV('M8-56C-10-50-26-34-32-10M10-50C0-46-16-34-24-16', null, Hl, 1.8); c.globalAlpha = 1; }
  if (k.hs === 'braids') { P([-12, -58, -28, -70, -26, -52], '#d9e4ee'); P([-12, -58, -2, -74, 2, -56], '#eef4fa'); O(-12, -58, 4, '#b9cad8'); }
  // şapka
  if (k.hat === 'peak') { const q = k.hatc; SV('M-44-38C-52-62-34-84 4-84C40-84 56-64 46-44C20-36-20-32-44-38z', lin(-40, -80, 40, -40, sh(q, -.3), sh(q, .1), sh(q, .28))); SV('M-42-40C-16-32 22-34 45-44L44-30C22-20-16-20-40-27z', lin(-40, 0, 44, 0, '#0b0e16', '#2a3146', '#10141f')); SV('M4-27C22-32 46-34 56-22C48-20 30-16 6-18z', lin(0, -32, 10, -14, '#4b4f5c', '#0a0b10')); SV('M-40-31C-16-24 22-26 44-35', null, '#d9ae55', 2.2); E(12, -48, 7, 6, '#d9ae55'); E(12, -48, 3.5, 3, '#8b6323'); }
  if (k.hat === 'chef') { SV('M-38-36C-60-56-46-92-20-86C-8-104 24-104 32-86C56-88 62-60 42-38z', lin(-50, -90, 50, -40, '#cfc9bb', '#fffdf6', '#e6e0d2')); SV('M-38-44C-12-34 20-34 42-46L41-28C18-18-14-18-37-26z', lin(-38, 0, 42, 0, '#bdb7a8', '#fbf8ef', '#d9d3c4')); c.globalAlpha = .3; SV('M-24-50C-26-64-22-74-16-80M4-46C4-62 6-74 8-84M26-50C30-62 32-70 32-78', null, '#8b8575', 2); c.globalAlpha = 1; }
  if (k.hat === 'beret') { SV('M-46-30C-66-52-30-86 14-80C50-76 58-46 38-38C14-46-20-42-46-30z', lin(-50, -80, 50, -30, sh(k.hatc, -.3), k.hatc, sh(k.hatc, .25))); SV('M6-80l2-9', null, sh(k.hatc, -.3), 4); }
  if (k.phones) { SV('M-30 2C-44-76 40-82 42-14', null, '#22252d', 6); RR(-40, -10, 18, 30, 8, '#14161c'); RR(-38, -6, 6, 22, 3, '#4a505e'); }
  if (k.glass) { const g = k.glass === 2 ? '#c9ccd0' : '#3a2616'; c.strokeStyle = g; c.lineWidth = 2.4; for (const [x, r] of [[-4, 13.5], [26, 11.5]]) { c.beginPath(); k.glass === 2 ? c.roundRect(x - r, -14, r * 2, 20, 8) : c.ellipse(x, -3, r, 12.5, 0, 0, TAU); c.fillStyle = 'rgba(210,235,245,.14)'; c.fill(); c.stroke(); } LN(9.5, -5, 14.5, -5, g, 2.4); LN(-17, -5, -30, -3, g, 2.2); SV('M-10-9l6-3M21-9l5-3', null, 'rgba(255,255,255,.75)', 2); }
  if (k.mono) { c.strokeStyle = '#e0b95e'; c.lineWidth = 2; c.beginPath(); c.arc(26, -3, 11, 0, TAU); c.stroke(); SV('M30 8C34 26 30 44 24 60', null, al('#e0b95e', .7), 1.1); SV('M21-8l5-3', null, 'rgba(255,255,255,.8)', 2); }
}
// gövde: ayak (x,y); yükseklik ~236
function person(x, y, k, o = {}) {
  const s = (o.s || 1) * (k.kid ? .66 : 1), d = o.dir || 1, t = o.t ?? now, ph = o.ph, pose = o.pose || '', id = (x * .013) % 6;
  const wk = ph == null ? 0 : Math.sin(ph), run = pose === 'run' ? 1.55 : 1, bob = ph == null ? Math.sin(t * 1.8 + id) * .9 : Math.abs(Math.cos(ph)) * 4.5 * run;
  if (!o.nosh) shadow(x, y + 2, 46 * s, .5);
  c.save(); c.translate(x, y); c.scale(d * s, s); c.lineCap = 'round';
  if (pose === 'jump') c.rotate(.08); if (pose === 'run') c.rotate(.13);
  const cr = pose === 'crouch', lean = a => { if (cr) { c.translate(0, -106); c.rotate(a); c.translate(0, 106); } }, fem = k.fem, top = k.top, bot = k.bot, wd = k.wide ? 1.2 : fem ? .84 : k.thin ? .92 : 1;
  // bacaklar
  const leg = (sg, sw, far) => {
    let a1 = sw * .52 * run, a2 = a1 + (sw < 0 || ph == null ? 0 : 0) - Math.max(0, Math.cos((ph || 0) + (sg > 0 ? 0 : Math.PI))) * .75 * (ph == null ? 0 : run);
    if (pose === 'jump') { a1 = sg > 0 ? .95 : -.5; a2 = sg > 0 ? -.25 : -1.3; } if (pose === 'slide') { a1 = sg > 0 ? .5 : .1; a2 = sg > 0 ? .1 : -.5; } if (pose === 'kneel') { a1 = sg > 0 ? 1.35 : .1; a2 = sg > 0 ? 0 : -1.45; }
    const hx_ = sg * 7.5 * wd, hy = -108 - bob + (pose === 'kneel' ? 42 : cr ? 36 : 0); if (cr) { const p = (ph || 0) + (sg > 0 ? 0 : Math.PI), fx = hx_ + Math.sin(p) * 40, fy = -7 - Math.max(0, Math.cos(p)) * 17, dx = fx - hx_, dy = fy - hy, q = Math.min(100, Math.hypot(dx, dy)), b0 = Math.atan2(dx, dy), b1 = Math.acos(clamp((52 * 52 + q * q - 2500) / (104 * q), -1, 1)); a1 = b0 + b1; const kx = hx_ + Math.sin(a1) * 52, ky = hy + Math.cos(a1) * 52; a2 = Math.atan2(fx - kx, fy - ky); } const kx = hx_ + Math.sin(a1) * 52, ky = hy + Math.cos(a1) * 52, ax = kx + Math.sin(a2) * 50, ay = Math.min(-5, ky + Math.cos(a2) * 50), col = far ? sh(bot, -.35) : bot;
    if (fem) { const q = far ? sh(k.skin, -.35) : sh(k.skin, -.12); taper(hx_, hy, 13, kx, ky + 4, 11, sh(bot, far ? -.5 : -.3)); taper(kx, ky, 7, ax, ay, 4.2, q); c.save(); c.translate(ax, ay); c.rotate(-Math.max(-.4, a2) * .6); SV('M-6-2C-6 4-7 6-6 8L-3 8L-2 5L8 8L17 8C17 4 9 0 5-4z', k.kid ? '#3a2620' : '#1c1518'); c.restore(); }
    else { const g = lin(kx - 12, 0, kx + 12, 0, sh(col, -.3), sh(col, .1), sh(col, -.15)); taper(hx_, hy, 13 * wd, kx, ky, 9.5, g); taper(kx, ky, 9.5, ax, ay, 7.5, g); c.save(); c.translate(ax, ay); c.rotate(-Math.max(-.5, a2) * .7); SV('M-8-4C-9 4-9 6-8 8L19 8C20 3 12-1 6-5z', lin(0, -4, 0, 8, '#4a4048', '#120e14')); c.restore(); }
  };
  leg(-1, -wk, 1);
  const armc = k.cl === 'overall' ? k.shirt : top;
  let A = [-wk * .75, -wk * .75 + .35], B = [wk * .75, wk * .75 + .4];
  const g1 = Math.sin(t * 2.3 + id);
  if (ph == null) { A = [-.12, .1]; B = [.1, .3 + g1 * .03]; }
  if (pose === 'run') { A = [-wk * 1.3, -wk * 1.3 + 1.3]; B = [wk * 1.3, wk * 1.3 + 1.3]; }
  if (pose === 'talk') B = [.35 + g1 * .15, 1.6 + Math.sin(t * 3.1) * .35];
  if (pose === 'tray') B = [.5, 2.35]; if (pose === 'write') { A = [.45, 1.5]; B = [.55, 1.75 + Math.sin(t * 9) * .05]; }
  if (pose === 'work') { A = [.5, 1.4]; B = [.8 + Math.sin(t * 4) * .25, 1.7 + Math.sin(t * 4) * .3]; }
  if (pose === 'wheel') { A = [1, 1.35 + Math.sin(t) * .15]; B = [1.25, 1.6 - Math.sin(t) * .15]; }
  if (pose === 'jump') { A = [-1.4, -.9]; B = [1.6, 2.2]; } if (cr) { A = [-wk * .7 - .5, -wk * .7 + .5]; B = [1.5, 2.75]; }
  if (pose === 'fear') { A = [.6, 2.4 + g1 * .06]; B = [.7, 2.6 - g1 * .06]; } if (pose === 'wave') B = [2.5, 2.9 + Math.sin(t * 7) * .45]; if (pose === 'kneel' || pose === 'help') { A = [.9, 1.3]; B = [1.1, 1.5]; } if (pose === 'fold') { A = [.35, 1.9]; B = [.25, 1.75]; } if (pose === 'binoc') { A = [1.1, 2.6]; B = [1.2, 2.6]; }
  const by = -bob + (pose === 'kneel' ? 42 : cr ? 36 : 0); c.translate(0, by); c.save(); lean(.92);
  const arm = (sx, a, far) => { const q = far ? sh(armc, -.34) : armc, ex = sx + Math.sin(a[0]) * 40, ey = -167 + Math.cos(a[0]) * 40, hx2 = ex + Math.sin(a[1]) * 37, hy2 = ey + Math.cos(a[1]) * 37, g = lin(ex - 10, ey - 10, ex + 10, ey + 10, sh(q, .12), q, sh(q, -.28)); taper(sx, -167, fem ? 9 : 11.5, ex, ey, fem ? 6.5 : 8.5, g); taper(ex, ey, fem ? 6.5 : 8.5, hx2, hy2, fem ? 4.5 : 6.5, k.cl === 'overall' && !far ? sh(k.skin, -.08) : k.cl === 'gown' && !k.kid ? (far ? sh(k.skin, -.3) : k.skin) : g); if (k.cl !== 'gown' && k.cl !== 'overall') O(hx2, hy2, 6.3, far ? sh('#ece6d8', -.3) : '#ece6d8'); const qx = hx2 + Math.sin(a[1]) * 7, qy = hy2 + Math.cos(a[1]) * 7; E(qx, qy, 5.5, 7.5, far ? sh(k.skin, -.3) : k.skin, -a[1]); return [qx, qy]; };
  arm(-17 * wd, A, 1); c.restore();
  c.translate(0, -by); leg(1, wk, 0); c.translate(0, by); c.save(); lean(.92);
  // gövde
  const side = (q) => lin(-28 * wd, 0, 28 * wd, 0, sh(q, -.38), [.35, q], [.72, sh(q, .16)], [1, sh(q, -.08)]);
  taper(1, -178, 8.5, 2, -192, 8, sh(k.skin, -.22));
  c.save(); c.scale(wd, 1);
  if (k.cl === 'gown' || k.cl === 'jacket') {
    const sw = wk * 6 + Math.sin(t * 1.5 + id) * 1, L = k.kid ? -62 : k.cl === 'gown' ? -26 : -48;
    SV(new Path2D(`M-18-124C-24-96-28-70 ${-31 + sw} ${L}Q${sw} ${L + 8} ${30 + sw} ${L}C26-70 22-96 18-124z`), side(bot));
    c.globalAlpha = .3; SV(new Path2D(`M-8-110C-12-80-13-60 ${-13 + sw} ${L + 2}M4-110C6-80 8-60 ${9 + sw} ${L + 3}M12-106C16-80 19-60 ${21 + sw} ${L + 1}`), null, sh(bot, -.6), 2); c.globalAlpha = 1;
    SV('M-22-176C-26-158-20-142-18-122C-8-117 10-117 18-122C20-142 26-158 23-176C10-184-10-184-22-176z', side(top));
    if (k.cl === 'jacket') { SV('M-4-182L6-150L16-181z', k.shirt); SV('M-8-182L6-146L-4-140L-16-172zM18-181L6-146L14-142L24-172z', sh(top, .14)); SV('M6-146L5-120', null, sh(top, -.5), 1.5); O(8, -134, 2, '#d9ae55'); SV('M-19-126C-8-120 10-120 19-126L18-120C8-114-8-114-18-120z', sh(top, -.45)); }
    else { SV('M-19-128C-8-121 10-121 19-128L18-120C8-114-8-114-18-120z', k.kid ? '#f2ead9' : '#d9ae55'); if (k.neck === 'pearl') { SV('M-10-182C-4-164 14-164 18-182z', k.skin); for (let i = 0; i < 8; i++) { const q = i / 7; O(-9 + q * 26, -180 + Math.sin(q * 3.14) * 13, 2.1, '#fdf8ea'); } } if (k.neck === 'collar') SV('M-16-180Q-14-164 2-166Q18-164 20-180Q2-172-16-180z', '#f6f0e2'); }
  } else if (k.cl === 'overall') {
    SV('M-25-175C-30-150-25-130-24-112C-10-104 12-104 24-112C25-130 29-150 24-175C10-184-12-184-25-175z', side(k.shirt)); SV('M-17-158L19-158L23-112L22-98C8-92-10-92-24-98L-22-112z', side(top)); SV('M-14-156L-16-178M15-156L16-178', null, sh(top, -.2), 7); O(-13, -153, 3, '#d9ae55'); O(15, -153, 3, '#d9ae55'); RR(-8, -146, 20, 16, 2, sh(top, -.2)); LN(6, -150, 6, -136, '#2f62b8', 3); R(-24, -116, 48, 7, '#4a3323'); RR(10, -118, 7, 24, 2, '#3a2a1e');
  } else {
    const lg = k.cl === 'officer' || k.cl === 'suit' ? -88 : -104;
    SV(`M-25-176C-31-152-24-132-24-116L-26 ${lg}C-10 ${lg + 7} 12 ${lg + 7} 26 ${lg}L24-116C25-132 30-152 24-176C10-185-12-185-25-176z`, side(top));
    if (k.cl === 'suit') { SV('M-6-183L7-140L19-182z', k.shirt); SV('M4-178L9-178L11-150L7-142L3-150z', k.tie); SV('M-10-183L7-136L-6-130L-20-168L-14-172zM22-182L7-136L17-131L27-166L22-170z', lin(-20, 0, 26, 0, sh(top, -.05), sh(top, .22))); SV(`M7-136L8 ${lg + 4}`, null, sh(top, -.5), 1.6); O(10, -124, 2.2, '#d5b071'); O(10, -108, 2.2, '#d5b071'); P([-18, -156, -10, -158, -11, -151, -18, -149], '#f1ead9'); }
    if (k.cl === 'officer') { SV('M-4-183L7-158L18-182z', '#f2eee2'); SV('M5-180L9-180L10-160L7-157L4-160z', '#11151f'); SV('M-8-183L7-154L-4-150L-17-172zM20-182L7-154L16-151L26-170z', sh(top, .15)); for (let i = 0; i < 4; i++) { O(-3, -146 + i * 15, 2.3, '#e0b95e'); O(15, -146 + i * 15, 2.3, '#e0b95e'); } }
    if (k.cl === 'steward') { SV('M-3-183L7-158L17-182z', '#fbf9f2'); SV('M0-176L7-171L14-176L14-167L7-171L0-167z', '#14161d'); SV('M-7-183L6-152L-5-148L-17-173zM19-182L6-152L15-149L25-171z', lin(-17, 0, 25, 0, '#cdc8ba', '#fffdf5')); SV('M6-152L7-102', null, 'rgba(90,80,70,.55)', 1.6); for (let i = 0; i < 4; i++) { O(-2, -142 + i * 12, 2.2, '#dcb256'); O(14, -142 + i * 12, 2.2, '#dcb256'); } }
    if (k.cl === 'chef') { SV('M-12-184Q4-174 20-183L21-176Q4-166-14-176z', '#c14a38'); for (let i = 0; i < 4; i++) { O(-5, -160 + i * 14, 2.2, '#8d8778'); O(13, -160 + i * 14, 2.2, '#8d8778'); } SV('M-24-120C-8-114 10-114 24-120L28-58C10-50-10-50-29-58z', lin(-28, 0, 28, 0, '#bfb9aa', '#fffdf6', '#dcd6c8')); }
  }
  c.restore();
  const hd = arm(17 * wd, B, 0);
  if (pose === 'tray') { E(hd[0] + 3, hd[1] - 9, 27, 4.5, lin(0, hd[1] - 13, 0, hd[1] - 4, '#f4f6f5', '#8b9598')); RR(hd[0] - 12, hd[1] - 25, 8, 15, 2, 'rgba(240,230,200,.9)'); RR(hd[0] + 4, hd[1] - 31, 9, 21, 3, '#2f5a3f'); R(hd[0] + 6, hd[1] - 38, 5, 9, '#2f5a3f'); }
  if (pose === 'write') { P([hd[0] - 12, hd[1] - 2, hd[0] + 8, hd[1] - 8, hd[0] + 12, hd[1] + 14, hd[0] - 8, hd[1] + 20], '#f3ead2'); }
  c.save(); c.translate(3 + (k.wide ? 1 : 0), -216 + Math.sin(t * 1.8 + id) * .4); const hs = k.kid ? .53 : .425; c.rotate((pose === 'run' ? -.08 : cr ? -.72 : 0) + Math.sin(t * .8 + id) * .02); c.scale(hs, hs); head(k, { blink: (t * .9 + id) % 4 < .09, mouth: o.mouth, mood: o.mood, look: o.look }); c.restore();
  c.restore(); c.restore();
}
// konuşma portresi, w x h tuvale
function bust(k, w, h, o = {}) {
  const t = now, m = Math.min(w / 220, h / 260); c.save(); c.translate(w / 2 - 4 * m, h + 4 * m); c.scale(m, m); const br = Math.sin(t * 1.6) * 1.3; c.translate(0, br);
  const q = k.cl === 'overall' ? k.shirt : k.top, wd = (k.wide ? 1.16 : k.fem ? .84 : k.thin ? .94 : 1) * (k.kid ? .8 : 1), dn = k.kid ? 26 : 0; c.lineCap = 'round';
  c.translate(0, dn);
  SV('M-20-96C-18-76-26-66-30-58L36-58C26-68 24-80 24-96z', lin(-24, 0, 30, 0, sh(k.skin, -.48), sh(k.skin, -.2), sh(k.skin, -.05)));
  c.save(); c.scale(wd, 1);
  const g = lin(-110, 0, 110, -20, sh(q, -.5), [.35, sh(q, -.08)], [.72, sh(q, .18)], [1, sh(q, -.15)]), body = 'M-26-72C-66-62-98-50-106-10L-110 20L112 20L108-10C100-50 74-62 34-72L4-40z';
  if (k.cl === 'gown') { SV('M-60-62C-40-72-30-74-26-78L34-78C40-74 50-70 66-62L50 20L-48 20z', lin(-60, 0, 66, 0, sh(k.skin, -.35), k.skin, sh(k.skin, .15))); SV('M-62-63C-92-54-104-40-108 20L112 20C108-40 96-54 68-63C60-30 40-16 4-14C-34-16-54-30-62-63z', g); if (k.neck === 'pearl') for (let i = 0; i < 15; i++) { const a = i / 14; O(-34 + a * 76, -66 + Math.sin(a * 3.14) * 34, 4, rad(-36 + a * 76, -68 + Math.sin(a * 3.14) * 34, 5, '#fff', '#d9ccb4')); } else SV('M-62-66C-50-40-20-32 2-34C30-32 58-40 68-66C40-52 28-50 4-52C-24-50-40-54-62-66z', '#f6f0e2'); }
  else {
    if (k.cl === 'overall') { SV(body, g); SV('M-28-74L4-36L36-74L46-62L6-16L-38-62z', sh(k.shirt, .16)); SV('M-62 20L-56-56L-38-64L-34 20zM44 20L50-64L68-56L72 20z', lin(-60, 0, 70, 0, sh(k.top, -.3), sh(k.top, .1))); R(-50, -6, 110, 30, k.top); O(-46, -2, 6, '#dcb256'); O(58, -2, 6, '#dcb256'); }
    else {
      SV(body, g); SV('M-28-76L4 20L38-76z', k.cl === 'chef' ? '#f3f0e6' : k.shirt || '#f6f2e6');
      if (k.cl === 'suit') SV('M-4-56L14-56L18 20L-8 20z', lin(-6, 0, 18, 0, sh(k.tie, -.3), sh(k.tie, .2))); if (k.cl === 'officer') SV('M-4-56L14-56L17 20L-7 20z', '#10141f');
      if (k.cl === 'chef') { SV('M-34-80C-10-60 20-60 42-80L48-62C20-38-12-38-42-62z', lin(-40, 0, 46, 0, '#8d2c20', '#d3614b')); for (const x of [-34, 42]) for (let i = 0; i < 2; i++) O(x, -24 + i * 28, 4.5, '#a8a294'); }
      else SV('M-30-78L-38-60L-16-34L4-54L26-34L46-60L38-78L5-54z', '#fffdf5', 'rgba(80,60,50,.25)', 1);
      if (k.cl === 'steward') { SV('M-16-50L4-38L26-50L26-26L4-38L-16-26z', '#14161d'); O(5, -38, 4, '#2b2f3b'); }
      if (k.cl !== 'chef') { SV('M-36-72L-54-60L-62-34L-46-26L-6 20L0 20zM44-72L62-60L70-34L54-26L16 20L8 20z', lin(-60, 0, 70, 0, sh(k.top, -.12), sh(k.top, .24)), sh(k.top, -.4), 1.2); }
      if (k.cl === 'officer' || k.cl === 'steward') for (const x of [-52, 62]) for (let i = 0; i < 2; i++) O(x, -12 + i * 24, 4.5, rad(x - 1, -14 + i * 24, 5, '#ffe9ae', '#a87a2c'));
      if (k.cl === 'suit') P([-78, -18, -54, -24, -56, -8, -78, -2], '#f3ecdc');
    }
  }
  c.restore();
  c.translate(2, -146); c.rotate(Math.sin(t * .7) * .018 + (o.mouth || 0) * .012); const hs = k.kid ? 1.15 : 1.12; c.scale(hs, hs); head(k, { ...o, blink: t % 3.7 < .12 }); c.restore();
}
