'use strict';
/* ============ game loop: update, render, input, boot ============
   Level-specific behaviour comes from map hooks (onStep, overlay, onLoad) and TILE_ART / ENT_ART. */

const entVisible=e=>e.map===G.map&&(!e.vis||e.vis());
const entSolid=e=>e.solid||e.kind==='npc'||e.kind==='sign'||e.kind==='cairn';
const verbOf=e=>typeof e.verb==='function'?e.verb():e.verb;

/* ---------------- update ---------------- */
function blocked(nx,ny){const x0=Math.floor((nx+3)/TS),x1=Math.floor((nx+12.99)/TS),y0=Math.floor((ny+9)/TS),y1=Math.floor((ny+15.99)/TS);
 for(let ty=y0;ty<=y1;ty++)for(let tx=x0;tx<=x1;tx++)if(solid(tileAt(G.map,tx,ty)))return true;
 for(const e of ENTS)if(entSolid(e)&&entVisible(e)){const ex=e.x*TS,ey=e.y*TS;if(nx+3<ex+14&&nx+13>ex+2&&ny+9<ey+16&&ny+16>ey+7)return true}
 return false}
function nudge(axis,sx,sy,step){for(const o of [2,4,6,8])for(const s of [-1,1]){const px=G.x+(axis==='x'?s*o:0)+sx,py=G.y+(axis==='y'?s*o:0)+sy;
  if(!blocked(px,py)){const mx=G.x+(axis==='x'?s*step:0),my=G.y+(axis==='y'?s*step:0);if(!blocked(mx,my)){G.x=mx;G.y=my}return}}}
function tryMove(dx,dy){if(dx){if(!blocked(G.x+dx,G.y))G.x+=dx;else if(!dy)nudge('y',Math.sign(dx),0,Math.abs(dx))}
 if(dy){if(!blocked(G.x,G.y+dy))G.y+=dy;else if(!dx)nudge('x',0,Math.sign(dy),Math.abs(dy))}}
const feet=()=>[Math.floor((G.x+8)/TS),Math.floor((G.y+13)/TS)];
function nearest(){let best=null,bd=24;const px=G.x+8,py=G.y+10;for(const e of ENTS)if(entVisible(e)&&e.act){const d=Math.hypot(e.x*TS+8-px,e.y*TS+8-py);if(d<bd){bd=d;best=e}}return best}
function interact(){const e=nearest();if(e)run(e.act)}
function update(dt){
 weather.t-=dt;if(weather.t<=0){weather.rain=!weather.rain;weather.t=weather.rain?22:55}
 hurtT=Math.max(0,hurtT-dt);
 let dx=(keys.right?1:0)-(keys.left?1:0),dy=(keys.down?1:0)-(keys.up?1:0);const moving=dx||dy;
 let f=feet();const onCliff=tileAt(G.map,f[0],f[1])==='c';
 if(onCliff&&!wasCliff)cliffStart=G.st;wasCliff=onCliff;
 const m=MAPS[G.map];let sp=m.speed||60,running=false;
 if(onCliff)sp=30;else if(!m.noRun&&keys.shift&&moving&&!tired&&G.st>0){sp=96;running=true}
 if(moving){G.dir=dy<0?'up':dy>0?'down':dx<0?'left':'right';if(dx&&dy){dx*=.7071;dy*=.7071}
  cliffBump=false;tryMove(dx*sp*dt,dy*sp*dt);anim+=dt*(running?12:8);
  if(cliffBump&&T-lastBump>3){lastBump=T;toast('The rock face is too sheer to climb without a rope.')}
  if(!G.moved){G.moved=true;toast(TOUCH?'Tap RUN to run. Running uses stamina.':'Hold Shift to run. Running uses stamina.');toast((TOUCH?'B':'Esc')+' pauses. Someone is by the fire.')}}
 const rain=weather.rain&&m.weather;
 if(onCliff)G.st-=(moving?24:6)*(rain?1.15:1)*dt;
 else if(running)G.st-=(has('boots')?15:22)*dt;
 else G.st+=(moving?6:14)*(rain?.5:1)*dt;
 G.st=clamp(G.st,0,100);
 if(G.st<=0){if(onCliff){slip();return}tired=true}
 if(tired&&G.st>25)tired=false;
 f=feet();if(m.onStep)m.onStep(tileAt(G.map,f[0],f[1]),f,dt)}

/* ---------------- render: shared tile library (levels add more through TILE_ART) ---------------- */
function drawTile(c,x,y,tx,ty){const h=h2(tx,ty);
 if(c!==undefined&&TILE_ART[c]){TILE_ART[c](x,y,tx,ty,h);return}
 const grass=()=>{r(x,y,16,16,P.green);r(x+h%13,y+(h>>4)%13,2,1,P.teal);r(x+(h>>8)%14,y+(h>>12)%14,1,2,P.lgreen)};
 const water=()=>{r(x,y,16,16,P.blue);const o=(T*4)|0;r(x+(h+o)%12,y+3+(h>>3)%3,4,1,P.lblue);r(x+((h>>5)+o)%13,y+10+(h>>9)%3,3,1,P.cyan)};
 switch(c){
 case undefined:{const sky=MAPS[G.map].sky;if(sky&&ty<0)r(x,y,16,16,sky);break}
 case '.':grass();break;
 case ',':grass();r(x+3+h%8,y+4,1,1,P.yellow);r(x+9-h%5,y+10,1,1,P.white);r(x+5,y+12-h%4,1,1,P.yellow);break;
 case 'p':r(x,y,16,16,P.yellow);r(x+h%14,y+(h>>4)%14,1,1,P.orange);r(x+(h>>8)%14,y+(h>>12)%14,2,1,P.orange);break;
 case 'T':grass();r(x+3,y+13,10,2,P.teal);r(x+6,y+10,4,5,P.purple);r(x+2,y+2,12,9,P.teal);r(x+4,y,8,2,P.teal);r(x+1,y+4,14,5,P.teal);r(x+4,y+2,4,2,P.green);r(x+3,y+5,2,2,P.green);r(x+9,y+6,3,1,P.green);break;
 case 'W':water();break;
 case '=':r(x,y,16,16,P.blue);r(x,y+2,16,12,P.orange);for(let i=3;i<16;i+=4)r(x+i,y+2,1,12,P.purple);r(x,y+1,16,1,P.purple);r(x,y+14,16,1,P.purple);break;
 case 'b':water();if(tx===27)r(x,y+2,5,12,P.orange);else r(x+11,y+2,5,12,P.orange);break;
 case 'M':r(x,y,16,16,P.gray);r(x+h%10,y+(h>>3)%10,5,3,P.dgray);r(x+(h>>6)%11,y+(h>>9)%11,3,2,P.lgray);if(ty===0){r(x,y,16,6,P.white);r(x+h%8,y+6,5,2,P.white)}if(ty===7)r(x,y+13,16,3,P.dgray);break;
 case 'c':r(x,y,16,16,P.lgray);r(x+2,y+3,5,1,P.gray);r(x+9,y+9,5,1,P.gray);r(x+4,y+13,3,1,P.gray);r(tx===19?x:x+15,y,1,16,P.gray);if(has('rope')&&tx===19)r(x+14,y,1,16,P.yellow);break;
 case 'l':r(x,y,16,16,P.lgray);r(x,y+14,16,2,P.gray);r(x+h%12,y+4+h%6,2,1,P.white);break;
 case 'r':r(x,y,16,16,P.red);r(x,y+4,16,1,P.purple);r(x,y+10,16,1,P.purple);r(x+(tx%2?4:10),y+5,1,5,P.purple);r(x+(tx%2?11:3),y+11,1,5,P.purple);break;
 case '#':r(x,y,16,16,P.white);r(x,y+14,16,2,P.lgray);r(x+4,y+4,8,7,P.navy);r(x+7,y+4,2,7,P.lgray);r(x+4,y+7,8,1,P.lgray);break;
 case 'o':r(x,y,16,16,P.white);r(x+3,y+2,10,14,P.purple);r(x+4,y+3,8,13,P.orange);r(x+10,y+9,1,2,P.ink);break;
 case 'R':r(x,y,16,16,P.purple);r(x,y+4,16,1,P.ink);r(x,y+10,16,1,P.ink);r(x+h%10,y+(h>>4)%10,3,2,P.ink);break;
 case 'H':r(x,y,16,16,P.gray);r(x,y+14,16,2,P.dgray);r(x+4,y+4,8,7,P.ink);r(x+3,y+6,10,1,P.purple);r(x+3,y+9,10,1,P.purple);break;
 case 'D':r(x,y,16,16,P.gray);r(x+3,y+1,10,15,P.ink);break;
 case 't':grass();for(let i=0;i<12;i++){const w=2+i;r(x+8-(w>>1),y+2+i,w,1,i<2?P.white:(i%4===3?P.blue:P.navy))}r(x+7,y+8,2,6,P.ink);break;
 case 'C':{grass();const f=((T*8)|0)%2;r(x+3,y+11,10,3,P.gray);r(x+4,y+10,8,2,P.purple);r(x+6,y+4+f,4,6-f,P.orange);r(x+7,y+6,2,4,P.yellow);r(x+5+f*4,y+7,2,3,P.red);break}
 case 'w':grass();r(x+2,y+6,12,8,P.gray);r(x+4,y+8,8,4,P.ink);r(x+2,y+1,2,6,P.purple);r(x+12,y+1,2,6,P.purple);r(x+1,y,14,2,P.red);break;
 case 'X':r(x,y,16,16,P.dgray);r(x,y+7,16,1,P.ink);r(x,y+15,16,1,P.ink);r(x+(ty%2?4:11),y,1,7,P.ink);r(x+(ty%2?11:4),y+8,1,7,P.ink);break;
 case '_':r(x,y,16,16,P.purple);r(x,y+7,16,1,P.ink);r(x,y+15,16,1,P.ink);r(x+h%13,y+2+h%4,2,1,P.gray);break;
 case 'x':r(x,y,16,16,P.purple);r(x+2,y+8,12,8,P.yellow);r(x+3,y+9,10,6,P.orange);break;
 case 'k':r(x,y,16,16,P.purple);r(x+2,y+4,12,11,P.orange);r(x+2,y+4,12,1,P.ink);r(x+2,y+9,12,1,P.ink);r(x+7,y+4,1,11,P.ink);break;
 case 'm':r(x,y,16,16,P.dgray);r(x+3,y+1,10,14,P.yellow);r(x+4,y+2,8,12,G.flags.wiped?P.cyan:P.lgray);if(G.flags.wiped){r(x+4,y+2,2,12,P.lgray);r(x+10,y+2,2,12,P.lgray);r(x+6+((T*3)|0)%3,y+3,1,4,P.white)}break;
 }}
function person(x,y,dir,f,c){ctx.globalAlpha=.3;r(x+3,y+14,10,2,P.ink);ctx.globalAlpha=1;const s=f?1:0;
 r(x+5,y+12,2,3-s,c.legs);r(x+9,y+12,2,2+s,c.legs);r(x+4,y+7,8,5,c.body);
 if(dir==='left'||dir==='right')r(x+7,y+8,2,3,c.skin);else{r(x+3,y+7+s,1,4,c.body);r(x+12,y+8-s,1,4,c.body)}
 r(x+4,y+1,8,6,c.skin);r(x+4,y,8,3,c.hair);
 if(dir==='down'){r(x+6,y+4,1,1,P.ink);r(x+9,y+4,1,1,P.ink)}
 else if(dir==='left'){r(x+5,y+4,1,1,P.ink);r(x+9,y+3,3,3,c.hair);if(c.pack)r(x+11,y+7,2,4,c.pack)}
 else if(dir==='right'){r(x+10,y+4,1,1,P.ink);r(x+4,y+3,3,3,c.hair);if(c.pack)r(x+3,y+7,2,4,c.pack)}
 else{r(x+4,y+3,8,3,c.hair);if(c.pack)r(x+5,y+7,6,4,c.pack)}}
function icon(n,x,y){
 if(n==='compass'){r(x+1,y+1,6,6,P.lgray);r(x+2,y+2,4,4,P.ink);r(x+3,y+2,1,2,P.red);r(x+4,y+4,1,2,P.white)}
 else if(n==='journal'){r(x+1,y,6,8,P.orange);r(x+1,y,1,8,P.purple);r(x+3,y+2,3,1,P.white);r(x+3,y+4,3,1,P.white)}
 else if(n==='boots'){r(x+2,y+1,3,5,P.purple);r(x+2,y+5,5,2,P.purple);r(x+2,y+7,5,1,P.lgray)}
 else if(n==='mirror'){r(x+2,y,4,5,P.yellow);r(x+3,y+1,2,3,P.cyan);r(x+3,y+5,2,3,P.yellow)}
 else if(n==='rope'){r(x+1,y+1,6,6,P.yellow);r(x+2,y+2,4,4,P.orange);r(x+3,y+3,2,2,P.ink);r(x+6,y+7,2,1,P.yellow)}
 else if(n==='lantern'){r(x+3,y,2,1,P.lgray);r(x+2,y+1,4,1,P.gray);r(x+2,y+2,4,5,P.yellow);r(x+3,y+3,2,3,P.orange);r(x+2,y+7,4,1,P.gray)}
 else if(n==='plank'){r(x-2,y+2,12,4,P.orange);r(x-2,y+2,12,1,P.yellow);r(x+2,y+2,1,4,P.purple);r(x+7,y+2,1,4,P.purple)}}
function drawEnt(e,x,y){
 if(ENT_ART[e.kind]){ENT_ART[e.kind](e,x,y);return}
 if(e.kind==='npc'){const dx=G.x-e.x*TS,dy=G.y-e.y*TS;let d='down';if(Math.hypot(dx,dy)<40)d=Math.abs(dx)>Math.abs(dy)?(dx<0?'left':'right'):(dy<0?'up':'down');person(x,y,d,0,e.col)}
 else if(e.kind==='item'){icon(e.icon,x+4,y+5);if(((T*3)|0)%3===0)r(x+12,y+3,1,1,P.white)}
 else if(e.kind==='sign'){r(x+7,y+8,2,7,P.purple);r(x+2,y+2,12,7,P.orange);r(x+2,y+2,12,1,P.yellow);r(x+4,y+4,8,1,P.purple);r(x+4,y+6,6,1,P.purple)}
 else if(e.kind==='cairn'){r(x+3,y+10,10,5,P.gray);r(x+5,y+6,6,4,P.lgray);r(x+6,y+3,4,3,P.gray);if(!G.found.includes('cairn')&&((T*4)|0)%2)r(x+8,y+8,1,1,P.white)}}
function render(){const m=MAPS[G.map],mw=m.w*TS,mh=m.h*TS;
 const cx=Math.round(mw<=VW?(mw-VW)/2:clamp(G.x+8-VW/2,0,mw-VW)),cy=Math.round(mh<=VH?(mh-VH)/2:clamp(G.y+8-VH/2,-40,mh-VH));
 r(0,0,VW,VH,P.ink);
 const x0=Math.floor(cx/TS),y0=Math.floor(cy/TS);
 for(let ty=y0;ty<=y0+14;ty++)for(let tx=x0;tx<=x0+16;tx++)drawTile(tileAt(G.map,tx,ty),tx*TS-cx,ty*TS-cy,tx,ty);
 const list=ENTS.filter(e=>entVisible(e)&&e.kind!=='spot').map(e=>({y:e.y*TS,e}));list.push({y:G.y,p:1});list.sort((a,b)=>a.y-b.y);
 const moving=keys.left||keys.right||keys.up||keys.down;
 for(const o of list){if(o.p){if(hurtT>0&&!S.calm&&((T*12)|0)%2)continue;const px=Math.round(G.x)-cx,py=Math.round(G.y)-cy,fr=moving&&!busy&&!UI.stack.length?((anim|0)%2):0;
   if(m.drawPlayer)m.drawPlayer(px,py,G.dir,fr);else person(px,py,G.dir,fr,C_PLAYER)}else drawEnt(o.e,o.e.x*TS-cx,o.e.y*TS-cy)}
 if(m.overlay)m.overlay(cx,cy);
 /* HUD strip: hearts, stamina, pack icons */
 ctx.globalAlpha=.86;r(0,0,VW,40,P.ink);ctx.globalAlpha=1;r(0,40,VW,1,P.dgray);
 for(let i=0;i<3;i++){const x=4+i*9,y=4,c=i<G.hp?P.red:P.dgray;r(x+1,y,2,1,c);r(x+4,y,2,1,c);r(x,y+1,7,2,c);r(x+1,y+3,5,1,c);r(x+2,y+4,3,1,c);r(x+3,y+5,1,1,c)}
 r(4,13,54,6,P.white);r(5,14,52,4,P.ink);r(5,14,Math.round(52*G.st/100),4,tired?P.orange:G.st<30?P.yellow:P.lgreen);
 if(!m.hideInv)G.inv.forEach((it,i)=>icon(it,64+i*11,12));
 if(m.hudExtra)m.hudExtra()}
function drawMenuBg(){r(0,0,VW,VH,P.navy);
 const mt=S.calm?0:T;for(let i=0;i<40;i++){const h=h2(i,7);if(S.calm||((mt*2+i)|0)%7)r(h%256,(h>>8)%110,1,1,P.lgray)}
 for(let x=0;x<256;x++){const y=(34+Math.abs(x-150)*.95+h2(x>>2,3)%4)|0;r(x,y,1,VH-y,P.gray);if(y<84)r(x,y,1,Math.min(84-y,10+h2(x>>1,5)%6),P.white);
  const y2=(112+Math.abs(x-52)*.7+h2(x>>2,9)%3)|0;r(x,y2,1,VH-y2,P.dgray);
  const y3=(186+Math.sin(x*.05)*8+h2(x>>1,11)%2)|0;r(x,y3,1,VH-y3,P.teal)}
 for(let i=0;i<34;i++){const x=(h2(i,1)%256+mt*8*(1+i%3))%256,y=(h2(i,2)%224+mt*14*(1+i%2))%224;r(x|0,y|0,1,1,P.white)}}
const ARROWS=['→','↘','↓','↙','←','↖','↑','↗'];
let hudCache=['',''];
function hud(){const o=objective();let arrow='';
 if(has('compass')&&o.at){const t=routeTo(o.at);const dx=t[1]*TS+8-(G.x+8),dy=t[2]*TS+8-(G.y+10);
  arrow=Math.hypot(dx,dy)<20?'◆ ':ARROWS[((Math.round(Math.atan2(dy,dx)/(Math.PI/4))%8)+8)%8]+' '}
 const a=arrow+MAPS[G.map].name,b=o.text;
 if(a!==hudCache[0]){hudCache[0]=a;$('hRegion').textContent=a}
 if(b!==hudCache[1]){hudCache[1]=b;$('hQuest').textContent=b}
 let p='';if(!busy&&!UI.stack.length){if(scene)p=scene.prompt||'';else if(!G.moved)p=TOUCH?'Move: arrow pad':'Move: WASD or arrow keys';else{const e=nearest();if(e)p=(TOUCH?'A: ':'E: ')+verbOf(e)}}
 const ph=p?'<span>'+p+'</span>':'';if(promptEl.innerHTML!==ph)promptEl.innerHTML=ph}
function toastTick(dt){if(toastCur){toastCur.t-=dt;if(toastCur.t<=0){toastCur=null;toastEl.innerHTML=''}}else if(toasts.length){toastCur={t:toasts.length>2?1.3:2};toastEl.innerHTML='<span>'+esc(toasts.shift())+'</span>'}}

/* ---------------- input ---------------- */
const KM={ArrowLeft:'left',a:'left',ArrowRight:'right',d:'right',ArrowUp:'up',w:'up',ArrowDown:'down',s:'down',Shift:'shift'};
function moveFocus(box,d){const b=[...box.querySelectorAll('button:not([disabled])')];if(!b.length)return;const i=b.indexOf(document.activeElement);b[(i+d+b.length)%b.length].focus()}
addEventListener('keydown',e=>{initAudio();
 const tg=e.target.tagName,typing=tg==='TEXTAREA'||tg==='INPUT';
 if(e.key==='Escape'){e.preventDefault();if(typing)e.target.blur();if(dlg||busy)return;
  if(scene&&!UI.stack.length){scene.quit();return}
  if(UI.stack.length>(mode==='menu'?1:0)){sfx('blip');pop()}else if(mode==='play'&&!UI.stack.length){sfx('blip');push(pauseView)}return}
 if(typing)return;
 const k=e.key.length===1?e.key.toLowerCase():e.key,up=k==='ArrowUp'||k==='w',down=k==='ArrowDown'||k==='s';
 if(dlg){if(dlg.opts){if(up||down){moveFocus(dlgOpts,up?-1:1);e.preventDefault()}else if(k==='e'&&!e.repeat){const a=document.activeElement;if(a&&dlgOpts.contains(a))a.click()}return}
  if(e.repeat)return;if(k==='e'||k===' '||k==='Enter'){e.preventDefault();advance()}return}
 if(UI.stack.length){if(up||down){moveFocus(panel,up?-1:1);e.preventDefault()}else if(k==='e'&&!e.repeat){const a=document.activeElement;if(a&&panel.contains(a)&&a.tagName==='BUTTON')a.click()}return}
 if(mode!=='play')return;
 if(scene){e.preventDefault();if(!e.repeat)scene.key(KM[k]||k);return}
 if(KM[k]){keys[KM[k]]=true;e.preventDefault();return}
 if(e.repeat||busy)return;
 if(k==='e'||k===' '){e.preventDefault();interact()}
 else if(k==='j'){if(has('journal'))push(journalView('today'));else toast('You do not have a journal yet.')}
 else if(k==='i')push(packView)});
addEventListener('keyup',e=>{const k=e.key.length===1?e.key.toLowerCase():e.key;if(KM[k])keys[KM[k]]=false});
addEventListener('blur',clearKeys);
addEventListener('pointerdown',initAudio);

/* gamepad: d-pad or left stick moves, A acts, B / Start pauses, X / RB / RT runs (and braces), Y opens the journal.
   Each button sends the same key events the keyboard does, so menus and dialogue work too. */
const PAD_BTN={0:'e',1:'Escape',9:'Escape',2:'Shift',5:'Shift',7:'Shift',3:'j',12:'ArrowUp',13:'ArrowDown',14:'ArrowLeft',15:'ArrowRight'};
let padHeld={};
function padTick(){const gp=typeof navigator!=='undefined'&&navigator.getGamepads?[...navigator.getGamepads()].find(p=>p&&p.connected):null;if(!gp){if(Object.keys(padHeld).length){for(const k in padHeld)sendKey('keyup',k);padHeld={}}return}
 const now={};for(const b in PAD_BTN){const v=gp.buttons[b];if(v&&(v.pressed||v.value>.5))now[PAD_BTN[b]]=1}
 const ax=gp.axes[0]||0,ay=gp.axes[1]||0;if(ax<-.5)now.ArrowLeft=1;if(ax>.5)now.ArrowRight=1;if(ay<-.5)now.ArrowUp=1;if(ay>.5)now.ArrowDown=1;
 for(const k in now)if(!padHeld[k]){initAudio();sendKey('keydown',k)}
 for(const k in padHeld)if(!now[k])sendKey('keyup',k);padHeld=now}
addEventListener('gamepadconnected',()=>toast('Gamepad connected. A: act, B: pause, X: run.'));

/* touch controls: each pad button sends the same key events the keyboard does */
const touchEl=$('touch');
const sendKey=(type,key)=>dispatchEvent(new KeyboardEvent(type,{key}));
if(TOUCH){touchEl.classList.remove('hidden');
 touchEl.querySelectorAll('[data-k]').forEach(b=>{const k=b.dataset.k,held=k.startsWith('Arrow');
  const up=()=>{if(!b.classList.contains('on'))return;b.classList.remove('on');if(held)sendKey('keyup',k)};
  b.addEventListener('pointerdown',e=>{e.preventDefault();initAudio();b.setPointerCapture&&b.setPointerCapture(e.pointerId);b.classList.add('on');
   if(k==='e'&&!dlg&&UI.stack.length){const a=document.activeElement;if(!(a&&a.tagName==='BUTTON'&&panel.contains(a))){const f=panel.querySelector('button:not([disabled])');if(f)f.focus()}}
   sendKey('keydown',k);if(!held)setTimeout(()=>b.classList.remove('on'),120)});
  ['pointerup','pointercancel','lostpointercapture'].forEach(t=>b.addEventListener(t,up))});
 const runBtn=$('tRun');runBtn.addEventListener('pointerdown',e=>{e.preventDefault();const on=!runBtn.classList.contains('on');runBtn.classList.toggle('on',on);sendKey(on?'keydown':'keyup','Shift')});
 addEventListener('blur',()=>{runBtn.classList.remove('on');touchEl.querySelectorAll('.on').forEach(b=>b.classList.remove('on'))})}
/* scale the stage to the visible viewport. Desktop keeps whole-number scales for crisp pixels;
   phones use the exact fit, since rounding down can shrink the game to a third of the screen. */
function fit(){const de=document.documentElement||{},W=Math.min(innerWidth,de.clientWidth||innerWidth),H=Math.min(innerHeight,de.clientHeight||innerHeight);
 const portrait=H>W,th=TOUCH&&portrait?Math.min(210,H*.4):0;
 touchEl.style.setProperty('--th',(TOUCH?(portrait?th:H):0)+'px');
 const availH=H-th,s=Math.min(W/VW,availH/VH);
 stage.style.setProperty('--s',TOUCH||s<1?s:Math.floor(s));stage.style.top=(availH/2)+'px'}
addEventListener('resize',fit);

/* ---------------- boot ---------------- */
let last=0;
function frame(ts){const dt=Math.min(.05,(ts-last)/1000||0);last=ts;T+=dt;musicTick();padTick();
 if(mode==='play'){const full=!!(scene&&scene.full&&!busy);if(hudEl.classList.contains('hidden')!==full)hudEl.classList.toggle('hidden',full);toastEl.style.visibility=full?'hidden':'';if(scene&&!busy&&!UI.stack.length){scene.update(dt);if(scene)scene.render();else render()}else{if(!busy&&!UI.stack.length)update(dt);render()}hud()}else drawMenuBg();
 dialogTick(dt);toastTick(dt);requestAnimationFrame(frame)}
checkWisdom(true);applySettings();
fit();UI.stack=[mainMenu];renderPanel();requestAnimationFrame(frame);
window.__summit={get G(){return G},get J(){return J},MAPS,ENTS,QUESTS,LEVELS,WISDOM,CHECKS,place,solid,tileAt,weather,get busy(){return busy},get mode(){return mode},get dlg(){return dlg}};
