'use strict';
/* ============ LEVEL 6: RIDGE OF THE IDEAL ============
   Book: Hold On to the Ideal (ch. 22), Pleasure Is Not the Goal (ch. 5), What Is Ethics (ch. 21),
         Develop the Sense of Equality (ch. 24).
   Idea: take up one ideal and hold it; failures are natural and teach, so try once more, a thousand times if
         need be; pleasure is not the goal; the heart of ethics is "not I, but thou"; meet others as equals.
   Mechanics: WIND on the narrow ridge: a gust is announced, then pushes you sideways; hold Shift (RUN on touch)
         to brace. Pushed over the edge, you slide back to the last cairn and leave a stake marked with what
         went wrong, so the next try is easier. A COMFORT HUT: rest is good; lingering is not. A ROPE TEAM: Tova
         has a twisted ankle; the Step above her hut can only be climbed by two people holding the rope for each other. */

const RH=64,ridgeX=y=>Math.round(12+5*Math.sin(y/6.5));
/* rows: foot 56-62, wind 46-55, hut 42-45, wind 39-41, Tova 33-38, below the Step 29-32, Step 28, high cairn 23-27, wind 7-22, top 1-6 */
const PLATEAUS=[[56,62,8],[42,45,4],[33,38,4],[23,27,3],[1,6,7]];
const WINDY=y=>(y>=46&&y<=55)||(y>=39&&y<=41)||(y>=7&&y<=22);
const STEP_Y=28,CAIRNS=[58,44,35,25],TOVA_HOME=[ridgeX(36)-2,36];
/* a gust out-pushes walking speed (60), so steering into it is not enough: brace */
const GUST={warn:.9,blow:1.2,calm:1.2},GUST_PUSH=75;
let wind={phase:'calm',t:0,dir:1,n:0},tova={x:0,y:0,trail:[]};

/* O drop (step off it and you fall), P ridge rock, Q the Step (needs the rope team), i path down to the terraces */
function buildRidge(){const W=24,H=RH,g=[];
 for(let y=0;y<H;y++){g[y]=[];for(let x=0;x<W;x++)g[y][x]='O'}
 for(let y=1;y<H-1;y++){const c=ridgeX(y),pl=PLATEAUS.find(p=>y>=p[0]&&y<=p[1]),hw=pl?pl[2]:1;
  for(let x=Math.max(1,c-hw);x<=Math.min(W-2,c+hw);x++)g[y][x]='P'}
 for(let x=ridgeX(STEP_Y)-1;x<=ridgeX(STEP_Y)+1;x++)g[STEP_Y][x]='Q';
 for(let x=0;x<W;x++)g[H-1][x]='Y';g[H-1][ridgeX(H-2)]='i';g[H-1][ridgeX(H-2)+1]='i';
 for(const x of [ridgeX(1)-1,ridgeX(1)])g[0][x]='N';
 return {w:W,h:H,g,name:'RIDGE OF THE IDEAL',sky:P.navy,exits:{up:[ridgeX(1),0],down:[ridgeX(H-2),H-1]},
  /* the Step opens for a rope team (Tova close behind), and stays open once you have both climbed it */
  swap:c=>c==='Q'&&(G.flags.stepDone||(G.flags.roped&&tovaNear(48)))?'P':c==='N'&&!done('ridge')?'M':c,
  get speed(){if(braced())return 0;if(G.flags.roped&&!G.flags.tovaTop&&tovaDist()>56)return 34;return 60},
  onLoad(){resetWind();resetTova()},
  onStep(c,f,dt){if(c==='i'){leaveRidge();return}
   if(c==='N'){if(enterSummit())run(summitIntro);return}
   if(c==='O'){fallOff();return}
   for(let i=0;i<CAIRNS.length;i++){const y=CAIRNS[i];if(Math.abs(f[1]-y)<=1&&!G.flags['rc'+i]){G.flags['rc'+i]=1;toast('You reach a cairn. If you fall, you will slide back to here.');saveGame()}
    if(Math.abs(f[1]-y)<=1){const p=place(ridgeX(y),y);G.cp={map:'ridge',x:p.x,y:p.y}}}
   if(f[1]===STEP_Y-1&&G.flags.roped&&!G.flags.stepDone){run(stepClimb);return}
   if(f[1]<=6&&!done('ridge')&&G.flags.stepDone){run(ridgeTop);return}
   windTick(dt,f);tovaTick(dt);markerHints(f)},
  overlay(cx,cy){drawWind();drawMarkers(cx,cy)},
  drawPlayer(x,y,dir,fr){person(x,y,dir,braced()?0:fr,C_PLAYER);if(braced()){r(x+2,y+15,12,1,P.lgray)}if(G.flags.roped&&!G.flags.tovaTop){const tx=tova.x-G.x,ty=tova.y-G.y;if(Math.hypot(tx,ty)<120){ctx.globalAlpha=.8;for(let i=1;i<8;i++)r((x+8+tx*i/8)|0,(y+9+ty*i/8+Math.sin(i/8*Math.PI)*(tovaDist()>56?0:4))|0,1,1,P.yellow);ctx.globalAlpha=1}}},
  hudExtra(){if(G.ideal){ctx.fillStyle=P.lgray;ctx.font='bold 7px "Courier New",monospace';ctx.fillText('IDEAL: '+IDEALS[G.ideal].short,64,32)}}}}

/* ---------------- wind ---------------- */
const braced=()=>!!keys.shift&&wind.phase!=='calm'&&MAPS.ridge&&G.map==='ridge';
function resetWind(){wind={phase:'calm',t:0,dir:1,n:0}}
/* the wind keeps its own rhythm over the whole ridge; it only reaches you on the exposed stretches */
function windTick(dt,f){const exposed=WINDY(f[1]);wind.t+=dt;
 if(wind.phase==='calm'&&wind.t>=GUST.calm+(h2(wind.n,9)%5)*.12){wind.phase='warn';wind.t=0;wind.n++;wind.dir=h2(wind.n,4)%2?1:-1;
  if(exposed){if(!G.flags.windTold){G.flags.windTold=1;toast('The wind is rising! '+(TOUCH?'Hold RUN':'Hold Shift')+' to brace.')}else toast('Wind from the '+(wind.dir>0?'west':'east')+'!');sfx('blip')}}
 else if(wind.phase==='warn'&&wind.t>=GUST.warn){wind.phase='blow';wind.t=0}
 else if(wind.phase==='blow'){if(exposed&&!braced())tryMove(wind.dir*GUST_PUSH*dt,0);if(wind.t>=GUST.blow){wind.phase='calm';wind.t=0}}}
function drawWind(){if(wind.phase==='calm'||G.map!=='ridge'||!WINDY(feet()[1]))return;const n=wind.phase==='blow'?26:8;ctx.globalAlpha=wind.phase==='blow'?.75:.45;
 /* reduced motion: still streaks with arrowheads show the gust's direction without movement */
 for(let i=0;i<n;i++){const h=h2(i,31),len=10+h%18,y=40+(h>>5)%180,sp=wind.phase==='blow'?320:160,x=S.calm?(h%236):((wind.dir>0?1:-1)*(T*sp+h%300)%300+300)%300-20;r(x|0,y,len,1,P.white);if(S.calm){const hx=wind.dir>0?x+len-2:x;r(hx|0,y-1,2,1,P.white);r(hx|0,y+1,2,1,P.white)}}ctx.globalAlpha=1}

/* ---------------- falls leave markers ---------------- */
function fallOff(){const f=feet(),why=wind.phase==='blow'?'a gust from the '+(wind.dir>0?'west':'east')+' pushed you while you were not braced':'you stepped too close to the edge';
 G.ridgeFalls=(G.ridgeFalls||0)+1;G.marks=G.marks||[];G.marks.push({x:f[0],y:f[1],why});if(G.marks.length>20)G.marks.shift();
 sfx('fall');G.x=G.cp.x;G.y=G.cp.y;G.dir='up';G.st=Math.max(40,G.st);clearKeys();resetWind();resetTova();saveGame();
 const first=G.ridgeFalls===1;
 run(async()=>{await say(null,'The ridge drops away under your feet. You skid down the scree in a shower of stones, and fetch up, bruised but whole, at the last cairn.');
  if(first){await say(null,'Where you went over, you leave a stake with a strip of cloth on it. Next time you pass, it will tell you what happened: '+why+'.');
   await say(null,'Falling is not the end of anything here. It is how the ridge teaches.')}
  else await say(null,'Another stake for the ridge: '+why+'. '+(G.ideal?'You think of what you came up here for: '+IDEALS[G.ideal].text.toLowerCase()+' You get up.':'You get up.'));
  remember('On the ridge, you fell: '+why+'.')})}
let hinted={};
function markerHints(f){for(const m of G.marks||[]){const k=m.x+','+m.y;if(Math.abs(m.y-f[1])<=2&&!hinted[k]){hinted[k]=1;toast('Your stake: '+m.why+'.')}}}
function drawMarkers(cx,cy){for(const m of G.marks||[]){const x=m.x*TS-cx+6,y=m.y*TS-cy+2;r(x+1,y+2,1,10,P.lgray);r(x+2,y+2,5,3,P.red);if(((T*3)|0)%2)r(x+7,y+3,2,1,P.red)}}

/* ---------------- the rope team ---------------- */
const tovaDist=()=>Math.hypot(tova.x-G.x,tova.y-G.y),tovaNear=d=>tovaDist()<d;
function resetTova(){if(G.flags.roped&&!G.flags.tovaTop){tova.x=G.x;tova.y=G.y+20;tova.trail=[]}else{const p=place(TOVA_HOME[0],TOVA_HOME[1]);tova.x=p.x;tova.y=p.y;tova.trail=[]}}
function tovaTick(dt){if(!G.flags.roped||G.flags.tovaTop)return;
 const last=tova.trail[tova.trail.length-1]||{x:tova.x,y:tova.y};if(Math.hypot(G.x-last.x,G.y-last.y)>6)tova.trail.push({x:G.x,y:G.y});
 while(tova.trail.length){const t=tova.trail[0],d=Math.hypot(t.x-tova.x,t.y-tova.y);if(tovaDist()<20)break;
  const step=Math.min(d,40*dt);if(d<1){tova.trail.shift();continue}tova.x+=(t.x-tova.x)/d*step;tova.y+=(t.y-tova.y)/d*step;break}}
const EQUAL_OPTS=['"You poor thing. Do not worry, I will look after you."','"Keep up, or I will have to leave you behind."','"We go together. At the Step you hold the rope for me, and I hold it for you."','"You should have been more careful."'];
async function tovaTalk(){const s=G.q.rope;
 if(G.flags.tovaTop){
  if(!G.checks.ridge){const c=await choose('Tova: "We made it. Five questions, climber to climber? I have been saving them."',['Go on.','Later.']);if(c===0){await runCheck('ridge');return}}
  await say('Tova','From here you can see the summit. Not far now. We will both get there, I think.');return}
 if(G.flags.roped){await say('Tova',tovaDist()>56?'Slow down! The rope is tight.':'Right behind you. Mind the wind.');return}
 if(!s){startQuest('rope')}
 await say('Tova','Twisted my ankle on the scree. I can walk, slowly. But the Step is above us, and nobody climbs the Step alone. It is a two-person climb: one braces and holds the rope while the other goes up.');
 const c=await choose('What do you say to Tova?',EQUAL_OPTS);
 if(c!==2){await say(null,['Pity puts you above her and her below you. She does not need rescuing; she needs a partner.','Leaving her means leaving yourself stuck too. Nobody climbs the Step alone.','','Blame changes nothing about the ankle, or the Step.'][c]);
  await say('Tova','I will manage on my own, then. Somehow.');return}
 G.flags.roped=1;resetTova();setStage('rope',1);remember('On the ridge, you roped up with Tova, as equals.');
 await say('Tova','Deal. I am slow, so do not race. If the rope goes tight, wait for me.');
 await say(null,'You tie on. The rope runs between you, through the thin air.');saveGame()}
async function stepClimb(){G.flags.stepDone=1;sfx('fix');
 await say(null,'The Step is a wall of rock twice your height. Tova wedges herself into a crack, braces, and pays out the rope while you haul yourself up.');
 await say(null,'At the top you turn, brace in your turn, and take her weight while she climbs, wincing on the bad ankle.');
 await say('Tova','You held me. I held you. Funny: helping you up felt exactly like helping myself up.');
 setStage('rope',2);if(G.q.ridge&&G.q.ridge.stage<2)setStage('ridge',2);saveGame()}
async function ridgeTop(){
 await say(null,'The ridge flattens out into a little stony plateau. The wind drops. Ahead, much closer than it has ever been, is the summit.');
 if(G.flags.roped){G.flags.tovaTop=1;const p=place(ridgeX(4)+2,4);tova.x=p.x;tova.y=p.y;await say('Tova','We did it. Both of us. I would have sat in that hut until the snow came.');completeQuest('rope')}
 ach('ridgeTop');completeQuest('ridge');
 await say(null,(G.ridgeFalls?'You fell '+G.ridgeFalls+(G.ridgeFalls>1?' times':' time')+' on the way, and came back each time. ':'')+'A narrow path of snow leads on, north, to the summit. Tova has a few questions if you want them.');saveGame()}

/* ---------------- the ideal, and the warm hut ---------------- */
const IDEALS={useful:{short:'BE USEFUL',text:'To be useful to others.'},strong:{short:'BE STEADY',text:'To grow strong and steady.'},clear:{short:'SEE CLEARLY',text:'To see things as they really are.'},free:{short:'BE FREE',text:'To be free inside.'}};
async function ansel(){const s=G.q.ridge;
 if(!s){await say('Ansel','The ridge is open to anyone who wants it badly enough.');return}
 if(s.stage===0){
  await say('Ansel','You want the ridge? It is narrow, and the wind comes in gusts. When you hear it rising, brace yourself and let it pass. '+(TOUCH?'Hold RUN':'Hold Shift')+'.');
  await say('Ansel','You will fall. Everyone falls. When you do, you slide back to the last cairn, and you leave a stake where you went over. Your stakes will teach you the ridge.');
  await say('Ansel','One more thing. Nobody gets up this ridge by wanting ten things. Pick one ideal, and hold on to it.');
  const keys_=Object.keys(IDEALS),c=await choose('What is your ideal?',keys_.map(k=>IDEALS[k].text));
  G.ideal=keys_[c];remember('At the foot of the ridge, you chose your ideal: "'+IDEALS[G.ideal].text+'"');
  await say('Ansel','"'+IDEALS[G.ideal].text+'" Good. Think of it, dream of it, carry it in every step. When you fall, it is what gets you up.');
  setStage('ridge',1);saveGame();return}
 await say('Ansel',G.ridgeFalls?'I saw a few of your stakes up there. Good. That means you were climbing.':'Mind the wind. Brace, and let it pass.')}
async function hut(){
 await say('Jory','Come in out of the wind! Fire\'s lit. There is soup, blankets, and I know a great many songs.');
 const c=await choose('The hut is very warm.',['Rest until you are warm, then go on.','Stay. It is so comfortable here.']);
 if(c===0){G.hp=3;G.st=100;tired=false;G.flags.hutRested=1;await say(null,'You eat, warm your hands, and go out again while your legs are still loose. The rest did its job.');remember('At the warm hut, you rested and went on.');saveGame();return}
 await say('Jory','That\'s the spirit. Another bowl? And a song, a long one, with a chorus.');
 const d=await choose('Another hour passes, very pleasantly.',['Go on now.','Stay a little longer.']);
 if(d===0){G.st=100;G.flags.hutRested=1;await say(null,'You go back out. It is harder to leave than it was to come in.');saveGame();return}
 await say(null,'And another. The fire is just as warm, but somehow it has stopped feeling like anything much. Your legs have gone stiff. The ridge is still out there, exactly where it was.');
 G.st=35;G.flags.hutRested=1;G.flags.lingered=1;await say(null,'Comfort was good for an hour. It was never what you came for.');remember('At the warm hut, you stayed far too long.');saveGame()}

/* ---------------- arriving and leaving ---------------- */
async function ridgeIntro(){ach('ridgeIn');
 await say(null,'Above the last terrace, the mountain narrows to a single ridge of bare rock, with nothing on either side but air.');
 await say(null,'A warden sits on a boulder at the foot of it, watching the wind.');
 startQuest('ridge')}
function enterRidge(){const y=RH-4,p=place(ridgeX(y),y);G.map='ridge';G.x=p.x;G.y=p.y;G.dir='up';G.flags.ridgeVisited=1;G.flags.carry=0;G.cp={map:'ridge',x:p.x,y:p.y};clearKeys();tired=false;hinted={};resetWind();resetTova();saveGame();return !G.q.ridge}
function leaveRidge(){const p=place(16,4);G.map='terraces';G.x=p.x;G.y=p.y;G.dir='down';G.cp={map:'terraces',x:p.x,y:p.y};clearKeys();toast('You walk back down to the terraces.');saveGame()}

defineLevel({id:'ridge',name:'Ridge of the Ideal',
 maps:{ridge:buildRidge()},
 travel:{label:'Ridge of the Ideal, the foot of the ridge',reached:()=>!!G.flags.ridgeVisited,go:()=>{if(enterRidge())run(ridgeIntro)}},
 solid:'Q',
 tiles:{
  O:(x,y,tx,ty,h)=>{r(x,y,16,16,P.navy);if(h%5===0)r(x+((h>>3)+((T*6)|0))%16,y+(h>>8)%14,5,1,P.blue);const up=MAPS.ridge.g[ty-1];if(up&&(up[tx]==='P'||up[tx]==='Q')){r(x,y,16,5,P.dgray);r(x,y+5,16,1,P.ink)}},
  P:(x,y,tx,ty,h)=>{r(x,y,16,16,P.gray);r(x+h%10,y+(h>>3)%10,5,3,P.lgray);r(x+(h>>6)%11,y+(h>>9)%11,3,2,P.dgray);if(WINDY(ty)&&h%4===0)r(x+(h>>12)%14,y+(h>>15)%14,1,1,P.white)},
  Q:(x,y,tx,ty,h)=>{r(x,y,16,16,P.dgray);r(x,y,16,3,P.lgray);r(x+3,y+5,2,9,P.ink);r(x+10,y+7,2,7,P.ink)},
  N:(x,y,tx,ty,h)=>{r(x,y,16,16,P.white);r(x+h%12,y+(h>>4)%12,2,1,P.lgray);r(x+7,y+6,2,7,P.gray);r(x+5,y+7,6,1,P.gray);r(x+6,y+6,4,1,P.gray)},
  i:(x,y,tx,ty,h)=>{r(x,y,16,16,P.gray);r(x+7,y+3,2,6,P.white);r(x+5,y+7,6,1,P.white);r(x+6,y+8,4,1,P.white)}},
 entArt:{
  hutHouse:(e,x,y)=>{r(x-8,y+2,32,4,P.red);r(x-6,y,28,2,P.red);r(x-6,y+6,28,10,P.purple);r(x+3,y+9,6,7,P.ink);r(x-3,y+8,4,3,P.yellow);r(x+13,y+8,4,3,P.yellow);if(((T*4)|0)%2)r(x+14,y-4,2,3,P.lgray)},
  rcairn:(e,x,y)=>{r(x+3,y+10,10,5,P.gray);r(x+5,y+6,6,4,P.lgray);r(x+6,y+3,4,3,P.gray);r(x+7,y+1,2,2,P.white)},
  tova:(e,x,y)=>person(x,y,G.flags.roped&&!G.flags.tovaTop?G.dir:'down',0,{hair:P.orange,skin:P.yellow,body:P.lblue,legs:P.navy,pack:P.red})},
 ach:{ridgeIn:'Reached the Ridge of the Ideal',ridgeTop:'Crossed the Ridge of the Ideal'},
 quests:[
  {id:'ridge',title:'The Ridge of the Ideal',attr:'resilience',facet:'head',
   stages:[{text:'Talk to Ansel, the warden at the foot of the ridge.',at:['ridge',ridgeX(59)+3,59]},
    {text:'Climb the ridge to the halfway hut, and on up to the Step.',at:()=>G.flags.rc2?['ridge',ridgeX(STEP_Y),STEP_Y]:['ridge',TOVA_HOME[0],TOVA_HOME[1]],prog:()=>CAIRNS.filter((c,i)=>G.flags['rc'+i]).length+'/'+CAIRNS.length+' cairns'},
    {text:'Climb from the Step to the top of the ridge.',at:['ridge',ridgeX(4),4]}],
   lesson:'Hold the ideal; fall; get up; hold it again.',
   real:{attr:'resilience',task:'Write your ideal in one sentence and put it where you will see it every morning this week. Each time you slip, write one line about what happened, then try again.',prompts:['What is your ideal?','What did your slips teach you?']}},
  {id:'rope',title:'The Rope Team',attr:'humility',facet:'heart',
   stages:[{text:'Find a way up the Step with Tova.',at:()=>G.flags.roped?['ridge',ridgeX(STEP_Y),STEP_Y]:['ridge',TOVA_HOME[0],TOVA_HOME[1]]},
    {text:'Climb the Step together: Tova must be close behind you.',at:['ridge',ridgeX(STEP_Y),STEP_Y]},
    {text:'Reach the top of the ridge together.',at:['ridge',ridgeX(4),4]}],
   lesson:'In helping you, I help myself.',
   real:{attr:'humility',task:'This week, ask someone for help with one thing, and help them with another. Notice that neither makes either of you smaller.',prompts:['What did you ask for, and what did you give?','Was asking or giving harder?']}}],
 ents:[
  {id:'ansel',map:'ridge',x:ridgeX(59)+3,y:59,kind:'npc',verb:'Talk',col:{hair:P.lgray,skin:P.orange,body:P.navy,legs:P.dgray},act:ansel},
  {id:'hut',map:'ridge',x:ridgeX(44)+3,y:43,kind:'hutHouse',solid:true,verb:'Go in',act:hut},
  {id:'jory',map:'ridge',x:ridgeX(44)-2,y:44,kind:'npc',verb:'Talk',col:{hair:P.red,skin:P.yellow,body:P.orange,legs:P.purple},act:hut},
  ...CAIRNS.map((y,i)=>({id:'rc'+i,map:'ridge',x:ridgeX(y)+(i%2?-2:2),y,kind:'rcairn',solid:true})),
  {id:'tova',map:'ridge',get x(){return tova.x/TS},get y(){return (tova.y+2)/TS},kind:'tova',verb:'Talk',act:tovaTalk},
  {id:'signSummit',map:'ridge',x:ridgeX(3)-3,y:3,kind:'sign',verb:'Read',act:()=>say(null,'THE SUMMIT. Straight on, up the snow.')}],
 hint(){if(done('ridge')&&!G.q.free)return {text:'The summit is in sight. Take the snow path at the north end of the ridge.',at:['ridge',ridgeX(1),0]};return null},
 wisdom:[
  {id:'oneidea',title:'Take Up One Idea',facet:'head',chapter:'Hold On to the Ideal',ref:'CW i, 177',unlock:()=>!!G.ideal,
   idea:'Vivekananda said the first great step is a real desire for an ideal, and then to fill your mind with it: think it, dream it, live on it, and leave other ideas alone. Scattered wanting produces talk. One idea, held, produces a life.',
   quote:'Take up one idea. Make that one idea your life',
   where:'Ansel asked you to choose one ideal before you set foot on the ridge.'},
  {id:'mistakes',title:'Bless Your Mistakes',facet:'head',chapter:'Hold On to the Ideal',ref:'CW v, 252-53',unlock:()=>(G.ridgeFalls||0)>=1,
   idea:'Would you be who you are today without your mistakes? He asked people not to brood over them but to bless them, because they have been teachers in disguise. Someone with an ideal will make a thousand mistakes; someone without one will make fifty thousand.',
   quote:'Bless your mistakes, then. They have been angels unawares.',
   where:'Every fall on the ridge left a stake that told you, next time, what had gone wrong.'},
  {id:'thousand',title:'A Thousand Times',facet:'hand',chapter:'Hold On to the Ideal',ref:'CW ii, 152-53',unlock:()=>done('ridge'),
   idea:'Failures are natural, he said; they are part of what makes life worth living. A cow never tells a lie, but it is only a cow. Hold the ideal, slip, and hold it again, and take your time: there is plenty of road ahead.',
   quote:'if you fail a thousand times, make the attempt once more.',
   where:'You crossed the ridge, however many times the wind put you back at a cairn.'},
  {id:'pleasure',title:'Pleasure Is Not the Goal',facet:'heart',chapter:'Pleasure Is Not the Goal',ref:'CW i, 27',unlock:()=>!!G.flags.hutRested,
   idea:'Pleasure and comfort come to an end, so they cannot be the point. The point is to learn and grow, and both pleasure and pain teach. He noticed that in most great lives it was hardship, more than ease, that brought out the inner fire.',
   quote:'Pleasure is not the goal of man, but knowledge.',
   where:'The warm hut was good for an hour. Stay longer and the comfort stopped being comfort.'},
  {id:'equal',title:'Do Not Pity: Be Equals',facet:'heart',chapter:'Develop the Sense of Equality',ref:'CW viii, 18',unlock:()=>!!G.flags.roped,
   idea:'Pity quietly says "I am above you". Vivekananda asked people to look on everyone as an equal, and never to think "I am good and you are bad, and I am trying to save you". Everyone already has the same strengths inside them.',
   quote:'Look upon all as your equal',
   where:'Tova did not need rescuing. She needed a partner for the Step.'},
  {id:'thou',title:'Not I, but Thou',facet:'heart',chapter:'What Is Ethics',ref:'CW vi, 5-6',unlock:()=>!!G.flags.stepDone,
   idea:'Every ethical teaching, he said, comes down to one idea: be unselfish, "not I, but thou". And the reason underneath is that we are not really separate. Hurting another is hurting yourself; helping another is helping yourself.',
   quote:'in hurting you I hurt myself, and in helping you I help myself',
   where:'At the Step, Tova held the rope for you, and then you held it for her.'},
  {id:'virtue',title:'What Is Virtue?',facet:'hand',chapter:'What Is Ethics',ref:'CW v, 419',unlock:()=>done('rope'),
   idea:'He gave a plain list. Doing good to others is virtue; injuring others is sin. Strength is virtue; weakness and cowardice are sin. Loving others is virtue; hating them is sin. Faith in yourself is virtue; doubt is sin. Scriptures, he said, are only different ways of getting there.',
   quote:'Doing good to others is virtue (Dharma); injuring others is sin.',
   where:'You and Tova reached the top of the ridge together.'}],
 check:{who:'Tova',
  intro:'Five questions. Climber to climber.',
  outro:'Good answers. I would rope up with you again.',
  qs:[
   {q:'What did Vivekananda advise after failing many times?',opts:['Stop, and choose an easier ideal.','Hold the ideal, and try once more, even after a thousand failures.','Hide the failures so nobody sees.'],a:1,
    why:'Yes. Every stake on the ridge was one more try.',
    no:['He said the opposite: hold the same ideal, and go again.',null,'He said bless them. Hidden mistakes cannot teach you anything.']},
   {q:'What did he say about mistakes?',opts:['Never make any.','Bless them: they have been teachers in disguise.','Brood over them until you are sure.'],a:1,
    why:'That is it. Angels unawares.',
    no:['Only a wall never makes mistakes. He wanted climbers, not walls.',null,'Brooding is looking back. He said: go on, do not look back.']},
   {q:'Is pleasure the goal?',opts:['Yes, if you have earned it.','No. Growth and knowledge are, and pleasure and pain both teach.','No. Pain is the goal.'],a:1,
    why:'Yes. The hut was good, and it was never the point.',
    no:['Earned or not, it comes to an end.',null,'Pain is not the goal either. Both are teachers.']},
   {q:'How did you best help Tova?',opts:['By pitying her.','By leaving her to manage.','As equals, each holding the rope for the other.'],a:2,
    why:'Yes. Neither of us climbed the Step alone.',
    no:['Pity puts one person above the other. He asked for equality.','Then neither of us would have got up the Step.',null]},
   {q:'What did he call the centre of all ethics?',opts:['Not I, but thou.','Look after yourself first.','Be cleverer than others.'],a:0,
    why:'Yes. In helping you I help myself.',
    no:[null,'That is the "me and mine" he said we have to grow past.','Cleverness without unselfishness misses the point, he said.']}]}
});
