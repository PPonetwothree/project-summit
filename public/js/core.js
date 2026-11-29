'use strict';
/* ============ PROJECT SUMMIT: core ============
   Load order (see index.html): core.js, levels/*.js (in climb order), ui.js, game.js.
   They are classic scripts sharing one global scope, so no build step is needed.
   Levels never edit the engine: they call defineLevel() with their maps, quests,
   people, scripts, art, Teaching pages and questions. */

const TS=16,VW=256,VH=224;
const P={ink:'#1a1c2c',purple:'#5d275d',red:'#b13e53',orange:'#ef7d57',yellow:'#ffcd75',lgreen:'#a7f070',green:'#38b764',teal:'#257179',navy:'#29366f',blue:'#3b5dc9',lblue:'#41a6f6',cyan:'#73eff7',white:'#f4f4f4',lgray:'#94b0c2',gray:'#566c86',dgray:'#333c57'};
const $=id=>document.getElementById(id);
const cv=$('cv'),ctx=cv.getContext('2d'),stage=$('stage'),hudEl=$('hud'),panel=$('panel'),dlgEl=$('dlg'),dlgWho=$('dlgWho'),dlgText=$('dlgText'),dlgOpts=$('dlgOpts'),dlgMore=$('dlgMore'),promptEl=$('prompt'),toastEl=$('toast');
const TOUCH=matchMedia('(pointer:coarse)').matches||('ontouchstart' in window); /* phones and tablets get the on-screen pad */
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function h2(x,y){let n=(Math.imul(x,374761393)+Math.imul(y,668265263))|0;n=Math.imul(n^(n>>>13),1274126177);return (n^(n>>>16))>>>0}
function r(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
function place(tx,ty){return {x:tx*TS,y:ty*TS-2}}
const C_PLAYER={hair:P.red,skin:P.yellow,body:P.lblue,legs:P.navy,pack:P.orange};

/* ---------------- registries (filled by level files) ---------------- */
const ATTR={courage:'Courage',discipline:'Discipline',resilience:'Resilience',awareness:'Self-awareness',humility:'Humility'};
/* Vivekananda's "head, heart and hand": every quest is tagged with the one it exercises most */
const FACET={head:'Head',heart:'Heart',hand:'Hand'};
const ITEMS={},QUESTS=[],QD={},ENTS=[],MAPS={},FOUND={},WISDOM=[],CHECKS={},LEVELS=[];
const ACH={camp:'First night at Base Camp',reflect:'First reflection written',learner:"Answered a region's questions"};
const SOLID=new Set('TWMb#orRHtCwXmk'); /* tiles that block; levels add their own */
const TILE_ART={},ENT_ART={};           /* level-specific pixel art: TILE_ART[char](x,y,tx,ty,hash), ENT_ART[kind](e,x,y) */
/* L: {id, name, maps, quests, ents, items, ach, found, solid, tiles, entArt, wisdom, check, hint}
   hint() returns the objective to show when no quest is active, or null to defer to the next level. */
/* tile characters are one shared namespace: these are drawn by the shared library in game.js */
const BASE_TILES='.,pTW=bMclr#oRHDtCwX_xkm';
function defineLevel(L){LEVELS.push(L);
 for(const k in L.tiles||{})if(BASE_TILES.includes(k)||TILE_ART[k])console.error('Level "'+L.id+'": tile character "'+k+'" is already used by another level. Pick another.');
 Object.assign(ITEMS,L.items);Object.assign(ACH,L.ach);Object.assign(FOUND,L.found);Object.assign(MAPS,L.maps);
 Object.assign(TILE_ART,L.tiles);Object.assign(ENT_ART,L.entArt);(L.solid||'').split('').forEach(c=>SOLID.add(c));
 (L.quests||[]).forEach(q=>{QUESTS.push(q);QD[q.id]=q});ENTS.push(...(L.ents||[]));
 (L.wisdom||[]).forEach(w=>WISDOM.push(Object.assign({level:L.id},w)));if(L.check)CHECKS[L.id]=L.check}

const DAILY=[
 {t:'Write down three things you handled today, however small.',a:'awareness',m:5},
 {t:'Spend 10 minutes on a task you have been postponing. Stop when the timer ends if you want to.',a:'discipline',m:10},
 {t:'Take a 15-minute walk without your phone in your hand.',a:'resilience',m:15},
 {t:'Ask one person a question you would normally keep to yourself.',a:'courage',m:5},
 {t:'Tell someone specifically what they did that helped you.',a:'humility',m:5},
 {t:'Tidy one surface: a desk, a shelf, a bag.',a:'discipline',m:10},
 {t:'Write one worry down, then one part of it that is within your control.',a:'awareness',m:10},
 {t:'Do 10 minutes of movement: stretching, push-ups, anything.',a:'resilience',m:10},
 {t:'In one conversation today, let the other person finish every sentence.',a:'humility',m:10},
 {t:'Send the message you have been drafting in your head.',a:'courage',m:5},
 {t:'Read 10 pages of something that is not a feed.',a:'discipline',m:20},
 {t:'Name one mistake from this week and what it taught you, in two sentences.',a:'humility',m:5},
 {t:'Sit for 5 minutes and notice your breathing. No goal.',a:'awareness',m:5},
 {t:'Do the least appealing item on your list first, for 15 minutes.',a:'resilience',m:15},
 {t:'Say no to one thing you do not have room for.',a:'courage',m:5}
];

/* ---------------- storage (game state and journal kept separately) ---------------- */
/* save v2 adds: v, checks (questions answered per region). v1 saves are migrated on load and the v1 copy is left as a backup. */
const K={save:'summit.save.v2',oldSave:'summit.save.v1',journal:'summit.journal.v1',settings:'summit.settings.v1'};
const mem={};
const store={
 get(k){try{const v=localStorage.getItem(k);return v?JSON.parse(v):(mem[k]||null)}catch(e){return mem[k]||null}},
 set(k,v){mem[k]=v;try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}},
 del(k){delete mem[k];try{localStorage.removeItem(k)}catch(e){}}
};
function migrate(s){if(!s)return null;if(!s.v||s.v<2){s.checks=s.checks||{};s.v=2}return s}
function loadSave(){return migrate(store.get(K.save)||store.get(K.oldSave))}
const START=[17,20]; /* Base Camp, in the valley */
function newGame(){const p=place(START[0],START[1]);return {v:2,map:'valley',x:p.x,y:p.y,dir:'down',hp:3,st:100,attrs:{courage:0,discipline:0,resilience:0,awareness:0,humility:0},inv:[],q:{},flags:{},planks:0,taken:{},lessons:[],found:[],ach:[],cp:{map:'valley',x:p.x,y:p.y},falls:0,real:{},checks:{},mem:[],moved:false}}
/* the journal outlives a single climb: Wisdom pages stay learned when you begin again */
function newJournal(){return {quests:{},daily:{},notes:[],wisdom:{},checks:{}}}
let G=Object.assign(newGame(),loadSave()||{});
let J=Object.assign(newJournal(),store.get(K.journal)||{});
/* text: 0 normal, 1 large, 2 largest. calm: reduced motion (starts from the system setting) */
let S=Object.assign({music:true,sfx:true,fast:false,text:0,calm:matchMedia('(prefers-reduced-motion: reduce)').matches},store.get(K.settings)||{});
const TEXT_SIZES=[1,1.2,1.4];
function applySettings(){stage.style.setProperty('--ts',TEXT_SIZES[S.text]||1)}
const saveJournal=()=>store.set(K.journal,J),saveSettings=()=>{store.set(K.settings,S);applySettings()};
function saveGame(){checkWisdom();store.set(K.save,G)}

/* ---------------- audio: synthesized, no files ---------------- */
let ac=null,musicGain,sfxGain,nextT=0,mstep=0;
const MEL=[72,0,76,0,79,0,76,74,72,0,69,0,67,0,0,0,69,0,72,0,76,0,74,72,74,0,71,0,67,0,0,0,72,0,76,0,79,0,81,79,76,0,74,0,72,0,0,0,69,0,67,0,64,0,67,69,72,0,0,0,0,0,0,0];
const BASS=[48,48,45,45,41,41,43,43,48,48,45,45,41,43,48,48];
const midi=n=>440*Math.pow(2,(n-69)/12);
function initAudio(){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;if(!ac){try{ac=new AC();musicGain=ac.createGain();sfxGain=ac.createGain();musicGain.connect(ac.destination);sfxGain.connect(ac.destination)}catch(e){ac=null;return}}if(ac.state==='suspended')ac.resume()}
function tone(f,t,d,type,vol,dest){const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(dest);o.start(t);o.stop(t+d+.02)}
function musicTick(){if(!ac||!S.music||ac.state!=='running')return;if(nextT<ac.currentTime)nextT=ac.currentTime+.05;while(nextT<ac.currentTime+.25){const m=MEL[mstep%MEL.length];if(m)tone(midi(m),nextT,.24,'square',.035,musicGain);if(mstep%4===0)tone(midi(BASS[(mstep>>2)%BASS.length]),nextT,.6,'triangle',.11,musicGain);mstep++;nextT+=.27}}
function sfx(n){if(!ac||!S.sfx||ac.state!=='running')return;const t=ac.currentTime,d=sfxGain;
 if(n==='blip')tone(660,t,.05,'square',.06,d);
 else if(n==='get'){tone(660,t,.08,'square',.08,d);tone(990,t+.08,.12,'square',.08,d)}
 else if(n==='quest')[523,659,784,1047].forEach((f,i)=>tone(f,t+i*.09,.14,'square',.08,d));
 else if(n==='fall')[440,330,247,165].forEach((f,i)=>tone(f,t+i*.08,.12,'triangle',.18,d));
 else if(n==='fix')[196,196,262].forEach((f,i)=>tone(f,t+i*.12,.08,'square',.09,d));
 else if(n==='wisdom')[392,523,659].forEach((f,i)=>tone(f,t+i*.11,.22,'triangle',.12,d))}

/* ---------------- maps ---------------- */
/* map: {w,h,g,name, swap(c)->c (tiles that change with progress), exits:{mapId|any:[tx,ty]}, sky, weather,
         onStep(tile,feet,dt), onLoad(), overlay(cx,cy), speed, noRun, drawPlayer(x,y,dir,frame), hudExtra()} */
function tileAt(map,tx,ty){const m=MAPS[map];if(tx<0||ty<0||tx>=m.w||ty>=m.h)return undefined;const c=m.g[ty][tx];return m.swap?m.swap(c):c}
const has=i=>G.inv.includes(i);
let cliffBump=false;
function solid(c){if(c===undefined)return true;if(c==='c'){if(has('rope'))return false;cliffBump=true;return true}return SOLID.has(c)}

/* ---------------- state helpers ---------------- */
let mode='menu',busy=false,T=0,anim=0,tired=false,wasCliff=false,cliffStart=100,lastBump=-9,hurtT=0;
/* scene: a full-screen activity that replaces the world for a while (e.g. the concentration ledge).
   {update(dt), render(), key(dir|key), quit(), prompt}. Set it to start, set it to null to end. */
let scene=null;
/* remember notable choices: the Well of Impressions gives them back */
function remember(s){G.mem.push(s);if(G.mem.length>12)G.mem.shift()}
const weather={rain:false,t:45};
const toasts=[];let toastCur=null;
function toast(s){toasts.push(s)}
function give(i){if(!has(i)){G.inv.push(i);sfx('get');toast('Received: '+ITEMS[i].name)}}
function bump(a){G.attrs[a]=(G.attrs[a]||0)+1;toast('+1 '+ATTR[a])}
function ach(id){if(!G.ach.includes(id)){G.ach.push(id);toast('Achievement: '+ACH[id])}}
function startQuest(id){if(G.q[id])return;G.q[id]={stage:0,done:false};toast('New quest: '+QD[id].title);toast('Journal: an optional real-life challenge was added.');saveGame()}
function setStage(id,n){const s=G.q[id];if(s&&!s.done&&s.stage<n){s.stage=n;saveGame()}}
function completeQuest(id){const s=G.q[id];if(!s||s.done)return;s.done=true;G.lessons.push(QD[id].lesson);sfx('quest');toast('Quest complete: '+QD[id].title);bump(QD[id].attr);saveGame()}
const done=id=>!!(G.q[id]&&G.q[id].done);
/* Teaching pages unlock from game state; once learned they stay in the journal */
function checkWisdom(silent){let n=0;for(const w of WISDOM)if(!J.wisdom[w.id]&&w.unlock()){J.wisdom[w.id]=today();n++;if(!silent)toast('Wisdom page: '+w.title)}
 if(n){saveJournal();if(!silent){sfx('wisdom');toast('Read it in the journal (J), Wisdom tab.')}}}
function objective(){
 for(const d of QUESTS){const s=G.q[d.id];if(s&&!s.done){const st=d.stages[s.stage];let t=d.title+': '+st.text;if(st.prog)t+=' ('+st.prog()+')';return {text:t,at:typeof st.at==='function'?st.at():st.at}}}
 for(const L of LEVELS){const h=L.hint&&L.hint();if(h)return h}
 return {text:'The mountain is yours to wander.',at:null}}
/* compass: when the objective is on another map, point at that map's way out.
   exits: {mapId:[tx,ty]} for a specific map, up/down for the next/previous region in climb order, any as a fallback. */
const levelIndex=map=>LEVELS.findIndex(L=>L.maps&&map in L.maps);
function routeTo(t){if(t[0]===G.map)return t;const ex=MAPS[G.map].exits||{},a=levelIndex(G.map),b=levelIndex(t[0]);
 const e=ex[t[0]]||(b>a?ex.up:b<a?ex.down:null)||ex.any;return e?[G.map,e[0],e[1]]:t}
function today(d){d=d||new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function dayBefore(s){const a=s.split('-').map(Number);return today(new Date(a[0],a[1]-1,a[2]-1))}
function practised(){const set=new Set();for(const d in J.daily)if(J.daily[d].status==='done')set.add(d);for(const k in J.quests)if(J.quests[k].status==='done'&&J.quests[k].date)set.add(J.quests[k].date);return set}
function currentRun(){const set=practised();let d=today();if(!set.has(d))d=dayBefore(d);let n=0;while(set.has(d)){n++;d=dayBefore(d)}return n}
function dailyEntry(d){if(!J.daily[d]){let h=0;for(const ch of d)h=(h*31+ch.charCodeAt(0))>>>0;J.daily[d]={i:h%DAILY.length,status:null}}return J.daily[d]}
function reflectionCount(){let n=J.notes.length;for(const k in J.quests)if((J.quests[k].text||'').trim())n++;return n}

/* ---------------- dialogue ---------------- */
let dlg=null;
function say(who,text){return new Promise(res=>{dlg={res,text,n:0,opts:false};dlgWho.textContent=who||'';dlgWho.style.display=who?'':'none';dlgText.textContent='';dlgOpts.innerHTML='';dlgMore.style.visibility='hidden';dlgEl.classList.remove('hidden')})}
function choose(q,opts){return new Promise(res=>{dlg={res,text:q,n:q.length,opts:true};dlgWho.style.display='none';dlgText.textContent=q;dlgMore.style.visibility='hidden';dlgEl.classList.remove('hidden');
 dlgOpts.innerHTML=opts.map((o,i)=>'<button data-i="'+i+'">'+esc(o)+'</button>').join('');const b=dlgOpts.querySelector('button');if(b)b.focus()})}
dlgOpts.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!dlg||!dlg.opts)return;e.stopPropagation();sfx('blip');const res=dlg.res;dlg=null;dlgOpts.innerHTML='';res(+b.dataset.i)});
dlgEl.addEventListener('click',()=>advance());
function advance(){if(!dlg||dlg.opts)return;if(dlg.n<dlg.text.length){dlg.n=dlg.text.length;return}sfx('blip');const res=dlg.res;dlg=null;res()}
function dialogTick(dt){if(!dlg||dlg.opts)return;const L=dlg.text.length;if(dlg.n<L)dlg.n=Math.min(L,dlg.n+dt*(S.fast?140:48));const s=dlg.text.slice(0,dlg.n|0);if(dlgText.textContent!==s)dlgText.textContent=s;dlgMore.style.visibility=dlg.n>=L?'visible':'hidden'}
async function run(fn){if(busy)return;busy=true;clearKeys();try{await fn()}catch(err){console.error(err)}finally{busy=false;dlg=null;dlgEl.classList.add('hidden')}}
const keys={};function clearKeys(){for(const k in keys)keys[k]=false}

/* ---------------- understanding checks ----------------
   check: {who, intro, outro, qs:[{q, opts:[...], a:correctIndex, why, no:[feedback per wrong option]}]}
   Wrong answers explain and ask again. Nothing is scored against the player. */
async function runCheck(id){const c=CHECKS[id];await say(c.who,c.intro);
 for(const q of c.qs){for(;;){const i=await choose(q.q,q.opts);if(i===q.a){await say(c.who,q.why);break}await say(c.who,(q.no&&q.no[i])||'Not quite. Think about it once more.')}}
 await say(c.who,c.outro);J.checks[id]=today();saveJournal();
 if(!G.checks[id]){G.checks[id]=1;bump('awareness');ach('learner');saveGame()}}
