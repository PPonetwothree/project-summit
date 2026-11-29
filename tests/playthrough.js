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
    getContext() { return new Proxy({ measureText: t => ({ width: String(t).length * 5 }) }, { get: (t, k) => k in t ? t[k] : () => {}, set: (t, k, v) => (t[k] = v, true) }) }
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
  const early = WISDOM.filter(w => w.level === 'valley' || w.level === 'forest');
  check(early.every(w => J.wisdom[w.id]), 'all ' + early.length + ' valley and forest Wisdom pages unlocked');

  /* ---- the Chariot Pass ---- */
  check(!solid(tileAt('forest', 17, 0)), 'the road north opens after the clearing');
  p = place(17, 2); G().x = p.x; G().y = p.y; key('ArrowUp');
  for (let i = 0; i < 120 && G().map === 'forest'; i++) step(1); key('ArrowUp', false);
  check(G().map === 'pass' && SM.busy, 'walking north from the clearing enters the pass'); await talk();
  check(G().q.pass && G().q.pass.stage === 0, 'pass quest started');
  check(solid(tileAt('pass', 15, 38)), 'stable gate is shut to anyone on foot');
  await use('ved'); check(has('reins') && G().flags.driving && J.wisdom.chariot, 'Ved hands over the reins, Wisdom: "The Chariot"');
  check(!solid(tileAt('pass', 15, 38)), 'gate opens for the cart');
  // slack reins: park beside the glittering stones and let go
  const bend = place(15, 33); G().cp = { map: 'pass', x: bend.x, y: bend.y };
  p = place(20, 33); G().x = p.x; G().y = p.y; clearKeys();
  for (let i = 0; i < 300 && !SM.busy; i++) step(1);
  check(SM.busy && G().flags.balked, 'with slack reins the horses drag the cart to the glittering stones');
  await talk(); check(Math.abs(G().x - bend.x) < 1 && Math.abs(G().y - bend.y) < 1 && J.wisdom.senses, 'cart walked back to the last bend, Wisdom: "The Mind Gets Pulled"');
  check(BENDS.every(b => LURES.every(l => Math.hypot(b[0] - l.x, b[1] - l.y) * TS > PULL_R)), 'no bend (checkpoint) sits inside a lure\'s pull');
  p = place(20, 33); G().x = p.x; G().y = p.y;
  // tight reins: same spot, hold Shift
  keys.shift = true; for (let i = 0; i < 90; i++) step(1);
  check(!SM.busy && focus < 100, 'tight reins hold the cart on the road and spend focus (' + Math.round(focus) + ')');
  keys.shift = false;
  // autopilot: drive the whole road, tightening the reins only when a lure is close
  const route = [[15, 37], [15, 33], [25, 33], [25, 25], [4, 25], [4, 17], [25, 17], [25, 9], [11, 9], [11, 2]];
  p = place(15, 37); G().x = p.x; G().y = p.y; G().cp = { map: 'pass', x: p.x, y: p.y }; focus = 100; G().balks = 0;
  let wp = 1, minFocus = 100, frames = 0;
  while (wp < route.length && G().flags.driving && frames < 60 * 120) {
    const t = place(route[wp][0], route[wp][1]), dx = t.x - G().x, dy = t.y - G().y;
    keys.left = dx < -2; keys.right = dx > 2; keys.up = dy < -2; keys.down = dy > 2;
    keys.shift = LURES.some(l => Math.hypot(l.x * TS + 8 - G().x - 8, l.y * TS + 8 - G().y - 10) < PULL_R);
    if (Math.abs(dx) <= 2 && Math.abs(dy) <= 2) wp++;
    step(1); frames++; minFocus = Math.min(minFocus, focus);
    if (SM.busy) await talk();
  }
  clearKeys();
  check(!G().flags.driving && G().y < 4 * TS, 'autopilot drove the whole pass in ' + (frames / 60).toFixed(1) + 's and stepped off at the top');
  check(G().balks === 0, 'reins held at each lure: no balks (lowest focus ' + Math.round(minFocus) + ')');
  check(J.wisdom.root, 'Wisdom: "Catch It at the Root"');
  // shrines, in order
  await use('manas', [2, 2, 0]); check(G().q.pass.stage === 2 && J.wisdom.manas, 'Stone of Many Roads, Wisdom: "Manas Weighs, Buddhi Decides"');
  await use('chitta', [1]); check(G().q.pass.stage === 3 && G().q.ledge && J.wisdom.chitta, 'Well of Impressions, Wisdom: "The Store of Impressions"');
  check(G().mem.some(m => m.includes('mirror')) && G().mem.some(m => m.includes('waystone')), 'the well had real memories to give back');
  // ledge: doing nothing lets thoughts reach the flame
  await use('ledgeSpot'); check(scene, 'sitting at the ledge starts the concentration scene');
  for (let i = 0; i < 60 * 8; i++) step(1);
  check(scene && scene.missed > 0, 'ignoring thoughts lets them reach the flame (' + scene.missed + ' reached it)');
  tap('Escape'); check(!scene, 'Esc stands you up again');
  // ledge: notice each thought as it comes and let it go
  await use('ledgeSpot'); let n = 0;
  while (scene && n++ < 60 * 60) { const b = scene.b.filter(x => x.dist < 60).sort((a, c) => a.dist - c.dist)[0]; if (b) scene.key(b.d); step(1) }
  check(!scene, 'noticing each thought steadies the flame (' + (n / 60).toFixed(1) + 's)');
  await talk(); check(done('ledge') && G().q.pass.stage === 4 && J.wisdom.focus, 'ledge complete, Wisdom: "Concentration and Letting Go"');
  await use('seat', [3]); check(done('pass') && J.wisdom.ahamkara, 'stone seat, Wisdom: "Who Is Riding?"');
  await use('ila', [0, 1, 0, 0, 2, 1]); check(G().checks.pass, "Ila's questions answered (with a retry)");
  check(WISDOM.filter(w => w.level === 'pass').every(w => J.wisdom[w.id]), 'all Chariot Pass Wisdom pages unlocked');
  check(objective().text.includes('Lake of Impressions') && routeTo(objective().at)[1] === 8, 'objective after the pass points north to the lake');
  // walk back down on foot through the gate
  p = place(15, 36); G().x = p.x; G().y = p.y; key('ArrowDown'); for (let i = 0; i < 120; i++) step(1); key('ArrowDown', false);
  check(G().y > 38 * TS, 'on foot, the gate lets you back down to the stable');
  await use('ved', [0]); check(G().flags.driving, 'Ved lends the cart again');

  /* ---- the Lake of Impressions ---- */
  G().flags.driving = 0; p = place(9, 2); G().x = p.x; G().y = p.y; key('ArrowUp');
  for (let i = 0; i < 90 && G().map === 'pass'; i++) step(1); key('ArrowUp', false);
  check(G().map === 'lake' && SM.busy, 'the path north from the pass reaches the lake'); await talk();
  check(G().q.lake && wearAt(14, 22) === 9, 'lake quest started; the old rut is worn deep');
  await use('wren'); check(!G().flags.att_wren, 'villagers only chat until Moss has explained the lake');
  await use('moss'); check(G().q.lake.stage === 1 && G().q.groove, 'Moss explains habits and the four villagers');
  // the old rut: follow it and end up in the marsh
  p = place(12, 23); G().x = p.x; G().y = p.y; keys.right = true;
  for (let i = 0; i < 240 && !G().flags.marsh; i++) step(1); clearKeys();
  check(G().flags.marsh && MAPS.lake.speed === 26 && J.wisdom.counter, 'the old rut leads into the slow marsh, Wisdom: "Counter-Habits"');
  // find a real walkable route round the marsh (BFS over tiles a player can stand on), then walk it back and forth
  const walkable = (x, y) => { const c = tileAt('lake', x, y); return c !== undefined && !solid(c) && c !== 'B' && !blocked(place(x, y).x, place(x, y).y) };
  const findRoute = (a, b) => { const prev = new Map([[a.join(), null]]), q = [a];
    while (q.length) { const c = q.shift(); if (c[0] === b[0] && c[1] === b[1]) break;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = [c[0] + dx, c[1] + dy]; if (!prev.has(n.join()) && walkable(...n)) { prev.set(n.join(), c); q.push(n) } } }
    const out = []; let k = b; while (k) { out.unshift(k); k = prev.get(k.join()) } return out };
  const route2 = findRoute([10, 25], [35, 11]);
  check(route2.length > 20 && route2[0][0] === 10, 'a walkable route round the marsh exists (' + route2.length + ' tiles)');
  async function walkRoute(rt) { for (const [tx, ty] of rt) { const t = place(tx, ty);
      for (let i = 0; i < 120; i++) { const dx = t.x - G().x, dy = t.y - G().y; if (Math.abs(dx) < 2 && Math.abs(dy) < 2) break;
        keys.left = dx < -1; keys.right = dx > 1; keys.up = dy < -1; keys.down = dy > 1; step(1); if (SM.busy) await talk() } } clearKeys() }
  p = place(10, 25); G().x = p.x; G().y = p.y; let trips = 0;
  while (G().q.groove.stage === 0 && trips < 12) { await walkRoute(trips % 2 ? [...route2].reverse() : route2); trips++; if (trips % 2 === 0) { p = place(10, 25); } }
  if (G().q.groove.stage === 0) { await walkRoute(route2); }
  check(G().q.groove.stage === 1, 'walking it ' + trips + ' times wears a path that holds all the way');
  const mid = route2[(route2.length / 2) | 0]; G().x = place(...mid).x; G().y = place(...mid).y;
  check(MAPS.lake.speed >= 70, 'walking on your own path is faster (speed ' + MAPS.lake.speed + ')');
  await walkRoute([...route2].reverse()); await use('moss');
  check(done('groove') && J.wisdom.habit, 'road complete, Wisdom: "Character Is Repeated Habits"');
  // leave the rut alone and it grows over
  const rut0 = wearAt(14, 22); for (let i = 0; i < 60 * 130; i++) step(1);
  check(wearAt(14, 22) <= rut0 - 4, 'left alone, the old rut grows back over (' + rut0 + ' -> ' + wearAt(14, 22) + ')');
  // the four villagers
  check(storm() === 4, 'the lake is stormy before anyone is met well');
  await use('wren', [1]); check(!G().flags.att_wren && storm() === 4, 'meeting Wren with envy explains, and leaves the lake rough');
  await use('wren', [0]); check(G().flags.att_wren === 1 && storm() === 3, 'friendship toward happy Wren calms the lake');
  await use('tam', [2]); await use('juni', [1]); check(J.wisdom.common, 'Wisdom: "Watch the Common Actions"');
  await use('juni'); check(J.wisdom.tuned, 'Juni mentions the kindness spreading, Wisdom: "Minds Tuned Alike"');
  check(storm() === 1 && G().q.lake.stage === 1, 'three met well');
  await use('pell'); check(G().y < place(36, 12).y, 'Pell will not row in rough water');
  await use('crake', [0]); check(!G().flags.att_crake && storm() === 1, 'hating Crake back explains, and the lake stays rough');
  await use('crake', [3]); check(G().flags.att_crake === 1 && J.wisdom.circle && storm() === 0, 'calm indifference toward Crake, Wisdom: "What Goes Out Comes Back"');
  check(G().q.lake.stage === 2 && J.wisdom.four, 'the lake is still, Wisdom: "Four Ways to Meet People"');
  await use('pell', [0]); check(G().q.lake.stage === 3 && inEll(Math.round(G().x / TS), Math.round((G().y + 2) / TS), ISLE_C), 'Pell rows you to the island');
  await use('pool', [1]); check(done('lake') && J.wisdom.yourself, 'still pool, Wisdom: "Change Yourself First"');
  await use('oda', [0, 1, 0, 1, 2, 1, 0]); check(G().checks.lake, "Oda's questions answered (with a retry)");
  check(WISDOM.filter(w => w.level === 'lake').every(w => J.wisdom[w.id]), 'all Lake of Impressions Wisdom pages unlocked');
  await use('isleBoat', [0]); check(Math.abs(G().x - place(35, 11).x) < 1, 'rowed back to the landing');
  check(G().mem.some(m => m.includes('Crake')), 'the lake meetings are remembered');
  p = place(20, 30); G().x = p.x; G().y = p.y; key('ArrowDown'); for (let i = 0; i < 60 && G().map === 'lake'; i++) step(1); key('ArrowDown', false);
  check(G().map === 'pass' && G().flags.above, 'the south path leads back down to the top of the pass');

  /* ---- the Terraces of Work ---- */
  push(travelView); curView.on.go(String(LEVELS.findIndex(L => L.id === 'lake')));
  check(!solid(tileAt('lake', 6, 2)), 'the track north of the lake opens once it is still');
  p = place(6, 4); G().x = p.x; G().y = p.y; key('ArrowUp'); for (let i = 0; i < 90 && G().map === 'lake'; i++) step(1); key('ArrowUp', false);
  check(G().map === 'terraces' && SM.busy, 'the track from the lake reaches the terraces'); await talk();
  check(G().q.wall && G().q.channel && G().q.orchard, 'three terrace quests started');
  await use('pile'); check(!G().flags.carry, 'no stone-carrying before Hira asks');
  await use('hira'); check(G().q.wall.stage === 1 && G().flags.tally, 'Hira pays by the stone and keeps a tally');
  const tWalkable = (x, y) => { const c = tileAt('terraces', x, y); return c !== undefined && !solid(c) && !blocked(place(x, y).x, place(x, y).y) };
  const tRoute = (a, b) => { const prev = new Map([[a.join(), null]]), q = [a];
    while (q.length) { const c = q.shift(); if (c[0] === b[0] && c[1] === b[1]) break;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = [c[0] + dx, c[1] + dy]; if (!prev.has(n.join()) && tWalkable(...n)) { prev.set(n.join(), c); q.push(n) } } }
    const out = []; let k = b; while (k) { out.unshift(k); k = prev.get(k.join()) } return out };
  const carryTimes = [], carrySt = [];
  for (let n = 0; n < 6; n++) {
    await use('pile'); check(G().flags.carry, 'stone ' + (n + 1) + ' lifted');
    const from = [Math.round(G().x / TS), Math.round((G().y + 2) / TS)], rt = tRoute(from, [20, 22]);
    const st0 = G().st, f0 = ts; await walkRoute(rt); carryTimes.push((ts - f0) / 1000); carrySt.push(st0 - G().st);
    await use('gap');
  }
  const tallyT = carryTimes.slice(0, 3).reduce((a, b) => a + b) / 3, freeT = carryTimes.slice(3).reduce((a, b) => a + b) / 3;
  check(freeT < tallyT * 0.85, 'without the tally the same carry is faster (' + tallyT.toFixed(1) + 's -> ' + freeT.toFixed(1) + 's)');
  check(carrySt[0] > 20 && carrySt[4] <= 0, 'counting the pay drains stamina; carrying freely does not (' + carrySt.map(Math.round).join(',') + ')');
  check(G().q.wall.stage === 3 && !G().flags.tally && tileAt('terraces', GAP_X + 5, 20) === 'K', 'the wall is whole, one stone per gap tile');
  check(J.wisdom.master, 'Wisdom: "Work Like a Master"');
  await use('hira'); check(done('wall') && J.wisdom.calm, 'wall quest complete, Wisdom: "Calm Hands Do the Most Work"');
  await use('bao'); check(J.wisdom.love, 'Bao explains why the stones are light, Wisdom: "Love Greases the Wheels"');
  // the broken channel
  check(tileAt('terraces', 28, 30) === 'I', 'the lower terrace is flooded');
  await use('pema', [1]); check(G().q.channel.stage === 0, 'blaming someone else changes nothing');
  await use('pema', [2]); check(G().q.channel.stage === 0, 'blaming yourself changes nothing either');
  await use('pema', [3]); check(G().q.channel.stage === 1 && J.wisdom.blame, 'owning the repair unlocks it, Wisdom: "Take the Whole Responsibility"');
  for (let i = 0; i < 3; i++) await use('breach' + i);
  check(G().flags.drained && tileAt('terraces', 28, 30) === 'h' && G().q.channel.stage === 2, 'three breaches mended, the flood drains');
  await use('pema'); check(done('channel'), 'channel quest complete');
  // saplings that grow while you are away
  await use('nima'); for (let i = 0; i < 4; i++) await use('sap' + i);
  check(G().q.orchard.stage === 2 && !G().flags.grown, 'four saplings planted');
  p = place(19, 32); G().x = p.x; G().y = p.y; key('ArrowDown'); for (let i = 0; i < 60 && G().map === 'terraces'; i++) step(1); key('ArrowDown', false);
  check(G().map === 'lake', 'walk back down to the lake');
  p = place(6, 4); G().x = p.x; G().y = p.y; key('ArrowUp'); for (let i = 0; i < 90 && G().map === 'lake'; i++) step(1); key('ArrowUp', false);
  check(G().map === 'terraces' && G().flags.grown && G().q.orchard.stage === 3 && !SM.busy, 'coming back, the saplings have grown');
  await use('nima'); check(done('orchard') && J.wisdom.giver, 'orchard quest complete, Wisdom: "It Is the Giver Who Is Blessed"');
  // the soup line and the traveller
  await use('sona', [0]); check(!G().flags.soupLast, 'pushing to the front of the soup line');
  await use('sona', [2]); check(G().flags.soupLast && J.wisdom.unselfish, 'going last, Bao shares his bowl, Wisdom: "I Will Be Last"');
  await use('kel', [0, 0]); check(!G().flags.kelDone, 'demanding thanks from Kel');
  await use('kel', [0, 2]); check(G().flags.kelDone && J.wisdom.give, 'giving with nothing expected, Wisdom: "Give, and There It Ends"');
  await use('hira', [0, 0, 1, 2, 1, 2, 0]); check(G().checks.terraces, "Hira's questions answered (with a retry)");
  check(objective().text.includes('Ridge of the Ideal') && routeTo(objective().at)[1] === 16, 'objective after the terraces points up to the ridge');
  check(WISDOM.filter(w => w.level === 'terraces').every(w => J.wisdom[w.id]), 'all Terraces of Work Wisdom pages unlocked');

  /* ---- the Ridge of the Ideal ---- */
  check(!solid(tileAt('terraces', 16, 3)), 'the path to the ridge opens once the terrace work is done');
  p = place(16, 5); G().x = p.x; G().y = p.y; key('ArrowUp'); for (let i = 0; i < 90 && G().map === 'terraces'; i++) step(1); key('ArrowUp', false);
  check(G().map === 'ridge' && SM.busy, 'the path from the terraces reaches the ridge'); await talk();
  check(G().q.ridge && solid(tileAt('ridge', ridgeX(STEP_Y), STEP_Y)), 'ridge quest started; the Step is too high alone');
  await use('ansel', [1]); check(G().ideal === 'strong' && G().q.ridge.stage === 1 && J.wisdom.oneidea, 'Ansel asks for one ideal, Wisdom: "Take Up One Idea"');
  // climb by autopilot: head up the centre of the ridge; brace=true holds Shift whenever the wind is up
  async function climb(toY, brace, maxS = 120, stopOnFall) { const f0 = G().ridgeFalls || 0; let frames = 0;
    while (Math.round((G().y + 2) / TS) > toY && frames++ < 60 * maxS && !(stopOnFall && (G().ridgeFalls || 0) > f0 && !SM.busy)) {
      if (SM.busy) { await talk(); continue }
      const ty = feet()[1], t = place(ridgeX(ty), ty), dx = t.x - G().x; // stay centred on the row you are on
      if (brace && wind.phase !== 'calm') { keys.shift = true; keys.left = keys.right = keys.up = false }
      else { keys.shift = false; keys.up = Math.abs(dx) <= 6; const steer = wind.phase === 'blow' ? false : Math.abs(dx) > 2; keys.left = steer && dx < 0; keys.right = steer && dx > 0 }
      step(1) }
    clearKeys(); return (G().ridgeFalls || 0) - f0 }
  let fell = await climb(37, false, 40, true);
  check(fell >= 1 && G().marks.length >= 1 && J.wisdom.mistakes, 'without bracing, a gust pushes you off; a stake marks why, Wisdom: "Bless Your Mistakes"');
  check(G().marks[0].why.includes('gust'), 'the stake says what went wrong: ' + G().marks[0].why);
  check(Math.round((G().y + 2) / TS) >= 57, 'you slide back to the last cairn');
  fell = await climb(44, true); check(fell === 0, 'bracing in the gusts, you reach the warm hut without a fall');
  await use('hut', [1, 1]); check(G().flags.lingered && G().st <= 40 && J.wisdom.pleasure, 'lingering in the hut leaves you stiff, Wisdom: "Pleasure Is Not the Goal"');
  await use('hut', [0]); check(G().st === 100, 'resting and going on restores you');
  fell = await climb(37, true); check(fell === 0, 'braced through the second windy stretch to Tova\'s ledge');
  // the Step alone
  p = place(ridgeX(30), 30); G().x = p.x; G().y = p.y; keys.up = true; for (let i = 0; i < 90; i++) step(1); clearKeys();
  check(Math.round((G().y + 2) / TS) >= 29, 'alone, the Step blocks the way');
  await use('tova', [0]); check(!G().flags.roped, 'pitying Tova gets you nowhere');
  await use('tova', [2]); check(G().flags.roped && G().q.rope.stage === 1 && J.wisdom.equal, 'roping up as equals, Wisdom: "Do Not Pity: Be Equals"');
  const ahead = place(ridgeX(31), 31); G().x = ahead.x; G().y = ahead.y; step(1);
  check(tovaDist() > 56 && MAPS.ridge.speed === 34, 'run ahead and the rope goes tight (speed ' + MAPS.ridge.speed + ')');
  for (let i = 0; i < 60 * 6; i++) step(1);
  check(tovaDist() < 30, 'Tova catches up along your trail');
  fell = await climb(26, true);
  check(G().flags.stepDone && G().q.rope.stage === 2 && J.wisdom.thou, 'with Tova close, you climb the Step together, Wisdom: "Not I, but Thou"');
  fell = await climb(5, true); check(fell === 0, 'braced through the last windy stretch');
  check(done('ridge') && done('rope') && J.wisdom.thousand && J.wisdom.virtue, 'top of the ridge, together: Wisdom "A Thousand Times" and "What Is Virtue?"');
  await use('tova', [0, 0, 1, 1, 1, 2, 0]); check(G().checks.ridge, "Tova's questions answered (with a retry)");
  check(G().mem.some(m => m.includes('ideal')) && G().mem.some(m => m.includes('Tova')), 'the ridge is remembered');
  check(WISDOM.filter(w => w.level === 'ridge').every(w => J.wisdom[w.id]), 'all Ridge of the Ideal Wisdom pages unlocked');

  /* ---- the Summit ---- */
  check(objective().text.includes('summit') && routeTo(objective().at)[2] === 0, 'objective after the ridge points to the snow path north');
  const walk = async (dir, frames, until) => { key(dir); for (let i = 0; i < frames && !SM.busy && !(until && until()); i++) step(1); key(dir, false); step(1) };
  p = place(ridgeX(1), 2); G().x = p.x; G().y = p.y; await walk('ArrowUp', 90, () => G().map === 'summit');
  check(G().map === 'summit' && SM.busy, 'the snow path leads from the ridge to the summit'); await talk();
  check(G().q.free && G().echoes.length === 6, 'Be Free quest started; six echoes stand on the snowfield');
  check(G().echoes[0].good && G().echoes[0].text.includes('Tova') && !G().echoes[1].good && G().echoes[1].text.includes('ridge'), 'the echoes come from your own climb: ' + G().echoes[0].text + ' / ' + G().echoes[1].text);
  p = place(10, 27); G().x = p.x; G().y = p.y; await walk('ArrowUp', 90);
  check(feet()[1] >= 26, 'an echo blocks the gap between the rocks');
  await use('echo0', [0]); check(heldEchoes().length === 1 && MAPS.summit.speed === 51, 'holding on to a proud memory: it comes along, and you are slower (speed ' + MAPS.summit.speed + ')');
  await use('echo1', [1]); check(G().flags.freeBad && J.wisdom.power, 'letting go of a regret, Wisdom: "Nothing Has Power Over You"');
  await use('echo2', [1]); check(G().flags.freeGood && J.wisdom.spitout, 'letting go of a proud memory, Wisdom: "Good Deeds Weigh Too"');
  await use('echo3', [0]); await use('echo4', [1]); await use('echo5', [1]);
  check(heldEchoes().length === 2 && echoesMet() === 6, 'all six echoes met, two still held');
  p = place(9, 11); G().x = p.x; G().y = p.y; await walk('ArrowUp', 120);
  check(SM.busy && feet()[1] >= 10, 'carrying them, you slide back down the last pitch'); await talk([1]);
  check(heldEchoes().length === 2 && !G().flags.summitTop, 'keep holding, and you stay below');
  await walk('ArrowUp', 120); await talk([0]);
  check(heldEchoes().length === 0, 'letting it all go, good and bad together');
  await walk('ArrowUp', 160, () => G().flags.summitTop); await talk();
  check(G().flags.summitTop && done('free') && J.wisdom.sameness && G().q.summit, 'light, you reach the top: Wisdom "The Same in Success and Defeat"');
  await use('tovaSum', [0, 0, 1, 2, 0, 1, 1]); check(G().checks.summit, "Tova's last questions answered (with a retry)");
  const items = G().inv.length;
  await use('peak'); check(G().flags.packDown && J.wisdom.divinity && J.summits === 1 && MAPS.summit.hideInv, 'the pack set down item by item (' + items + ' items), Wisdom: "Bring Out What Is Within"');
  check(scene && scene.i === 0 && has('rope'), 'the view opens; your things are still yours for the way down');
  for (let i = 0; i < 6 && scene; i++) { scene.t = 1; scene.render(); scene.key('e'); step(1) }
  check(!scene && SM.busy, 'the view ends, and the choice comes'); await talk([3]);
  check(done('summit') && J.wisdom.ocean && J.wisdom.actor && J.wisdom.least, 'summit quest complete: Wisdom "Waves of One Ocean", "Free to Play Any Part", "March On"');
  await use('peak', [2]); check(UI.stack.length && curView.html.includes('Advaita Ashrama') && curView.html.includes('Sweetie 16'), 'credits name the source and the palette'); pop();
  check(objective().text.includes('Begin again'), 'after the summit, the objective offers beginning again');
  check(Object.keys(J.wisdom).length === WISDOM.length && WISDOM.length === 45, 'all ' + WISDOM.length + ' Wisdom pages unlocked');

  /* ---- journal, travel, menus ---- */
  const wh = journalView('wisdom')().html;
  check(WISDOM.every(w => wh.includes(esc(w.title))) && wh.includes('CW vi, 49'), 'Wisdom tab lists every page with its source');
  check(questLogView().html.includes('HEAD') && /Hand: [1-9]/.test(profileView().html), 'Head/Heart/Hand tags in quest log and profile');
  push(travelView); const tv = curView; curView.on.go(String(LEVELS.findIndex(L => L.id === 'valley')));
  check(G().map === 'valley' && G().y === place(START[0], START[1]).y, 'travel back to Base Camp');
  push(travelView); curView.on.go(String(LEVELS.findIndex(L => L.id === 'forest')));
  check(G().map === 'forest' && !SM.busy, 'travel to the forest edge (no repeat intro)');
  push(travelView); curView.on.go(String(LEVELS.findIndex(L => L.id === 'pass')));
  check(G().map === 'pass' && !G().flags.driving && !SM.busy, 'travel to the Chariot Pass stable');
  push(travelView); curView.on.go(String(LEVELS.findIndex(L => L.id === 'lake')));
  check(G().map === 'lake' && !SM.busy, 'travel to the Lake of Impressions');
  check(routeTo(['valley', 18, 18])[2] === 31, 'compass from the lake points down toward the valley');
  push(travelView); curView.on.go(String(LEVELS.findIndex(L => L.id === 'terraces')));
  check(G().map === 'terraces' && !SM.busy, 'travel to the Terraces of Work');
  push(travelView); curView.on.go(String(LEVELS.findIndex(L => L.id === 'ridge')));
  check(G().map === 'ridge' && !SM.busy, 'travel to the Ridge of the Ideal');
  push(travelView); curView.on.go(String(LEVELS.findIndex(L => L.id === 'summit')));
  check(G().map === 'summit' && !SM.busy, 'travel to the Summit');
  p = place(9, 28); G().x = p.x; G().y = p.y; await walk('ArrowDown', 60, () => G().map !== 'summit');
  check(G().map === 'ridge' && feet()[1] <= 3, 'the path from the summit leads back down to the ridge');
  push(journalView('wisdom')); curView.on.check('valley'); await talk([1, 1, 0]);
  check(!UI.stack.length && J.checks.valley, 'questions can be retaken from the Wisdom tab');
  for (const v of [mainMenu, pauseView, packView, settingsView, questLogView, profileView]) v();
  for (const t of ['today', 'quests', 'wisdom', 'log', 'notes']) journalView(t)();
  creditsView(); check(true, 'every panel renders');

  /* ---- map sanity: everything in the forest is reachable from the entrance ---- */
  const seen = new Set(), q = [[17, 27]];
  while (q.length) { const [x, y] = q.pop(), k = x + ',' + y; if (seen.has(k)) continue; seen.add(k);
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const c = tileAt('forest', x + dx, y + dy); if (c !== undefined && !solid(c)) q.push([x + dx, y + dy]) } }
  check([[29, 22], [7, 7], [30, 9], [7, 17], [5, 24], [17, 3], [17, 28]].every(([x, y]) => seen.has(x + ',' + y)), 'forest goals all reachable');

  /* ---- settings: text size and reduced motion ---- */
  const sv = settingsView(); sv.on.text(); check(S.text === 1 && store.get(K.settings).text === 1, 'text size can be raised');
  sv.on.text(); sv.on.text(); check(S.text === 0, 'text size cycles back to normal');
  sv.on.calm(); const calm0 = S.calm; drawMenuBg(); render(); sv.on.calm(); check(calm0 !== S.calm, 'reduced motion toggles, and the game still draws');

  /* ---- gamepad ---- */
  const pad = { connected: true, buttons: Array.from({ length: 16 }, () => ({ pressed: false, value: 0 })), axes: [0, 0] };
  Object.defineProperty(globalThis, 'navigator', { value: { getGamepads: () => [pad] }, configurable: true });
  pad.axes[1] = -1; step(1); check(keys.up, 'gamepad stick moves'); pad.axes[1] = 0; step(1); check(!keys.up, 'releasing the stick stops');
  pad.buttons[9].pressed = true; step(1); pad.buttons[9].pressed = false; step(1); check(UI.stack.length === 1, 'Start pauses');
  pad.buttons[1].pressed = true; step(1); pad.buttons[1].pressed = false; step(1); check(UI.stack.length === 0, 'B closes the pause menu');
  Object.defineProperty(globalThis, 'navigator', { value: {}, configurable: true });

  /* ---- begin again (New Game+) ---- */
  ENTS.find(e => e.id === 'peak'); await use('peak', [0, 0]); await new Promise(r => setTimeout(r, 5)); await talk();
  check(G().map === 'valley' && G().ng === 1 && !G().q.journal && G().ach.includes('again'), 'beginning again starts climb 2 in the valley');
  check(Object.keys(J.wisdom).length === WISDOM.length && J.summits === 1, 'the journal and every Wisdom page come with you');
  check(mainMenu().html.includes('Summits reached: 1'), 'the main menu remembers your summits');

  check(errors.length === 0, 'no script errors' + (errors.length ? ': ' + errors.join(' | ') : ''));
  console.log(fails ? '\n' + fails + ' FAILED' : '\nALL PASSED');
  process.exitCode = fails ? 1 : 0;
};
eval(js + '\n;(' + testFn.toString() + ')().catch(e=>{console.log("CRASH",e.stack);process.exitCode=1});');
