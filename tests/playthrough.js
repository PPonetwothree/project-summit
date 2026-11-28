// Headless playthrough: loads public/index.html's scripts with a stubbed DOM and plays the climb.
// Run from the project root:  node tests/playthrough.js
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..', 'public');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const srcs = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
const js = srcs.map(s => fs.readFileSync(path.join(root, s), 'utf8')).join('\n;\n');

/* ---- DOM stub ---- */
const els = {};
function el(id) {
  if (els[id]) return els[id];
  const e = {
    id, innerHTML: '', textContent: '', className: '', style: { setProperty() {} }, dataset: {}, scrollTop: 0,
    classList: { s: new Set(), add(c) { this.s.add(c) }, remove(c) { this.s.delete(c) }, contains(c) { return this.s.has(c) }, toggle(c, on) { on ? this.s.add(c) : this.s.delete(c) } },
    listeners: {}, addEventListener(t, f) { (this.listeners[t] = this.listeners[t] || []).push(f) },
    querySelector() { return null }, querySelectorAll() { return [] }, contains() { return false }, focus() {}, blur() {},
    getContext() { return new Proxy({}, { get: (t, k) => k in t ? t[k] : () => {}, set: (t, k, v) => (t[k] = v, true) }) }
  };
  return (els[id] = e);
}
const winListeners = {};
let rafCb = null;
global.window = global;
global.document = { getElementById: el, activeElement: null };
global.addEventListener = (t, f) => { (winListeners[t] = winListeners[t] || []).push(f) };
global.dispatchEvent = ev => { (winListeners[ev.type] || []).forEach(f => f(ev)) };
global.KeyboardEvent = class { constructor(type, o) { this.type = type; this.key = o.key; this.repeat = false; this.target = {} } preventDefault() {} };
global.matchMedia = () => ({ matches: false });
global.requestAnimationFrame = f => { rafCb = f };
global.innerWidth = 768; global.innerHeight = 672;
const errors = [];
console.error = (...a) => errors.push(a.join(' '));

/* ---- helpers (run inside the game's scope via eval below) ---- */
let SM, ts = 0, fails = 0;
const step = (n = 1) => { for (let i = 0; i < n; i++) { ts += 1000 / 60; rafCb(ts) } };
const key = (k, down = true) => dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { key: k }));
const tap = k => { key(k); key(k, false) };
const tick = () => new Promise(r => setImmediate(r));
async function talk(choices = []) {
  for (let g = 0; g < 200 && SM.busy; g++) {
    step(2); const d = SM.dlg;
    if (d && d.opts) { d.res(choices.length ? choices.shift() : 0) } else if (d) { tap('e'); tap('e') }
    await tick();
  }
  step(2);
}
const check = (c, msg) => { console.log((c ? 'PASS ' : 'FAIL ') + msg); if (!c) fails++ };

const testFn = async () => {
  SM = window.__summit; step(2);
  const G = () => SM.G;
  // stand next to an entity and use it
  async function use(id, choices) {
    const e = ENTS.find(x => x.id === id); G().map = e.map;
    for (const [ox, oy] of [[0, 1], [-1, 0], [1, 0], [0, -1]]) { const p = place(e.x + ox, e.y + oy); G().x = p.x; G().y = p.y; if (!blocked(p.x, p.y) && nearest() === e) break }
    step(1); check(nearest() === e, 'can reach ' + id);
    interact(); await talk(choices);
  }

  /* ---- save migration ---- */
  const m = migrate({ map: 'valley', q: {} });
  check(m.v === 2 && m.checks && typeof m.checks === 'object', 'v1 save migrates to v2');
  store.set(K.oldSave, { map: 'valley', planks: 2 }); store.del(K.save);
  check(loadSave() && loadSave().planks === 2 && loadSave().v === 2, 'loadSave falls back to the v1 save');
  store.del(K.oldSave);

  /* ---- valley, played through ---- */
  curView.on.new(); await talk();
  check(mode === 'play' && G().map === 'valley', 'new climb starts in the valley');
  G().moved = true;
  await use('maren'); check(G().q.journal && has('compass'), 'Maren gives compass and journal quest');
  await use('jrn'); check(G().q.journal.stage === 1, 'journal found');
  await use('maren'); check(done('journal') && has('journal'), 'journal quest complete');
  check(J.wisdom.presence, 'Wisdom: "Who You Are Speaks First" unlocked');
  await use('oru'); check(G().q.bridge, 'Oru starts the bridge quest');
  for (const p of ['p1', 'p2', 'p3']) await use(p);
  check(G().planks === 3 && G().q.bridge.stage === 1, 'three planks collected');
  await use('bridge'); check(G().flags.bridge && tileAt('valley', 27, 16) === '=', 'bridge repaired');
  await use('oru'); check(done('bridge') && J.wisdom.deeds, 'bridge quest complete, Wisdom: "Feeling Has to Become Doing"');
  await use('maren'); check(G().q.mirror, 'Maren starts the mirror quest');
  let p = place(32, 12); G().x = p.x; G().y = p.y; step(2);
  check(G().map === 'house' && G().q.mirror.stage === 1, 'walk into the empty house');
  await use('mirror', [0, 2, 0]); check(has('mirror') && G().q.mirror.stage === 2, 'mirror scene done');
  await use('maren', [0]); check(done('mirror') && has('rope') && G().q.trail, 'mirror quest complete, rope given');
  check(J.wisdom.own && J.wisdom.whole, 'Wisdom: "A Self of Your Own" and "Head, Heart and Hand"');
  // understanding check: answer one wrong first to hear the explanation
  await use('maren', [0, 0, 1, 1, 0]);
  check(G().checks.valley && J.checks.valley && G().ach.includes('learner'), "Maren's questions answered (with one retry)");
  await use('cairn'); check(G().found.includes('cairn') && J.wisdom.lions, 'cairn discovery, Wisdom: "Lions, Not Sheep"');
  await use('fire'); curView.on.rest(); check(G().st === 100 && !UI.stack.length, 'rest at Base Camp');

  /* ---- the North Wall, climbed for real ---- */
  p = place(19, 8); G().x = p.x; G().y = p.y; key('ArrowUp');
  for (let i = 0; i < 600 && !SM.busy; i++) step(1); key('ArrowUp', false);
  check(SM.busy && G().flags.trailhead, 'climbing the wall reaches the trailhead (stamina ' + Math.round(G().st) + '%)');
  await talk([0]);
  check(done('trail') && J.wisdom.layers, 'trail complete, Wisdom: "Layers of a Person"');
  check(G().map === 'forest' && G().q.forest, 'entered the forest');

  /* ---- forest ---- */
  const y0 = G().y; key('ArrowUp'); step(60); key('ArrowUp', false);
  check(G().y < y0 - 40, 'walks north on the forest path');
  G().hp = 3; hurtT = 0; wisps[0].x = G().x + 8; wisps[0].y = G().y + 10; step(1);
  check(G().hp === 2 && fogT > 0, 'a doubt wisp costs a heart and thickens the fog');
  for (let i = 0; i < 2; i++) { hurtT = 0; wisps[0].x = G().x + 8; wisps[0].y = G().y + 10; step(1) }
  check(SM.busy, 'losing every heart runs the lost-way scene'); await talk([1]);
  check(G().map === 'forest' && G().hp === 3, 'back at the forest checkpoint');
  await use('sela'); check(has('lantern') && G().q.forest.stage === 1, 'Sela gives the lantern');
  await use('ws1', [0]); check(G().flags.ws1 && J.wisdom.brave, 'first waystone lit, Wisdom: "Assert the Reality"');
  await use('ws2', [2]); await use('ws3', [2]);
  check(litCount() === 3 && G().q.forest.stage === 2 && wisps.length === 1, 'all waystones lit, their wisps gone');
  check(solid(tileAt('forest', 17, 5)), 'brambles still block the north path');
  await use('sela', [2]); check(done('forest') && G().flags.thicket && J.wisdom.strength, 'forest quest complete, Wisdom: "Strength Is Life"');
  await use('sela', [0, 0, 1, 2, 0]); check(G().checks.forest, "Sela's questions answered (with retries)");
  p = place(17, 8); G().x = p.x; G().y = p.y; key('ArrowUp');
  for (let i = 0; i < 200 && !SM.busy; i++) step(1); key('ArrowUp', false);
  await talk(); check(done('clearing') && J.wisdom.faith, 'clearing reached, Wisdom: "Faith in Yourself"');
  check(lightRadius() > 3.4 * TS + 18, 'lantern burns brighter after the clearing');
  await use('note2'); check(J.wisdom.mark, 'second note, Wisdom: "Leave a Mark"');
  check(Object.keys(J.wisdom).length === WISDOM.length, 'all ' + WISDOM.length + ' Wisdom pages unlocked');

  /* ---- journal, travel, menus ---- */
  const wh = journalView('wisdom')().html;
  check(WISDOM.every(w => wh.includes(esc(w.title))) && wh.includes('CW vi, 49'), 'Wisdom tab lists every page with its source');
  check(questLogView().html.includes('HEAD') && profileView().html.includes('Hand: 2'), 'Head/Heart/Hand tags in quest log and profile');
  push(travelView); const tv = curView; curView.on.go(String(LEVELS.findIndex(L => L.id === 'valley')));
  check(G().map === 'valley' && G().y === place(START[0], START[1]).y, 'travel back to Base Camp');
  push(travelView); curView.on.go(String(LEVELS.findIndex(L => L.id === 'forest')));
  check(G().map === 'forest' && !SM.busy, 'travel to the forest edge (no repeat intro)');
  push(journalView('wisdom')); curView.on.check('valley'); await talk([1, 1, 0]);
  check(!UI.stack.length && J.checks.valley, 'questions can be retaken from the Wisdom tab');
  for (const v of [mainMenu, pauseView, packView, settingsView, questLogView, profileView]) v();
  for (const t of ['today', 'quests', 'wisdom', 'log', 'notes']) journalView(t)();
  check(true, 'every panel renders');

  /* ---- map sanity: everything in the forest is reachable from the entrance ---- */
  const seen = new Set(), q = [[17, 27]];
  while (q.length) { const [x, y] = q.pop(), k = x + ',' + y; if (seen.has(k)) continue; seen.add(k);
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const c = tileAt('forest', x + dx, y + dy); if (c !== undefined && !solid(c)) q.push([x + dx, y + dy]) } }
  check([[29, 22], [7, 7], [30, 9], [7, 17], [5, 24], [17, 3], [17, 28]].every(([x, y]) => seen.has(x + ',' + y)), 'forest goals all reachable');

  check(errors.length === 0, 'no script errors' + (errors.length ? ': ' + errors.join(' | ') : ''));
  console.log(fails ? '\n' + fails + ' FAILED' : '\nALL PASSED');
  process.exitCode = fails ? 1 : 0;
};
eval(js + '\n;(' + testFn.toString() + ')().catch(e=>{console.log("CRASH",e.stack);process.exitCode=1});');
