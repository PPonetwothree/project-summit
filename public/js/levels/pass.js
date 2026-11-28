'use strict';
/* ============ LEVEL 3: THE CHARIOT PASS ============
   Book: the Introduction (the four functions of the mind, the chariot of the Katha Upanishad),
         Laws of Personality Development (ch. 2), The Power of Concentration (ch. 23).
   Idea: you ride; the body is the cart, buddhi (judgement and will) drives, manas (the mind) is the reins,
         the senses are the horses, and the world beside the road is what they want.
   Mechanic: drive a cart up the switchbacks. Each roadside lure pulls the cart toward it; hold the reins
         (Shift, or RUN on touch) to keep the horses on the road, which spends focus. Shrines teach manas,
         chitta and ahamkara; the Ledge of One Point is a concentration exercise (notice a thought, let it go). */

/* lures: one per sense. [id, sense, tile x, tile y] */
const LURES=[
 {id:'l_sight',sense:'sight',x:20,y:31,label:'glittering stones',
  line:'The horses swerve toward a bank of glittering stones. By the time you haul them back, the road is well behind you.'},
 {id:'l_hearing',sense:'hearing',x:27,y:29,label:'birdsong',
  line:'A bird is singing somewhere off the road, and the horses turn their heads to find it. So do you. The cart rolls to a stop in the grass.'},
 {id:'l_smell',sense:'smell',x:14,y:27,label:'cooking smoke',
  line:'Smoke from a roadside cook-pot. The horses follow their noses, and you follow the horses.'},
 {id:'l_taste',sense:'taste',x:6,y:21,label:'wild berries',
  line:'Wild berries. The horses are eating before you have decided anything at all.'},
 {id:'l_touch',sense:'touch',x:15,y:15,label:'warm spring',
  line:'Steam from a warm spring. The horses wade straight in. It is very pleasant. It is also not the road.'}];
const SENSE={sight:'eyes',hearing:'ears',smell:'nose',taste:'tongue',touch:'skin'};
/* bends of the road: driving past one saves your place */
const BENDS=[[15,36],[25,33],[25,25],[4,25],[4,17],[25,17],[25,9],[11,9],[11,4]];
/* balance: tests/playthrough.js drives the road holding the reins only near lures and must finish without a balk */
const PULL_R=64,PULL=110,REIN_HOLD=.12,FOCUS_DRAIN=18,FOCUS_REGEN=16;
let focus=100,reinT=0;

/* Y rock, q road, G stable gate (open while driving), e exit to the forest */
function buildPass(){const W=30,H=46,g=[];
 for(let y=0;y<H;y++){g[y]=[];for(let x=0;x<W;x++)g[y][x]='Y'}
 const R=(x0,y0,x1,y1,c)=>{for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)g[y][x]=c};
 const open=(x,y)=>{if(x>0&&y>0&&x<W-1&&y<H-1&&g[y][x]==='Y')g[y][x]=h2(x,y+300)%6===0?',':'.'};
 const road=(x0,y0,x1,y1)=>{for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){g[y][x]='q';for(let oy=-1;oy<=1;oy++)for(let ox=-1;ox<=1;ox++)open(x+ox,y+oy)}};
 road(14,32,16,38);road(14,32,26,34);road(24,24,26,34);road(3,24,26,26);road(3,16,5,26);road(3,16,26,18);road(24,8,26,18);road(10,8,26,10);road(10,3,12,10);
 for(let y=1;y<=3;y++)for(let x=7;x<=21;x++)open(x,y);
 for(let y=39;y<=44;y++)for(let x=6;x<=24;x++)open(x,y);
 R(9,40,12,40,'R');R(9,41,12,41,'H');
 R(1,38,28,38,'Y');R(14,38,16,38,'G');
 R(0,0,29,0,'Y');R(0,0,0,45,'Y');R(29,0,29,45,'Y');R(0,45,29,45,'Y');R(14,45,15,45,'e');R(8,0,9,0,'u');
 return {w:W,h:H,g,name:'THE CHARIOT PASS',sky:P.navy,exits:{up:[8,0],down:[14,45]},
  /* the gate opens for the cart, and for anyone walking back down from above; u: the path to the lake opens once the pass is done */
  swap:c=>c==='G'&&(G.flags.driving||G.flags.above)?'q':c==='u'&&!done('pass')?'Y':c,
  get speed(){return G.flags.driving?64:60},
  get noRun(){return !!G.flags.driving},
  onStep(c,f,dt){if(c==='e'){leavePass();return}
   if(c==='u'){if(enterLake())run(lakeIntro);return}
   if(G.y<37*TS)G.flags.above=1;else if(G.y>39*TS)G.flags.above=0;
   if(!G.flags.driving)return;
   if(f[1]<=3){G.flags.driving=0;clearKeys();toast('You leave the cart and the horses at the top of the pass.');saveGame();return}
   drive(dt)},
  onLoad(){focus=100},
  drawPlayer(x,y,dir,fr){if(G.flags.driving)drawCart(x,y,dir,fr);else person(x,y,dir,fr,C_PLAYER)},
  hudExtra(){if(!G.flags.driving)return;r(4,22,54,6,P.white);r(5,23,52,4,P.ink);r(5,23,Math.round(52*focus/100),4,keys.shift&&focus>0?P.cyan:P.lblue)}}}

/* ---------------- driving ---------------- */
function drive(dt){const px=G.x+8,py=G.y+10;let best=null,bd=1e9;
 for(const l of LURES){const d=Math.hypot(l.x*TS+8-px,l.y*TS+8-py);if(d<bd){bd=d;best=l}}
 for(const b of BENDS)if(Math.hypot(b[0]*TS+8-px,b[1]*TS+8-py)<20){const p=place(b[0],b[1]);G.cp={map:'pass',x:p.x,y:p.y}}
 if(best&&bd<PULL_R){
  if(!G.flags['felt_'+best.id]){G.flags['felt_'+best.id]=1;toast('Your horses smell '+best.label+'. Their '+SENSE[best.sense]+' pull the cart toward it.');toast(TOUCH?'Tap RUN to hold the reins.':'Hold Shift to tighten the reins.')}
  const reined=keys.shift&&focus>0;
  if(reined){focus=Math.max(0,focus-FOCUS_DRAIN*dt);reinT+=dt;if(reinT>1&&!G.flags.reined){G.flags.reined=1;saveGame()}}
  const k=PULL*(1-bd/PULL_R)*(reined?REIN_HOLD:1)*dt/bd;
  tryMove((best.x*TS+8-px)*k,(best.y*TS+8-py)*k);
  if(bd<12)run(()=>balk(best))}
 else{focus=Math.min(100,focus+FOCUS_REGEN*dt);reinT=0}}
async function balk(l){G.balks=(G.balks||0)+1;G.flags.balked=1;sfx('fall');
 await say(null,l.line);
 if(G.balks===1)await say(null,'None of these things is bad. A horse that wants water is a healthy horse. The trouble starts only when the horses choose the road.');
 await say(null,'You walk the cart back to the last bend.');
 G.x=G.cp.x;G.y=G.cp.y;focus=100;clearKeys();remember('On the pass, your horses pulled you toward '+l.label+'.');saveGame()}
function board(){G.flags.driving=1;const p=place(15,37);G.x=p.x;G.y=p.y;G.dir='up';G.cp={map:'pass',x:p.x,y:p.y};focus=100;clearKeys();saveGame()}

/* ---------------- scripts ---------------- */
async function passIntro(){ach('passIn');
 await say(null,'North of the clearing the trees give out, and the road climbs into bare rock in long switchbacks.');
 await say(null,'At the foot of the pass there is a stable. Someone is brushing down five horses.');
 startQuest('pass')}
function enterPass(){const p=place(15,43);G.map='pass';G.x=p.x;G.y=p.y;G.dir='up';G.flags.driving=0;G.flags.above=0;G.flags.passVisited=1;G.cp={map:'pass',x:p.x,y:p.y};clearKeys();tired=false;focus=100;saveGame();return !G.q.pass}
function leavePass(){const p=place(17,2);G.map='forest';G.x=p.x;G.y=p.y;G.dir='down';G.flags.driving=0;G.cp={map:'forest',x:p.x,y:p.y};clearKeys();resetWisps();toast('You walk back down into the clearing.');saveGame()}
async function ved(){const s=G.q.pass;
 if(!s){await say('Ved','Horses do not like the forest. Neither do I.');return}
 if(s.stage===0){
  await say('Ved','Going up? Then you will want the cart. Nobody walks the pass. It is longer than it looks.');
  await say('Ved','Five horses, one cart. The horses are the senses: eyes, ears, nose, tongue, skin. The reins are the mind. And the one holding the reins, the one who decides where to go, is the charioteer.');
  await say('Ved','There is an old story that puts it this way. You are the one riding. Your body is the cart. Your judgement is the driver. Your mind is the reins. Your senses are the horses, and the road is everything in the world they want.');
  await say('Ved','A driver who is wide awake, with horses that are trained, gets where they are going. A driver who has fallen asleep, with wild horses, ends up in a ditch.');
  await say('Ved','Up the pass there are things by the road that each horse wants. When one starts to pull, '+(TOUCH?'tap RUN':'hold Shift')+' to tighten the reins. That spends focus, the blue bar. Focus comes back on a clear stretch of road.');
  await say('Ved','Do not spend it all on nothing. Tighten when the pull starts, not after you are in the berries.');
  give('reins');setStage('pass',1);board();return}
 if(G.flags.driving){await say('Ved','Up the road. The horses know the way. Mostly.');return}
 const c=await choose('Ved: "'+(done('pass')?'The horses are calmer with you than with most. Another run?':'Ready to take the cart up?')+'"',['Take the reins.','Not yet.']);
 if(c===0){if(!has('reins'))give('reins');board()}}
async function manasShrine(){const s=G.q.pass;
 if(s.stage>1){await say(null,'The stone of many roads. It is still talking quietly to itself about which one is best.');return}
 await say(null,'A stone carved with three roads, each splitting into three more. As you look at it, it starts to talk, in a voice a lot like your own.');
 const voices=['"Left is shorter. But shorter roads are steeper. Right is gentler, but what if it washes out? And what about the middle one?"',
  '"What if left is shorter but you tire halfway? What if right is gentle but takes all day? What would Maren choose? What would Oru say about it?"',
  '"And then again, the middle road might be best. Unless it is not. Have you thought about the weather?"'];
 let i=0,c=2;while(c===2&&i<voices.length){await say(null,voices[i]);c=await choose('Which road?',['The left one.','The right one.','Think it over a bit more.']);i++}
 if(c===2)await say(null,'The stone could go on all day. It has, probably, for centuries.');
 await say(null,'When you finally choose, the stone goes quiet. It is very good at options. It is no good at all at choosing.');
 await say(null,'That is manas: the part of the mind that weighs, imagines and lays out the roads. Choosing one, and holding to it, is buddhi, the judgement and will. The charioteer. You.');
 await say(null,'Both carved roads lead to the same place, as it happens. The real road goes on up the pass.');
 remember(i>1?'At the stone of many roads, you thought it over '+i+' times before choosing.':'At the stone of many roads, you chose quickly.');
 bump('awareness');setStage('pass',2)}
async function chittaWell(){const s=G.q.pass;
 if(s.stage<2){await say(null,'A deep well with a stone lip. Something about it makes you want to come back later.');return}
 if(s.stage>2){await say(null,'The Well of Impressions. If you lean over it, it starts to give things back. You let it rest.');return}
 await say(null,'A well with a worn stone lip, very deep. When you lean over it, it does not echo your voice. It gives back things you did.');
 const lines=G.mem.slice(-3);
 if(G.falls)lines.unshift('You fell from the North Wall '+(G.falls>1?G.falls+' times':'once')+', and came back.');
 if(!lines.length)lines.push('You mended a bridge, plank by plank.','You walked into an empty house alone.');
 for(const l of lines.slice(-3))await say('The well',l);
 await say(null,'Nothing you did is lost. It all went down here, and all of it shapes how you meet the next thing.');
 const c=await choose('What do you make of it?',['Then I should be careful what I put in.','Can I change what is already down there?']);
 await say(null,c===0?'That is the right worry. Every act and every thought leaves an impression. Character is what they add up to.':'Not by digging. By adding: new impressions, again and again, until they outweigh the old ones. The lake further up the mountain is about exactly that.');
 await say(null,'That store of impressions is chitta, the memory of the mind. Manas weighs the options it offers, buddhi decides, and the impressions decide a great deal more than we think.');
 bump('awareness');setStage('pass',3);startQuest('ledge')}
async function ledgeSpot(){if(!G.q.ledge){await say(null,'A flat rock out over the drop, worn smooth by people sitting. Not yet.');return}
 if(done('ledge')){const c=await choose('The Ledge of One Point. Sit again for a while?',['Sit.','Move on.']);if(c===0)startLedge();return}
 await say(null,'A flat rock juts out over the drop, worn smooth by people sitting. In the middle, a stub of candle in a clay cup.');
 await say(null,'You light it from your lantern and sit. Almost at once, thoughts start drifting in from every side.');
 await say(null,'You do not have to fight them. Notice one, let it go, come back to the flame. '+(TOUCH?'Tap the arrow pointing toward a thought':'Press the arrow key pointing toward a thought')+' to notice it and let it go. Esc stands you up again.');
 startLedge()}
async function ahamkaraSeat(){const s=G.q.pass;
 if(done('pass')){await say(null,'The stone seat, facing down the pass. WHO IS RIDING? You know the old answer now.');return}
 if(s.stage<4){await say(null,'A stone seat facing back down the pass. You feel you should sit here last.');return}
 await say(null,'The last shrine is a plain stone seat facing back down the pass. Carved into it: WHO IS RIDING?');
 const c=await choose('Who is riding?',['I am the cart.','I am the horses.','I am the driver.','I am the one who rides.']);
 await say(null,['The cart is the body. It carried you up the mountain. It is not you.','The horses are the senses. Strong, useful, and not you.','Closer. The driver is your judgement, buddhi. Even that is something you use.','That is how the old story has it.'][c]);
 await say(null,'In the old picture, the one who rides is the true "I". The feeling that says "I am tired, I am clever, I am a failure" is ahamkara: it claims whatever the cart and horses happen to be doing.');
 await say(null,'The better you know who is really riding, the less a bad stretch of road can shake you.');
 remember('At the top of the pass, asked who was riding, you said: "'+['the cart','the horses','the driver','the one who rides'][c]+'".');
 bump('humility');ach('passTop');completeQuest('pass');
 await say(null,'Behind the seat, a narrow path climbs north toward water you can hear but not yet see. Ila, by the seat, has a few questions if you want them first.');saveGame()}
async function ila(){
 if(!done('pass')){await say('Ila','Sit on the seat first. Then we can talk.');return}
 if(!G.checks.pass){const c=await choose('Ila: "You drove the whole pass. Shall we see what came up with you? Four questions."',['Go on.','Later.']);if(c===0){await runCheck('pass');return}}
 await say('Ila','From up here you can see every bend of the road you drove. It looks simpler from above. Most things do.')}

/* ---------------- the Ledge of One Point: notice a thought, let it go, return ---------------- */
const THOUGHTS=['lunch?','that message','what if...','a noise','itchy nose','locked door?','that song','tomorrow','am I right?','phone buzz','so bored','who said it'];
const DIRV={left:[-1,0],right:[1,0],up:[0,-1],down:[0,1]};
function startLedge(){scene={flame:20,b:[],t:0,next:1.2,missed:0,noticed:0,
 prompt:TOUCH?'Arrow toward a thought: notice it, let it go':'Arrow key toward a thought: notice it, let it go',
 update(dt){this.t+=dt;this.flame=Math.min(100,this.flame+dt*5.5);this.next-=dt;
  if(this.next<=0){const d=Object.keys(DIRV)[(Math.random()*4)|0];this.b.push({d,dist:104,label:THOUGHTS[(Math.random()*THOUGHTS.length)|0],sp:22+Math.min(18,this.t*.9)});this.next=Math.max(.75,1.7-this.t*.05)}
  for(const b of this.b)b.dist-=b.sp*dt;
  const n=this.b.filter(b=>b.dist<16).length;if(n){this.flame=Math.max(0,this.flame-16*n);this.missed+=n;sfx('fall');this.b=this.b.filter(b=>b.dist>=16)}
  if(this.flame>=100)endLedge(true,this)},
 key(k){if(!DIRV[k])return;const c=this.b.filter(b=>b.d===k).sort((a,b)=>a.dist-b.dist)[0];
  if(c){this.b.splice(this.b.indexOf(c),1);this.noticed++;sfx('blip')}else this.flame=Math.max(0,this.flame-3)},
 quit(){endLedge(false,this)},
 render(){r(0,0,VW,VH,P.ink);for(let i=0;i<30;i++){const h=h2(i,77);if(((T*2+i)|0)%9)r(h%256,(h>>8)%120,1,1,P.lgray)}
  r(40,150,176,40,P.dgray);r(56,146,144,6,P.gray);
  const cx=128,cy=118,h=6+this.flame*.22,w=4+this.flame*.03,fl=Math.sin(T*9)*1.5*(1-this.flame/110);
  r(cx-4,cy+8,8,10,P.white);r(cx-6,cy+17,12,3,P.purple);
  r((cx-w/2+fl)|0,(cy+8-h)|0,w|0,h|0,P.orange);r((cx-w/4+fl)|0,(cy+8-h*.6)|0,Math.max(1,w/2)|0,(h*.6)|0,P.yellow);
  r(48,198,160,6,P.white);r(49,199,158,4,P.ink);r(49,199,(158*this.flame/100)|0,4,P.yellow);
  ctx.font='bold 8px "Courier New",monospace';ctx.textAlign='center';ctx.textBaseline='middle';
  for(const b of this.b){const v=DIRV[b.d],x=cx+v[0]*b.dist,y=cy+v[1]*b.dist*.8,tw=b.label.length*5+8;
   r((x-tw/2)|0,(y-6)|0,tw,12,P.lgray);r((x-tw/2+1)|0,(y-5)|0,tw-2,10,P.dgray);ctx.fillStyle=P.white;ctx.fillText(b.label,x,y+1)}
  ctx.textAlign='left';ctx.textBaseline='alphabetic'}}}
function endLedge(win,sc){scene=null;clearKeys();
 if(!win){toast('You stand up. The ledge will be here.');return}
 run(async()=>{await say(null,'The flame burns straight up. For a while there was only the flame. Then you noticed that, and then that went too.');
  if(!done('ledge')){await say(null,'Holding the mind on one thing, and letting go of whatever pulls it away: that is the whole skill. Concentration and detachment, trained together. The rest is practice.');
   remember('At the Ledge of One Point, you noticed '+sc.noticed+' thoughts and let them go.');completeQuest('ledge');setStage('pass',4)}
  else await say(null,'You noticed '+sc.noticed+' thoughts this time, and let every one of them go.');saveGame()})}

/* ---------------- art ---------------- */
function drawCart(x,y,dir,f){const b=f?1:0,H=(hx,hy,w,h)=>{r(hx,hy,w,h,P.orange);r(hx,hy,w,1,P.yellow);r(hx+(w>2?1:0),hy+h-1,1,1,P.ink)};
 if(dir==='up'){for(let i=0;i<3;i++)H(x+1+i*5,y-7+b,4,6);for(let i=0;i<2;i++)H(x+3+i*6,y-13-b,4,5);r(x+7,y-1,2,6,P.purple)}
 else if(dir==='down'){r(x+7,y+14,2,4,P.purple);for(let i=0;i<3;i++)H(x+1+i*5,y+17-b,4,6);for(let i=0;i<2;i++)H(x+3+i*6,y+23+b,4,5)}
 else if(dir==='left'){r(x-2,y+9,4,2,P.purple);for(let i=0;i<3;i++)H(x-8+b,y+3+i*4,6,3);for(let i=0;i<2;i++)H(x-14-b,y+5+i*4,5,3)}
 else{r(x+14,y+9,4,2,P.purple);for(let i=0;i<3;i++)H(x+18-b,y+3+i*4,6,3);for(let i=0;i<2;i++)H(x+25+b,y+5+i*4,5,3)}
 ctx.globalAlpha=.3;r(x+1,y+14,14,2,P.ink);ctx.globalAlpha=1;
 r(x+2,y+5,12,10,P.purple);r(x+3,y+6,10,8,P.orange);r(x+1,y+7,1,6,P.ink);r(x+14,y+7,1,6,P.ink);
 r(x+6,y+5,4,4,C_PLAYER.skin);r(x+6,y+4,4,2,C_PLAYER.hair);r(x+5,y+9,6,3,C_PLAYER.body)}
function drawLure(e,x,y){const fl=((T*4)|0)%2;
 if(e.sense==='sight'){r(x+2,y+10,12,5,P.gray);r(x+4,y+7,8,4,P.lgray);r(x+4+fl*4,y+8,2,1,P.cyan);r(x+9-fl*3,y+11,1,1,P.yellow);r(x+6,y+9,1,1,P.white)}
 else if(e.sense==='hearing'){r(x+7,y+6,2,9,P.purple);r(x+3,y+4,10,3,P.green);r(x+5,y+3,4,2,P.yellow);r(x+8,y+3,1,1,P.ink);if(fl){r(x+12,y,1,4,P.white);r(x+13,y,2,1,P.white)}}
 else if(e.sense==='smell'){r(x+3,y+10,10,5,P.dgray);r(x+4,y+9,8,2,P.gray);r(x+5,y+13,6,1,P.red);r(x+6+fl,y+4-fl,2,3,P.lgray);r(x+9-fl,y+1+fl,2,3,P.lgray)}
 else if(e.sense==='taste'){r(x+2,y+5,12,10,P.green);r(x+4,y+3,8,3,P.green);for(let i=0;i<6;i++)r(x+3+(h2(i,9)%10),y+5+(h2(i,8)%8),2,2,P.red)}
 else{r(x+2,y+8,12,7,P.lblue);r(x+3,y+9,10,5,P.blue);r(x+4+fl*2,y+2,1,5,P.white);r(x+9-fl,y+3,1,4,P.white)}}

defineLevel({id:'pass',name:'The Chariot Pass',
 maps:{pass:buildPass()},
 travel:{label:'The Chariot Pass, by the stable',reached:()=>!!G.flags.passVisited,go:()=>{if(enterPass())run(passIntro)}},
 solid:'YG',
 tiles:{
  Y:(x,y,tx,ty,h)=>{r(x,y,16,16,P.gray);r(x+h%10,y+(h>>3)%10,5,3,P.dgray);r(x+(h>>6)%11,y+(h>>9)%11,3,2,P.lgray);if(ty===0){r(x,y,16,6,P.white);r(x+h%8,y+6,5,2,P.white)}},
  q:(x,y,tx,ty,h)=>{r(x,y,16,16,P.lgray);r(x+h%12,y+(h>>4)%12,4,3,P.gray);r(x+(h>>8)%12,y+(h>>12)%12,3,2,P.gray);r(x+(h>>16)%14,y+(h>>20)%14,1,1,P.white)},
  u:(x,y,tx,ty,h)=>{r(x,y,16,16,P.lgray);r(x+h%12,y+(h>>4)%12,4,3,P.gray);r(x+7,y+6,2,7,P.white);r(x+5,y+8,6,1,P.white);r(x+6,y+7,4,1,P.white)},
  G:(x,y,tx,ty,h)=>{r(x,y,16,16,P.lgray);r(x,y+5,16,2,P.purple);r(x,y+10,16,2,P.purple);r(x+2,y+3,2,11,P.orange);r(x+12,y+3,2,11,P.orange)}},
 entArt:{lure:drawLure,
  shrine:(e,x,y)=>{r(x+3,y+4,10,11,P.lgray);r(x+2,y+14,12,2,P.gray);r(x+5,y+6,6,1,P.gray);r(x+5,y+9,6,1,P.gray);r(x+5,y+12,4,1,P.gray);if(e.id==='manas'){r(x+4,y+2,8,2,P.lgray);r(x+7,y+6,1,7,P.dgray)}},
  well:(e,x,y)=>{r(x+2,y+6,12,9,P.gray);r(x+4,y+8,8,5,P.ink);r(x+2,y+6,12,2,P.lgray);r(x+6,y+10,1,1,((T*2)|0)%2?P.cyan:P.navy)},
  ledge:(e,x,y)=>{r(x+1,y+9,14,6,P.dgray);r(x+2,y+8,12,2,P.gray);r(x+7,y+5,2,4,P.white);if(((T*6)|0)%2)r(x+7,y+3,2,2,P.orange);else r(x+7,y+2,2,3,P.yellow)},
  seat:(e,x,y)=>{r(x+2,y+9,12,6,P.lgray);r(x+2,y+3,12,7,P.gray);r(x+3,y+4,10,1,P.lgray);r(x+1,y+14,14,2,P.dgray)},
  cart:(e,x,y)=>{if(G.flags.driving)return;drawCart(x,y,'left',0)}},
 items:{reins:{name:'Reins',use:(TOUCH?'Tap RUN':'Hold Shift')+' while driving to keep the horses on the road. Spends focus.',means:'The mind (manas), held by judgement (buddhi).'}},
 ach:{passIn:'Reached the Chariot Pass',passTop:'Drove the Chariot Pass'},
 quests:[
  {id:'pass',title:'The Chariot Pass',attr:'discipline',facet:'head',
   stages:[{text:'Find the charioteer at the stable, at the foot of the pass.',at:['pass',15,41]},
    {text:'Drive up the switchbacks to the Stone of Many Roads.',at:['pass',2,24]},
    {text:'Drive on to the Well of Impressions.',at:['pass',27,17]},
    {text:'Sit at the Ledge of One Point and steady the flame.',at:['pass',9,10]},
    {text:'Reach the stone seat at the top of the pass.',at:['pass',17,2]}],
   lesson:'The horses are not the enemy. A sleeping driver is.',
   real:{attr:'discipline',task:'Eat one meal today with no screen in front of you. Notice what each sense is doing: what you see, hear, smell, taste and feel.',prompts:['Which sense pulled your attention away most often?','What did you notice that you usually miss?']}},
  {id:'ledge',title:'The Ledge of One Point',attr:'awareness',facet:'head',
   stages:[{text:'Steady the flame at the Ledge of One Point.',at:['pass',9,10]}],
   lesson:'Notice the thought, let it go, come back. That is the whole practice.',
   real:{attr:'discipline',task:'Choose one task. Put your phone in another room and work on it for 20 minutes. Each time your attention wanders, notice where it went and come back, without scolding yourself.',prompts:['Where did your attention go most often?','How did it feel to come back without scolding yourself?']}}],
 ents:[
  {id:'ved',map:'pass',x:15,y:41,kind:'npc',verb:'Talk',col:{hair:P.dgray,skin:P.orange,body:P.navy,legs:P.purple},act:ved},
  {id:'cartPark',map:'pass',x:18,y:41,kind:'cart',solid:true},
  {id:'signPass',map:'pass',x:13,y:40,kind:'sign',verb:'Read',act:()=>say(null,'THE CHARIOT PASS. Carts only. Keep the horses on the road.')},
  ...LURES.map(l=>Object.assign({map:'pass',kind:'lure'},l)),
  {id:'manas',map:'pass',x:2,y:24,kind:'shrine',solid:true,verb:'Look',act:manasShrine},
  {id:'chitta',map:'pass',x:27,y:17,kind:'well',solid:true,verb:'Look in',act:chittaWell},
  {id:'ledgeSpot',map:'pass',x:9,y:10,kind:'ledge',solid:true,verb:'Sit',act:ledgeSpot},
  {id:'seat',map:'pass',x:17,y:2,kind:'seat',solid:true,verb:'Sit',act:ahamkaraSeat},
  {id:'ila',map:'pass',x:14,y:2,kind:'npc',verb:'Talk',col:{hair:P.lgray,skin:P.yellow,body:P.teal,legs:P.dgray},act:ila},
  {id:'signLake',map:'pass',x:10,y:1,kind:'sign',verb:'Read',act:()=>say(null,done('pass')?'North: THE LAKE OF IMPRESSIONS.':'North: THE LAKE OF IMPRESSIONS. Sit on the seat before you go.')}],
 hint(){if(done('pass')&&done('ledge')&&!G.q.lake)return {text:'Take the path north from the top of the pass to the Lake of Impressions.',at:['pass',8,0]};return null},
 wisdom:[
  {id:'chariot',title:'The Chariot',facet:'head',by:"From the book's introduction",chapter:'Introduction, after the Katha Upanishad',ref:'quote: CW vi, 30',unlock:()=>G.q.pass&&G.q.pass.stage>=1,
   idea:'An ancient picture of a person: you are the one riding, the body is the chariot, buddhi (judgement and will) is the charioteer, the mind is the reins, and the five senses are the horses. With an alert driver and trained horses, the chariot arrives. With a sleeping driver and wild horses, it crashes. Vivekananda pointed out how rarely we really hold the reins.',
   quote:'We who cannot for a moment govern our own minds',
   where:'Ved handed you the reins of a cart with five horses, one for each sense.'},
  {id:'senses',title:'The Mind Gets Pulled',facet:'heart',chapter:'The Power of Concentration',ref:'CW vi, 37-39',unlock:()=>!!G.flags.balked||(G.q.pass&&G.q.pass.stage>=2),
   idea:'Something we like grabs our attention and holds it as long as it wants: a song, a picture, a smell. Vivekananda said the trouble is not that the mind concentrates, but that the object is in charge instead of us. The senses are not bad. They just should not choose the road.',
   quote:'we do not control the mind; it controls us.',
   where:'Each roadside lure pulled the cart toward it, and the horses went if you let the reins go slack.'},
  {id:'manas',title:'Manas Weighs, Buddhi Decides',facet:'head',by:"From the book's introduction",chapter:'Introduction: the four functions of the mind',unlock:()=>G.q.pass&&G.q.pass.stage>=2,
   idea:'The book describes one mind doing four jobs. Manas weighs options, imagines and considers. Buddhi judges, decides and holds to the decision: it is also where will-power lives, which is why it matters most for growth. Manas without buddhi goes round in circles.',
   where:'The Stone of Many Roads kept listing options and what-ifs until you chose.'},
  {id:'chitta',title:'The Store of Impressions',facet:'head',by:"From the book's introduction",chapter:'Introduction: the four functions of the mind',unlock:()=>G.q.pass&&G.q.pass.stage>=3,
   idea:'Chitta is the storehouse of the mind: every action and thought leaves an impression there, mostly below awareness. The sum of those impressions is your character. The past shaped the present, and what you think and do now shapes what you will be.',
   where:'The Well of Impressions gave back choices you made earlier in the climb.'},
  {id:'root',title:'Catch It at the Root',facet:'hand',chapter:'Laws of Personality Development',ref:'CW ii, 16-17',unlock:()=>!!G.flags.reined,
   idea:'Vivekananda said personality grows by laws, like any science, and that the real power is in the fine things, not the coarse ones: thought drives nerves, nerves drive muscles. We usually notice a thought only once it has become an action, like a bubble we see only when it bursts at the surface. Catch it early and it is easy to steer.',
   quote:'it is the fine that is really the seat of power.',
   where:'Tightening the reins as a pull began was easy. Hauling the horses out of the berries was not.'},
  {id:'focus',title:'Concentration and Letting Go',facet:'head',chapter:'The Power of Concentration',ref:'CW vi, 37-39',unlock:()=>done('ledge'),
   idea:'He called concentration the very core of education: all knowledge comes from focusing the mind. But he added a warning. Train detachment alongside it, the power to unhook the mind from something at will, because most suffering comes from not being able to let go.',
   quote:'To me the very essence of education is concentration of mind, not the collecting of facts.',
   where:'At the Ledge of One Point, the flame grew while you noticed each thought and let it go.'},
  {id:'ahamkara',title:'Who Is Riding?',facet:'heart',by:"From the book's introduction",chapter:'Introduction: the four functions of the mind',unlock:()=>done('pass'),
   idea:'Ahamkara is the sense of "I" that claims everything the body and mind do: I am tired, I am clever, I am a failure. While that "I" is tied to the untrained body and mind, every event can knock us about. The more the mind is trained, the more a person finds a steadier "I" underneath, and the less any one day can shake them.',
   where:'The stone seat at the top asked who was riding: the cart, the horses, the driver, or you.'}],
 check:{who:'Ila',
  intro:'Four questions. Take your time. The view is not going anywhere.',
  outro:'Good. You drove the pass, and you know who was driving. That is rarer than you would think.',
  qs:[
   {q:'In the old chariot picture, who is the charioteer?',opts:['The senses.','Buddhi: the part that judges and decides.','The body.'],a:1,
    why:'Yes. Judgement holds the reins. When it is awake, the horses go where it decides.',
    no:['The senses are the horses. Strong, and not the ones who should steer.',null,'The body is the chariot itself. It carries, it does not steer.']},
   {q:'What does manas do?',opts:['Weighs options and imagines what might happen.','Stores every impression.','Makes the final decision.'],a:0,
    why:'That is it. The Stone of Many Roads was manas, talking.',
    no:[null,'That is chitta, the well.','That is buddhi. Manas lays out the roads; buddhi picks one.']},
   {q:'At the ledge, a thought drifted in. What was the practice?',opts:['Fight it until it goes away.','Follow it and see where it leads.','Notice it, let it go, and come back.'],a:2,
    why:'Yes. Concentration and detachment, trained together.',
    no:['Fighting is still giving it your attention.','Then the thought holds your mind, instead of you holding it.',null]},
   {q:'Why did tightening the reins early work better than late?',opts:['The horses were tired by then.','A pull is easiest to steer at the root, before it becomes a swerve.','It did not matter when.'],a:1,
    why:'Yes. The power is in the fine things. Catch a thought before it becomes an action.',
    no:['They were not tired, only hungry.',null,'Try telling that to the berry bush.']}]}
});
