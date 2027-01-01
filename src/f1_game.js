// ===== Oyun motoru =====
const cv = $('#cv'), cx0 = cv.getContext('2d', { alpha: false });
let G = null, mode = 'title', busy = 0, cut = null, shake = 0, P_ = null, RUN = null, near = null, goTo = null, dpr = 1, endK = '', FAST = 0;
const fresh = () => ({ v: 1, ch: 1, min: 20 * 60 + 20, room: 'D', x: 560, trust: 50, clues: [], ded: [], met: {}, ask: {}, conf: [], done: {}, seen: {}, saved: [], acc: '', out: '', duty: -1, f: {}, q: {} });
const save = () => { if (G && !G.over) store.set('hb-save', JSON.stringify(G)); };
const load = () => { try { const g = JSON.parse(store.get('hb-save')); if (!g || g.v !== 1) return null; if (!g.q) for (const e of EV) if (g.min >= e.t) g.done[e.id] = 1; return { ...fresh(), ...g }; } catch (e) { return null; } };
const day = () => Math.floor(G.min / 1440), hm = () => G.min % 1440, slot = () => { const h = hm() / 60; return h < 6 ? 4 : h < 11 ? 0 : h < 14 ? 1 : h < 18 ? 2 : h < 21 ? 3 : 4; };
const clockS = (m = G.min) => `${String(Math.floor(m % 1440 / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
const limit = () => G.ch === 1 ? 1440 : G.ch === 2 ? (G.f.d2 ? 2880 : 1440) + 1380 : G.ch === 3 ? 4320 + 1110 : 1e9;
const where = (k, s = slot()) => { const r = SCH[k][s]; return r === 'o' ? 'c_' + k : r === '-' ? '' : r; };
let CAST = null;
const inRoom = r => CAST ? (CAST.r === r ? Object.keys(CAST.x) : []) : Object.keys(SCH).filter(k => where(k) === r);
const spotX = k => CAST ? CAST.x[k] : SPOT[k][G.room] ?? 900;
const has = k => G.clues.includes(k), dd = k => G.ded.includes(k);
const secrets = () => SUS.filter(k => G.conf.includes(k)).length;
const proof = () => dd('d_hide') && (dd('d_lie') || dd('d_log'));
const metN = () => SUS.concat('lotte', 'anna').filter(k => G.met[k]).length;
const canConf = k => !G.conf.includes(k) && (k === 'velten' ? dd('d_hide') : DED.some(d => d.who === k && dd(d.id)));
const skyMode = () => { const h = hm() / 60; if (G.ch === 3) return h < 14.5 ? 'grey' : 'storm'; return h < 6 || h >= 21 ? 'night' : h < 8.5 ? 'gold' : h < 17 ? 'day' : h < 19.3 ? 'gold' : 'dusk'; };
// ---- boyut ----
let PT = 0;
function resize() { dpr = Math.min(2, devicePixelRatio || 1); const W = innerWidth, H = innerHeight; if (W * H * dpr * dpr > 3.6e6) dpr = Math.max(1, Math.sqrt(3.6e6 / W / H)); cv.width = W * dpr; cv.height = H * dpr; PT = 0; document.body.classList.toggle('pt', !!PT); document.documentElement.style.setProperty('--bs', CFG.big ? 1.18 : 1); S.W = cv.width; S.H = cv.height; view(); }
function view(minW = 0) { const q = PT ? S.H * .6 : S.H; let k = q / 720, vw = S.W / k; if (minW && vw < minW) { k = S.W / minW; vw = minW; } S.k = k; S.vw = vw; S.sh = q; S.top = Math.max(0, (q - 720 * k) * .7); }
addEventListener('resize', resize); addEventListener('orientationchange', () => setTimeout(resize, 250));
// ---- arayüz ----
const show = (q, v = 1) => $(q).classList.toggle('hide', !v);
const esc = s => String(s).replace(/[&<>]/g, x => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[x]));
const vis = e => e.offsetParent !== null && !e.disabled;
function scope() { for (const q of ['#modal', '#dlg', '#cap', '#title']) { const e = $(q); if (!e.classList.contains('hide')) return e; } return null; }
function foc(e) { const s = scope(); if (!s) return; (e || s.querySelector('[data-f]') || [...s.querySelectorAll('button,input')].filter(vis)[0])?.focus(); }
function nav(dx, dy) { const s = scope(); if (!s) return; const a = document.activeElement, L = [...s.querySelectorAll('button,input')].filter(vis); if (!L.includes(a)) return foc(); if (a.type === 'range' && dx) { a.value = +a.value + dx * 10; a.dispatchEvent(new Event('input')); return; } const r = a.getBoundingClientRect(), mx = r.left + r.width / 2, my = r.top + r.height / 2; let b = null, bd = 1e9; for (const e of L) { if (e === a) continue; const q = e.getBoundingClientRect(), ex = q.left + q.width / 2 - mx, ey = q.top + q.height / 2 - my, f = ex * dx + ey * dy, sd = Math.abs(ex * dy) + Math.abs(ey * dx); if (f < 4) continue; const d = f + sd * 2.2; if (d < bd) { bd = d; b = e; } } if (b) { b.focus(); b.scrollIntoView({ block: 'nearest' }); sfx('ui'); } }
let tT = 0; function toast(s, cls = '') { const e = $('#toast'); e.textContent = s; e.className = 'on ' + cls; clearTimeout(tT); tT = setTimeout(() => e.className = '', 2600); }
const fade = async (on, ms = 420) => { $('#fade').classList.toggle('on', !!on); await wait(FAST ? 5 : ms); };
function hudOff() { const on = mode === 'play' && !scope(); show('#hud', mode === 'play'); document.body.classList.toggle('ov', !on); show('#ctl', mode === 'play' || mode === 'run' || mode === 'sneak'); show('#pw', mode === 'play' || mode === 'sneak'); if (mode === 'sneak') { document.body.classList.toggle('ov', !!scope()); show('#act', !scope()); return show('#pr', 0); } show('#pr', mode === 'run'); if (!on) show('#act', 0); }
// ---- konuşma ----
let D = null;
function say(who, text, mood = 'n', opts = null) {
  return new Promise(res => {
    const np = !who || !LOOK[who]; D = { who: np ? null : who, mood, s: T(text), n: 0, opts, res }; show('#dlg'); $('#dlg').classList.toggle('solo', np);
    $('#dn').textContent = np ? '' : NM[who]; $('#dr').textContent = np ? '' : T(ROLE[who]); $('#dt').textContent = ''; $('#dg').textContent = D.s; $('#do').innerHTML = ''; $('#dm').classList.add('hide'); $('#dlg').scrollTop = 0; hudOff(); $('#dlg').focus();
  });
}
const ask = (who, text, opts, mood) => say(who, text, mood, opts);
function dFull() { D.n = D.s.length; $('#dt').textContent = D.s; if (D.opts) { if (D.shown) return; D.shown = 1; const box = $('#do'); D.opts.forEach((o, i) => { const b = document.createElement('button'); b.textContent = T(Array.isArray(o) ? o[0] : o); b.onclick = e => { e.stopPropagation(); sfx('ui'); dEnd(i); }; box.append(b); }); foc(box.firstChild); } else $('#dm').classList.remove('hide'); }
function dEnd(v) { const d = D; if (!d) return; D = null; show('#dlg', 0); hudOff(); d.res(v); }
function dNext() { if (!D) return; if (D.n < D.s.length) dFull(); else if (!D.opts) { sfx('ui'); dEnd(0); } }
async function lines(who, L) { for (const [m, t] of L) await say(who, t, m); }
// ---- kutular ----
let closeM = null, mini = null;
function modal(html, o = {}) { const b = $('#box'); b.className = o.cls || ''; b.innerHTML = html; show('#modal'); closeM = o.close || null; hudOff(); if (!o.nofoc) foc(); return b; }
function mClose() { show('#modal', 0); const f = closeM; closeM = null; mini = null; ramp(AU.his?.a.gain, 0, .05); hudOff(); f?.(); }
const pick = (title, text, opts, o = {}) => new Promise(r => { const b = modal(`<h2>${esc(title)}</h2>${text ? `<p>${esc(text)}</p>` : ''}<div class="col">${opts.map((x, i) => `<button data-i="${i}" class="${o.cl?.[i] || ''}">${esc(x)}</button>`).join('')}</div>`, { close: () => r(-1) }); b.querySelectorAll('[data-i]').forEach(e => e.onclick = () => { sfx('ui'); closeM = null; show('#modal', 0); hudOff(); r(+e.dataset.i); }); });
// ---- zaman, güven, kayıt ----
const moneyT = m => m >= 60 ? `${Math.floor(m / 60)} ${u('hr')}${m % 60 ? ' ' + m % 60 + ' ' + u('min') : ''}` : `${m} ${u('min')}`;
function spend(m) { G.min += m; const e = $('#spend'); e.textContent = '+' + moneyT(m); e.classList.remove('go'); void e.offsetWidth; e.classList.add('go'); note(); hud(); }
function note() { if (CAST) return; for (const k of inRoom(G.room)) (G.seen[k] ||= {})[slot()] = G.room; }
function trust(v) { if (!v) return; G.trust = clamp(G.trust + v, 0, 100); toast(`${u('trust')} ${v > 0 ? '+' : '−'}${Math.abs(v)}`, v > 0 ? 'up' : 'dn'); hud(); }
function addClue(k) { if (has(k)) return; G.clues.push(k); sfx('clue'); toast(`${u('added')}: ${T(CL[k][0])}`, 'up'); $('#bnb').classList.add('new'); hud(); }
function goal() { if (G.ch === 1) return !G.met.hagen ? u('g1') : has('note') ? u('g4') : metN() < 3 ? u('g2', { a: metN() }) : u('g3'); return G.ch === 2 ? u('g5', { a: secrets() }) : u('g6'); }
function hud() { if (!G) return; $('#clk').textContent = clockS(); $('#dat').textContent = `${3 + Math.min(3, Math.floor((G.min - 1) / 1440))} ${u('may')} · ${T(ROOMS[G.room].n)}`; $('#tb').style.width = G.trust + '%'; $('#tl').textContent = u('trust'); $('#goal').textContent = goal(); const a = limit(), st = G.ch === 1 ? 1220 : G.ch === 2 ? a - 960 : a - 510; $('#dl').style.width = clamp((a - G.min) / (a - st) * 100, 0, 100) + '%'; }
// ---- etkileşim ----
const canTray = () => G.ch === 1 && G.met.hagen && (metN() >= 3 || G.min > 1350);
function spots() {
  const r = G.room, L = []; DOORS.forEach(([a, x, b]) => { if (a === r) L.push({ t: 'door', x, y: 190, to: b, n: u(b.startsWith('c_') ? 'enter' : 'go') + ': ' + T(ROOMS[b].n) }); });
  inRoom(r).forEach(k => L.push({ t: 'npc', k, x: spotX(k), y: k === 'lotte' ? 470 : 385, n: u('talk') + ': ' + NM[k] }));
  SPOTS.forEach(s => { if (s[0] === r && !has(s[4]) && (s[4] !== 'note' || canTray())) L.push({ t: 'find', s, x: s[1], y: s[2], n: T(s[3]) + ` (${moneyT(s[5])})`, hot: G.ch >= s[8] }); });
  for (const q of openQ()) { const s = stepOf(q); if (s.r === r) L.push({ t: 'qs', q, x: s.x, y: s.y, n: T(s.n) + ` (${moneyT(s.m)})`, star: 1 }); }
  FLAV.forEach(f => { if (f[0] === r) L.push({ t: 'flav', f, x: f[1], y: f[2], n: T(f[3]), dim: 1 }); }); return L;
}
async function act(h = near) {
  if (!h || busy || mode !== 'play') return; busy = 1; goTo = null; P_.v = 0; if (Math.abs(h.x - P_.x) > 8) P_.dir = Math.sign(h.x - P_.x);
  try { if (h.t === 'door') await useDoor(h.to); else if (h.t === 'npc') { await aside(h.x); await talkQ(h.k); } else if (h.t === 'find') await find(h.s); else if (h.t === 'qs') await runQ(h.q); else await say(null, h.f[4]); await timeCheck(); } catch (e) { console.error(e); }
  if (mode === 'play') { busy = 0; save(); hudOff(); hud(); }
}
async function aside(x) { const sd = P_.x < x ? -1 : 1, a = P_.x, b = clamp(x + sd * 92, 60, ROOMS[G.room].w - 60); if (Math.abs(a - x) < 88 && !FAST) { P_.dir = Math.sign(b - a) || 1; for (let i = 1; i <= 14; i++) { P_.x = lerp(a, b, i / 14); P_.ph += .35; P_.glide = 1; await wait(16); } P_.glide = 0; } else if (Math.abs(a - x) < 88) P_.x = b; P_.dir = -sd; }
async function enter(r, from, cost = 5) { sfx('door'); await fade(1, 300); G.room = r; const d = DOORS.find(q => q[0] === r && q[2] === from); G.x = P_.x = d ? d[1] + (d[1] < ROOMS[r].w / 2 ? 90 : -90) : ROOMS[r].w / 2; P_.dir = P_.x < ROOMS[r].w / 2 ? 1 : -1; S.cam = -1; if (cost) spend(cost); note(); hud(); setAmb(); await fade(0, 250); }
async function useDoor(to) {
  if (to.startsWith('c_')) { const k = to.slice(2); if (where(k) === to) return say(null, u('home', { n: NM[k] })); if (k === 'velten' && G.ch === 1) return say(null, U.early); if ((k === 'sarnow' || k === 'velten') && !G.done['l_' + k]) { await say(null, U.lock); if (!await tryMini(mgLock, 30)) return; G.done['l_' + k] = 1; } else if (!G.done['e_' + k]) { if (await say(null, U.emp, 'n', [U.yes, U.no])) return; G.done['e_' + k] = 1; } }
  await enter(to, G.room);
}
async function tryMini(fn, cost) { const ok = await fn(); sfx(ok ? 'good' : 'bad'); toast(u(ok ? 'win' : 'fail'), ok ? 'up' : 'dn'); spend(cost); return ok; }
async function find(s) {
  const [r, , , , k, m, block, txt, chp] = s; if (G.ch < chp) return say(null, U.early); if (block && where(block) === r) return say(null, u('busy', { n: NM[block] }));
  if (k === 'note') { spend(m); await playCut('n1', 1); addClue('note'); return say('me', CL.note[1], 'fear'); }
  if (txt) await say(null, txt); if (k === 'clock') sfx('clock');
  if (k === 'leak' || k === 'torn') { if (!await tryMini(k === 'leak' ? mgLeak : mgTorn, m)) return; } else { P_.pose = 'work'; await wait(FAST ? 5 : 650); P_.pose = ''; spend(m); } addClue(k); await say(null, CL[k][1]);
  if (r.startsWith('c_') && where(r.slice(2)) === r) { const o = r.slice(2); await say(o, U.caught, 'angry'); trust(-8); await enter('C', r, 0); }
}
async function talk(k) {
  const A = G.ask, t3 = G.ch === 3;
  if (k === 'hagen') { if (!G.met.hagen) { await lines(k, X.hagen1); G.met.hagen = 1; return; } const sl = day() * 5 + slot(); if (await ask(k, X.hagen2[0][1], [U.serve, U.bye]) === 0) { if (G.duty === sl) return say(k, U.nots); G.duty = sl; await fade(1); spend(60); await fade(0); await lines(k, X.hagen3); trust(4); } return; }
  if (k === 'cap') { if (!G.met.cap) { await lines(k, X.cap1); G.met.cap = 1; } if (!t3) return lines(k, X.cap2); if (!G.done.e7) return say(k, CAPW); await lines(k, X.cap3); if (await ask(k, U.who, [U.accuse, U.nots]) === 0) await accuse(); return; }
  if (k === 'bruno') { if (!G.met.bruno) { await lines(k, X.bruno1); G.met.bruno = 1; } if (t3) return lines(k, X.bruno3); if (G.ch === 2 && !has('tele') && await ask(k, X.bruno2[0][1], [U.tele, U.bye]) === 0) { sfx('morse'); if (await tryMini(mgTele, 60)) { addClue('tele'); await say(null, CL.tele[1]); } } return; }
  if (k === 'lotte') { G.met.lotte = 1; return lines(k, X['lotte' + G.ch]); }
  if (k === 'anna') { G.met.anna = 1; await lines(k, X['anna' + G.ch]); if (G.ch === 2 && !A.anna) { A.anna = 1; const r = await ask(k, '...', ANNA_OPT, 'sad'); await say(k, ANNA_OPT[r][1], ANNA_OPT[r][3]); trust(ANNA_OPT[r][2]); } return; }
  const q = TALK[k]; if (!G.met[k]) { await lines(k, q.intro); G.met[k] = 1; }
  if (G.trust < 15 && !canConf(k)) return say(k, U.cold, 'angry');
  for (; ;) {
    const O = []; if (canConf(k)) O.push(['conf', `${u('conf')} ${T((k === 'velten' ? DED[8] : DED.find(d => d.who === k)).n)}`]); if (!has('s_' + k) && (k !== 'rehm' || has('note'))) O.push(['lie', T(q.lie[0]) + ` (${moneyT(30)})`]); if (!A[k + 'q']) O.push(['q', T(q.ask[0]) + ` (${moneyT(30)})`]); if (G.ch >= 2 && !A[k + 'r' + G.ch]) O.push(['r', u(t3 ? 'stq' : 'rumq') + ` (${moneyT(15)})`]); O.push(['bye', u('bye')]);
    const i = O[await ask(k, O.length > 1 ? 'Evet?|Yes?|Ja?' : 'Şimdi konuşacak bir şeyim yok.|I have nothing more to say now.|Mehr habe ich gerade nicht zu sagen.', O.map(o => o[1]))][0]; if (i === 'bye') return;
    if (i === 'lie') { await lines(k, q.lie[1]); addClue('s_' + k); spend(30); } if (i === 'r') { const r = q.rum[t3 ? 1 : 0]; A[k + 'r' + G.ch] = 1; await say(k, r[1], r[0]); spend(15); }
    if (i === 'q') { A[k + 'q'] = 1; const o = q.ask[2][await ask(k, q.ask[1], q.ask[2])]; await say(k, o[1], o[3]); trust(o[2]); spend(30); } if (i === 'conf') { music('tense'); await lines(k, q.conf); G.conf.push(k); trust(8); spend(30); sfx('good'); setMusic(); }
    save(); if (where(k) !== G.room || G.min >= limit()) return;
  }
}
const LOCKT = ['Kapısını kilitleyin. İnene kadar orada kalsın.|Lock his door. He stays there until we land.|Schließt seine Tür ab. Er bleibt dort bis zur Landung.', 'Kapısını kilitleyin. İnene kadar orada kalsın.|Lock her door. She stays there until we land.|Schließt ihre Tür ab. Sie bleibt dort bis zur Landung.'];
async function accuse() {
  music('tense'); if (G.trust < 20) { await say('cap', U.lowt, 'angry'); G.out = 'none'; G.f.acc = 1; return startLanding(); }
  await hearing(); const r = await pick(u('who'), '', [...SUS.map(k => NM[k] + ' · ' + T(ROLE[k]).split(',')[0]), u('nobody')], { cl: [...SUS.map(() => 'sus'), 'alt'] }); if (r < 0) return;
  const k = SUS[r]; G.acc = k || '';
  if (!k) { G.out = 'none'; await say('cap', U.acc_none, 'warm'); } else if (k !== 'velten') { G.out = 'wrong'; await say('cap', LOCKT[LOOK[k].fem ? 1 : 0], 'angry'); trust(-25); } else if (proof()) { G.out = 'truth'; await say('me', DED[8].d); await say('cap', U.acc_ok, 'fear'); trust(20); } else { G.out = 'none'; await say('cap', U.acc_no); trust(-5); }
  G.f.acc = 1; await startLanding();
}
async function startLanding() { G.ch = 4; G.cp = 0; G.saved = []; save(); await fade(1); await playCut('c4'); await card(4); startRun(0); }
async function timeCheck() {
  if (mode !== 'play' || G.ch > 3) return; for (const e of EV) if (e.ch === G.ch && !G.done[e.id] && G.min >= e.t) { await runEv(e); if (mode !== 'play') return; } if (G.min < limit()) return;
  if (G.ch === 1) { if (!has('note')) { await playCut('n1', 1); addClue('note'); } return chapter(2); }
  if (G.ch === 2 && !G.f.d2) { G.f.d2 = 1; await night(1); await fade(1); await playCut('d2'); G.min = 2880 + 420; G.room = 'D'; P_.x = G.x = 620; S.cam = -1; setAmb(); note(); hudOff(); hud(); return fade(0); }
  if (G.ch === 2) return chapter(3);
  await say('cap', X.cap3[0][1]); await accuse(); if (mode === 'play' && !G.f.acc) { G.out = 'none'; G.f.acc = 1; await startLanding(); }
}
async function chapter(n) { await night(n === 2 ? 0 : 2); await fade(1); await playCut('c' + n); G.ch = n; G.min = n === 2 ? 1860 : 4920; G.room = n === 2 ? 'D' : 'L'; P_.x = G.x = n === 2 ? 620 : 1000; S.cam = -1; await card(n); mode = 'play'; setAmb(); note(); save(); hudOff(); hud(); await fade(0); }
const ROM = ['', 'I', 'II', 'III', 'IV'];
async function card(n) { const e = $('#card'); e.innerHTML = `<small>${u('ch')} ${ROM[n]}</small><h2>${u('ch' + n)}</h2><i></i>`; e.classList.add('on'); sfx('chap'); await wait(FAST ? 20 : 2600); e.classList.remove('on'); }
// ---- ara sahne ----
async function playCut(id, keep, list = CUT[id], arg) {
  const pm = mode; mode = 'cut'; CUT.b = 0; show('#dlg', 0); hudOff(); music(id === 'c3' || id === 'c4' ? 'tense' : id === 'n1' ? 'night' : id === 'end' ? 'end' : 'menu'); amb(id === 'n1' ? .1 : id === 'end' ? 0 : .16, id === 'c3' || id === 'c4' ? .05 : 0, .05); show('#cap'); $('#cn').textContent = u('next'); $('#cs').textContent = u('skip');
  for (const [k, t] of list) { if (!cut || cut.k !== k) cut = { k, t: 0, arg }; const s = T(t), e = $('#ct'); e.textContent = s; e.style.animation = 'none'; void e.offsetWidth; e.style.animation = ''; fade(0, 10); foc($('#cn')); const r = await new Promise(q => { cut.res = q; cut.end = 2.4 + s.length * .062 + (k === 'fire' ? 5 : 0); cut.a = 0; }); cut.res = null; if (r === 'skip') break; }
  await fade(1, 350); show('#cap', 0); cut = null; mode = pm; if (keep) { setAmb(); hudOff(); await fade(0, 200); }
}
function setMusic() { music(G.ch === 3 ? 'tense' : slot() === 4 || G.room === 'W' ? 'night' : 'inv'); }
function setAmb() { const r = G.room, st = G.ch === 3 && hm() > 860; amb({ W: .34, G: .22, K: .12 }[r] || .085, st ? ('GLD'.includes(r) ? .05 : .025) : 0, r === 'W' || r === 'G' ? .05 : .015); setMusic(); }
// ---- defter ----
let tab = 0, sel = [];
function notebook() {
  if (busy || mode !== 'play') return; busy = 1; sel = []; $('#bnb').classList.remove('new'); sfx('page');
  const draw = () => {
    const tabs = ['clues', 'ded', 'peop', 'jobs'].map((k, i) => `<button class="tab ${i === tab ? 'on' : ''}" data-t="${i}">${u(k)}</button>`).join(''), none = `<em>${u('none')}</em>`; let h = '';
    if (tab === 0) { const it = k => `<button class="clue ${CL[k][2] ? 'st' : ''} ${sel.includes(k) ? 'on' : ''}" data-c="${k}"><b>${esc(T(CL[k][0]))}</b><span>${esc(T(CL[k][1]))}</span></button>`; h = `<p class="hint">${u('combh')}</p><h3>${u('says')}</h3><div class="grid">${G.clues.filter(k => CL[k][2]).map(it).join('') || none}</div><h3>${u('clues')}</h3><div class="grid">${G.clues.filter(k => !CL[k][2]).map(it).join('') || none}</div>`; }
    if (tab === 1) h = DED.filter(d => dd(d.id)).map(d => `<div class="ded"><b>${esc(T(d.n))}</b><p>${esc(T(d.d))}</p></div>`).join('') || none;
    if (tab === 2) h = '<div class="ppl">' + (Object.keys(SCH).filter(k => G.met[k]).map(k => `<div class="pp"><canvas data-p="${k}" width="192" height="218"></canvas><div><b>${NM[k]}</b><small>${esc(T(ROLE[k]))}</small><ul>${SLOT.map((s, i) => `<li><i>${T(s)}:</i> ${G.seen[k]?.[i] ? esc(T(ROOMS[G.seen[k][i]].n)) : '?'}</li>`).join('')}</ul></div></div>`).join('') || none) + '</div>';
    if (tab === 3) h = jobsHTML() || none;
    const st = $('#box .body')?.scrollTop || 0, b = modal(`<div class="top"><h2>${u('nb')}</h2><button class="x" data-x aria-label="${u('close')}">✕</button></div><div class="tabs">${tabs}</div><div class="body">${h}</div>${tab === 0 ? `<div class="foot"><button class="go" data-b ${sel.length === 2 ? '' : 'disabled'}>${u('comb')}</button></div>` : ''}`, { cls: 'book', nofoc: 1, close: () => { busy = 0; save(); afterUI(); } }); b.querySelector('.body').scrollTop = st;
    b.querySelector('[data-x]').onclick = mClose; b.querySelectorAll('[data-t]').forEach(e => e.onclick = () => { tab = +e.dataset.t; sfx('page'); draw(); foc($(`#box [data-t="${tab}"]`)); });
    b.querySelectorAll('[data-c]').forEach(e => e.onclick = () => { const k = e.dataset.c; sel = sel.includes(k) ? sel.filter(x => x !== k) : [...sel, k].slice(-2); sfx('ui'); draw(); foc($(`#box [data-c="${k}"]`)); });
    b.querySelectorAll('[data-p]').forEach(e => { const o = c; c = e.getContext('2d'); R(0, 0, 192, 218, rad(125, 70, 170, '#d9a860', '#4a2a18')); bust(LOOK[e.dataset.p], 192, 218, {}); c = o; }); const bb = b.querySelector('[data-b]'); if (bb) bb.onclick = () => { combine(...sel); sel = []; draw(); foc($(`#box [data-t="0"]`)); };
  }; draw(); foc($(`#box [data-t="${tab}"]`));
}
function combine(a, b) { const d = DED.find(d => d.p.some(p => p === a + '+' + b || p === b + '+' + a)); if (d) { if (!dd(d.id)) G.ded.push(d.id); sfx('good'); toast(`${u('found')} ${T(d.n)}`, 'up'); return true; } spend(10); sfx('bad'); toast(u('nope'), 'dn'); return false; }
async function afterUI() { if (mode !== 'play' || busy) return; busy = 1; await timeCheck(); if (mode === 'play') { busy = 0; hudOff(); hud(); } }
function dist(a, b) { const q = [[a, 0]], s = new Set([a]); while (q.length) { const [r, n] = q.shift(); if (r === b) return n; for (const [x, , y] of DOORS) if (x === r && !s.has(y) && (!y.startsWith('c_') || y === b)) { s.add(y); q.push([y, n + 1]); } } return 9; }
function map() {
  if (busy || mode !== 'play') return; busy = 1; sfx('page');
  const b = modal(`<div class="top"><h2>${u('map')}</h2><button class="x" data-x aria-label="${u('close')}">✕</button></div><canvas id="mcv" width="1100" height="270"></canvas><p class="hint">${clockS()} · ${u('travel')}</p><div class="maps">${['L', 'D', 'C', 'K', 'W', 'G'].map(r => { const w = Object.keys(SCH).filter(k => G.seen[k]?.[slot()] === r).map(k => NM[k].split(' ').pop()).join(', '); return `<button data-r="${r}" class="${r === G.room ? 'here' : ''}"><b>${esc(T(ROOMS[r].n))}</b><small>${r === G.room ? u('here') : moneyT(dist(G.room, r) * 5)}${w ? ' · ' + w : ''}</small></button>`; }).join('')}</div><div class="foot"><button data-w>${T(RESTT)}</button></div>`, { cls: 'book', close: () => { busy = 0; afterUI(); } });
  { const o = c; c = $('#mcv').getContext('2d'); R(0, 0, 1100, 270, lin(0, 0, 0, 270, '#16314a', '#0c1b2c')); c.globalAlpha = .18; for (let x = 0; x < 1100; x += 30) LN(x, 0, x, 270, '#9fc3dd', 1); for (let y = 0; y < 270; y += 30) LN(0, y, 1100, y, '#9fc3dd', 1); c.globalAlpha = 1; zep(530, 120, 1010, 1, { still: 1, lt: '#e9f0f2', dk: '#54697c' }); const pos = { W: [420, 176], C: [655, 120], L: [655, 176], D: [735, 148], K: [735, 196], G: [828, 222] }; for (const k in pos) { const [x, y] = pos[k], h = (G.room.startsWith('c_') ? 'C' : G.room) === k; if (h) glow(x, y, 60, '#ffc04a', .9); O(x, y, h ? 13 : 9, h ? '#c23a2a' : '#d9ae55'); O(x, y, h ? 6 : 4, '#fff3cf'); } c = o; }
  b.querySelector('[data-x]').onclick = mClose; b.querySelector('[data-w]').onclick = async () => { closeM = null; show('#modal', 0); await fade(1); spend(60); await fade(0); await timeCheck(); if (mode === 'play') { busy = 0; save(); hudOff(); hud(); } }; b.querySelectorAll('[data-r]').forEach(e => e.onclick = async () => { const r = e.dataset.r; if (r === G.room) return mClose(); closeM = null; show('#modal', 0); hudOff(); await enter(r, DOORS.find(q => q[0] === r)[2], dist(G.room, r) * 5); await timeCheck(); if (mode === 'play') { busy = 0; save(); hudOff(); hud(); } });
}
