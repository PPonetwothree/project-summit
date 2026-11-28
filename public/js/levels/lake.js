'use strict';
/* ============ LEVEL 4: LAKE OF IMPRESSIONS ============
   Book: How to Change Our Character (ch. 6), Influence of Thought (ch. 7),
         Control Your Negative Emotions (ch. 8), Change Yourself First (ch. 9).
   Idea: every act ripples across the mind like a wave across a lake and leaves an impression (samskara);
         impressions add up to habits, and habits to character, so repeated good habits remake it.
         Four attitudes keep the mind calm: friendship toward the happy, compassion toward the suffering,
         gladness toward the good, indifference toward the wicked. Change yourself and the world you see changes.
   Mechanics: HABIT GROOVES: every meadow tile you walk wears in (trail, path, road; roads are faster) and
         slowly grows back if left alone. An old deep rut leads into the marsh; wear a road of your own to the ferry.
         FOUR VILLAGERS: meet each with the attitude that fits; every right meeting calms the lake's storm. */

const LAKE_C=[22,10,12,6],ISLE_C=[22,9.5,3.2,1.8],MARSH_C=[23,21,4.5,2.2];
const inEll=(x,y,e)=>((x-e[0])/e[2])**2+((y-e[1])/e[3])**2<=1;
const VILLAGE=[10,24],LANDING=[35,10];
const RUT=[[12,23],[13,23],[14,22],[15,22],[16,22],[17,21],[18,21],[19,21],[20,20]];
/* habit wear: trail 2+, path 4+ (the road quest needs path all the way), road 7+ (faster). Unwalked tiles lose 1 every WEAR_DECAY seconds. */
const W_TRAIL=2,W_PATH=4,W_ROAD=7,W_MAX=12,WEAR_DECAY=25;
let wearTouch={},lastTile='',decayT=0;
const wkey=(x,y)=>x+','+y;
const wearAt=(x,y)=>(G.wear&&G.wear[wkey(x,y)])||0;

/* z meadow (wears in), B marsh (slow), d path back down to the pass, plus valley tiles for houses and trees */
function buildLake(){const W=40,H=32,g=[];
 for(let y=0;y<H;y++){g[y]=[];for(let x=0;x<W;x++)g[y][x]='z'}
 const R=(x0,y0,x1,y1,c)=>{for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)g[y][x]=c};
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(inEll(x,y,LAKE_C))g[y][x]='W';if(inEll(x,y,ISLE_C))g[y][x]=',';if(inEll(x,y,MARSH_C))g[y][x]='B'}
 const house=(x,y)=>{R(x,y,x+3,y+1,'r');R(x,y+2,x+3,y+2,'#');g[y+2][x+1]='o'};
 house(3,17);house(8,16);house(3,24);
 /* scattered trees, kept clear of people, the rut, the shore paths and the landing */
 const keep=[[7,21],[15,17],[29,15],[17,28],[10,24],[36,9],[35,10],[20,29],[6,3],[7,3],...RUT];
 for(let y=3;y<H-1;y++)for(let x=1;x<W-1;x++)if(g[y][x]==='z'&&h2(x+500,y)%13===0&&!keep.some(k=>Math.abs(k[0]-x)<=1&&Math.abs(k[1]-y)<=1))g[y][x]='T';
 R(0,0,39,2,'Y');R(0,0,0,31,'Y');R(39,0,39,31,'Y');R(0,31,39,31,'Y');R(20,31,21,31,'d');R(6,2,7,2,'y');
 return {w:W,h:H,g,name:'LAKE OF IMPRESSIONS',sky:P.navy,exits:{up:[6,2],down:[20,31]},
  /* y: the track up to the terraces opens once the lake is stilled */
  swap:c=>c==='y'&&!done('lake')?'Y':c,
  get speed(){const f=feet(),c=tileAt('lake',f[0],f[1]);if(c==='B')return 26;const w=wearAt(f[0],f[1]);return w>=W_ROAD?80:w>=W_PATH?70:60},
  onLoad(){wearTouch={};lastTile='';initWear()},
  onStep(c,f,dt){if(c==='d'){leaveLake();return}
   if(c==='y'){if(enterTerraces())run(terracesIntro);return}
   const k=wkey(f[0],f[1]);
   if(k!==lastTile){lastTile=k;if(c==='z'){G.wear[k]=Math.min(W_MAX,wearAt(f[0],f[1])+1);wearTouch[k]=T}
    if(c==='B'&&!G.flags.marsh){G.flags.marsh=1;toast('The marsh sucks at your boots. The old rut led straight here.');saveGame()}
    if(Math.abs(f[0]-LANDING[0])<=2&&Math.abs(f[1]-LANDING[1])<=2)checkRoad()}
   /* grass grows back: each tile left alone for WEAR_DECAY seconds loses one level (loaded tiles start their clock now) */
   decayT+=dt;if(decayT>=1){decayT=0;for(const key in G.wear){if(wearTouch[key]===undefined){wearTouch[key]=T;continue}
    if(T-wearTouch[key]>WEAR_DECAY){G.wear[key]--;wearTouch[key]=T;if(G.wear[key]<=0)delete G.wear[key]}}}},
  overlay(cx,cy){const s=storm();if(!s)return;
   for(let ty=Math.floor(cy/TS);ty<=Math.floor(cy/TS)+14;ty++)for(let tx=Math.floor(cx/TS);tx<=Math.floor(cx/TS)+16;tx++){if(tileAt('lake',tx,ty)!=='W')continue;
    for(let i=0;i<s;i++){const h=h2(tx*7+i,ty*3),ph=(T*(1.5+s*.4)+h%10)%4;if(ph<1.6)r(tx*TS-cx+h%12,ty*TS-cy+(h>>5)%13,3+(ph*2|0),1,P.white)}}}}}
function initWear(){if(!G.wear)G.wear={};if(!G.flags.rutLaid){G.flags.rutLaid=1;RUT.forEach(([x,y])=>{G.wear[wkey(x,y)]=9;for(const [dx,dy] of [[0,1],[1,0]])if(tileAt('lake',x+dx,y+dy)==='z')G.wear[wkey(x+dx,y+dy)]=6})}}
/* does a path (wear >= W_PATH) run unbroken from the village to the landing? */
function roadHolds(){const near=(x,y,p)=>Math.max(Math.abs(x-p[0]),Math.abs(y-p[1]))<=3,seen=new Set(),q=[];
 for(const key in G.wear){const [x,y]=key.split(',').map(Number);if(G.wear[key]>=W_PATH&&near(x,y,VILLAGE)){q.push([x,y]);seen.add(key)}}
 while(q.length){const [x,y]=q.pop();if(near(x,y,LANDING))return true;
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const k=wkey(x+dx,y+dy);if(!seen.has(k)&&tileAt('lake',x+dx,y+dy)==='z'&&wearAt(x+dx,y+dy)>=W_PATH){seen.add(k);q.push([x+dx,y+dy])}}}
 return false}
let roadToastT=-99;
function checkRoad(){const s=G.q.groove;if(!s||s.stage>0)return;
 if(roadHolds()){setStage('groove',1);sfx('quest');toast('Your path holds, unbroken, all the way from the village.');toast('Tell Moss.')}
 else if(T-roadToastT>8){roadToastT=T;toast('Looking back, your trail fades in places. Walk it again.')}}

/* ---------------- the four villagers ---------------- */
/* each is met with one of four attitudes (Yoga Sutra 1.33, as Vivekananda taught it):
   happy -> friendship, suffering -> compassion, good -> gladness, wicked -> indifference */
const MEET={
 wren:{who:'Wren',state:'happy',attr:'humility',
  open:'My bread won at the fair! Three years I have been trying. Three years!',
  opts:['Congratulations, Wren. Three years! You earned it.','The judges must have been in a good mood.','Good for some, I suppose.','Shame about all the bakers who lost.'],right:0,
  yes:'Her happiness costs you nothing. Meeting it with friendship, instead of measuring yourself against it, keeps your own water calm.',
  no:[null,'There it is: a small wave of envy. It went out from you, and it sits in you afterward. Her bread is just as good.','Coldness is a wave too, only a quieter one. Her joy did not take anything from you.','Turning her good news into sadness helps nobody. She is happy: be friendly to that.'],
  after:'I gave Tam a loaf this morning. It seemed the thing to do.'},
 tam:{who:'Tam',state:'suffering',attr:'humility',
  open:'The storm took my boat. Forty years I fished from that boat.',
  opts:['You should have tied it up better.','Cheer up, it is only a boat!','That is a heavy thing to lose. Can I sit with you a while?','(Say nothing and walk on.)'],right:2,
  yes:'You do not have to fix his grief to meet it well. Compassion is just staying with someone in it.',
  no:['True or not, it lands like a stone on someone already sinking. Suffering asks for compassion, not a verdict.','Hurrying him out of his sadness is for your comfort, not his.','Walking past keeps your day tidy and his heavier. Suffering asks for compassion.',null],
  after:'Juni has me sanding planks for the jetty. Keeps my hands busy. Someone sat with me, the other day. It helped.'},
 juni:{who:'Juni',state:'good',attr:'courage',
  open:'Fixing the old jetty. Nobody asked me to. It just needed doing.',
  opts:['What are you really getting out of it?','I am glad someone is doing it. Folk will be glad of it.','Must be nice to have so much free time.','You missed a bit, there.'],right:1,
  yes:'Gladness at someone else\'s goodness is rarer than it sounds. Suspicion and resentment come quicker. You chose the better wave.',
  no:['Suspicion about someone doing good is a wave that comes back on you. Be glad of goodness where you find it.',null,'Resentment wears the disguise of a joke. Her goodness takes nothing from you: be glad of it.','Finding fault is easy. Seeing the good, and being glad of it, is the practice.'],
  after:'Tam is helping now. And Wren brought bread for the workers. It is getting to be a proper jetty.'},
 crake:{who:'Crake',state:'wicked',attr:'resilience',
  open:'Cracked pot? Not my problem, you bought it. Climbers. Soft as butter, the lot of you.',
  opts:['You are a rotten cheat, and everyone knows it.','Ha. You are right, climbers are soft.','Please, I will do anything if you will just be nice.','(Let it pass. Do not argue, do not take it in, and walk on.)'],right:3,
  yes:'Indifference here does not mean not caring. It means not letting his meanness set the tone of your mind. Every wave of hatred you sent back would have been a loss to you.',
  no:['Anger rushed out of you like a wave toward him. It changed nothing in Crake, and it rocked your own water.','Joining in with cruelty to keep the peace is not peace. Let his words pass without taking them up.','Begging him to change hands him the reins of your mind. Let it pass.',null],
  after:'... Huh. You did not bite. Fine. Here, the pot is on me. Do not tell anyone.'}};
const calmCount=()=>Object.keys(MEET).filter(k=>G.flags['att_'+k]===1).length;
const storm=()=>4-calmCount();
function nextVillager(){for(const id of Object.keys(MEET))if(G.flags['att_'+id]!==1){const e=ENTS.find(x=>x.id===id);return ['lake',e.x,e.y]}return null}
/* minds tuned alike: once two villagers have been met well, their kindness spreads to each other, and they mention it */
function meet(id){return async()=>{const m=MEET[id],s=G.q.lake;
 if(G.flags['att_'+id]===1){await say(m.who,m.after);if(id!=='crake'&&calmCount()>=2&&!G.flags.ripple){G.flags.ripple=1;saveGame()}return}
 if(!s||s.stage<1){await say(m.who,m.open);return}
 await say(m.who,m.open);
 const c=await choose('How do you meet '+m.who+'?',m.opts);
 if(c===m.right){G.flags['att_'+id]=1;bump(m.attr);sfx('fix');await say(null,m.yes);
  remember('At the lake, you met '+m.who+' ('+m.state+') with: "'+m.opts[c].replace(/[()]/g,'')+'"');
  const n=calmCount();toast('The lake settles a little. ('+n+'/4)');
  if(n>=4){setStage('lake',2);sfx('quest');await say(null,'Out on the lake, the last of the waves lie down. The water goes flat as glass, all the way to the island.')}}
 else{await say(null,m.no[c]);await say(null,'The wind picks up a little on the lake. You can talk to '+m.who+' again when you are ready.')}
 saveGame()}}

/* ---------------- scripts ---------------- */
async function lakeIntro(){ach('lakeIn');
 await say(null,'Over the last rise, a high lake spreads out under the peaks, with a village on its shore and an island in the middle.');
 await say(null,'The water is rough, though there is hardly any wind.');
 startQuest('lake')}
function enterLake(){const p=place(20,29);G.map='lake';G.x=p.x;G.y=p.y;G.dir='up';G.flags.lakeVisited=1;G.flags.driving=0;G.cp={map:'lake',x:p.x,y:p.y};clearKeys();tired=false;wearTouch={};lastTile='';initWear();saveGame();return !G.q.lake}
function leaveLake(){const p=place(8,1);G.map='pass';G.x=p.x;G.y=p.y+4;G.dir='down';G.flags.driving=0;G.flags.above=1;G.cp={map:'pass',x:p.x,y:p.y+4};clearKeys();toast('You walk back down to the top of the pass.');saveGame()}
async function moss(){const L=G.q.lake,R=G.q.groove;
 if(!L){await say('Moss','Rough water today.');return}
 if(L.stage===0){
  await say('Moss','Welcome to the lake. Rough today. It always is when folk are stirred up. The water here takes after the people.');
  await say('Moss','Thing about this place: every step leaves a mark. Walk somewhere once and you can barely see it. Walk it every day and it becomes a road. Leave a road alone long enough and the grass takes it back.');
  await say('Moss','See that deep rut running off north-east? Everyone takes it, because it is there. It goes straight into the marsh.');
  await say('Moss','Pell\'s ferry is on the east shore. If you want to get there without a bath, wear yourself a new road. Walk it until it holds, all the way from here to the landing.');
  await say('Moss','And the water: it settles when people meet each other well. Four folk in the village could use meeting well. Wren, Tam, Juni... and Crake, I am afraid.');
  setStage('lake',1);startQuest('groove');return}
 if(R&&R.stage===1){await say('Moss','That is a road. Feel how much easier it is to walk now? Habits are like that. Hard to lay down, then they carry you.');
  await say('Moss','And the old rut will grow over, if you leave it be. Nothing to fight. Just stop walking it.');
  completeQuest('groove');return}
 if(R&&!R.done){await say('Moss','A road round the marsh, from here to Pell\'s landing. Walk it until it holds. A path you walk once is just a rumour.');return}
 if(L.stage===1){await say('Moss','The water is still rough. '+calmCount()+' of the four met well, so far.');return}
 await say('Moss','Look at that water. Like a mirror. You did that, more or less.')}
async function pell(){const L=G.q.lake;
 if(!L||L.stage<1){await say('Pell','Ferry is not running. Look at the water.');return}
 if(storm()>0){await say('Pell','I am not taking the boat out in that. When the water settles, I will take you across.');return}
 if(!done('groove')){await say('Pell','Water is fine now. But I am not hauling folk out of the marsh to get here. Wear a proper road to my landing first, and show Moss.');return}
 const c=await choose('Pell: "Flat as a plate. To the island?"',['Yes, please.','Not yet.']);
 if(c===0)await crossTo(true)}
async function crossTo(out){await say(null,out?'Pell rows. The water is so still that the island floats upside down beneath it.':'Pell rows you back to the landing.');
 const p=out?place(24,10):place(35,11);G.map='lake';G.x=p.x;G.y=p.y;G.dir=out?'left':'down';G.cp={map:'lake',x:p.x,y:p.y};clearKeys();lastTile='';
 if(out&&L_stage()===2)setStage('lake',3);saveGame()}
const L_stage=()=>G.q.lake?G.q.lake.stage:-1;
async function islandBoat(){const c=await choose('The boat, pulled up on the island shore. Pell is dozing in it.',['Go back to the landing.','Stay a while.']);if(c===0)await crossTo(false)}
async function stillPool(){
 if(done('lake')){await say(null,'The still pool. Your face, and the whole sky behind it.');return}
 if(L_stage()<3){await say(null,'A small pool, ruffled by the wind off the lake.');return}
 await say(null,'In the middle of the island is a small pool so still it looks solid. You lean over it.');
 const c=await choose('What do you see?',['The village, and everyone I met.','Myself.','The sky.']);
 await say(null,['You see the village upside down: Wren, Tam, Juni, even Crake. They look like people, all of them, not problems.','You see yourself, quite clearly, for once.','You see the sky, and yourself in the middle of it.'][c]);
 await say(null,'When the lake was rough, everyone on the shore seemed difficult. As your own water settled, they looked like what they were.');
 await say(null,'Change the one who is looking, and what is seen changes with it. That is the oldest trick on the mountain, and the hardest.');
 remember('At the still pool, you saw: "'+['the village','yourself','the sky'][c]+'".');
 bump('awareness');ach('lakeStill');completeQuest('lake');
 await say(null,'From the north shore, a track climbs toward terraced fields. Oda, by the pool, has a few questions if you want them first.');saveGame()}
async function oda(){
 if(!done('lake')){await say('Oda','Look in the pool first.');return}
 if(!G.checks.lake){const c=await choose('Oda: "Five questions about the lake, if you like. Nothing hangs on them."',['Go on.','Later.']);if(c===0){await runCheck('lake');return}}
 await say('Oda','The lake is not always still, even now. It does not need to be. You know how to settle it.')}

/* ---------------- art ---------------- */
function drawMeadow(x,y,tx,ty,h){const w=wearAt(tx,ty);
 if(w>=W_ROAD){r(x,y,16,16,P.lgray);r(x+h%12,y+(h>>4)%12,4,3,P.gray);r(x+(h>>8)%12,y+(h>>12)%12,3,2,P.gray);return}
 if(w>=W_PATH){r(x,y,16,16,P.yellow);r(x+h%14,y+(h>>4)%14,1,1,P.orange);r(x+(h>>8)%14,y+(h>>12)%14,2,1,P.orange);return}
 r(x,y,16,16,P.green);r(x+h%13,y+(h>>4)%13,2,1,P.teal);r(x+(h>>8)%14,y+(h>>12)%14,1,2,P.lgreen);
 if(w>=W_TRAIL)for(let i=0;i<3+w;i++)r(x+2+(h>>(i*2))%12,y+2+(h>>(i*2+5))%12,2,1,P.yellow)}

defineLevel({id:'lake',name:'Lake of Impressions',
 maps:{lake:buildLake()},
 travel:{label:'Lake of Impressions, the south shore',reached:()=>!!G.flags.lakeVisited,go:()=>{if(enterLake())run(lakeIntro)}},
 solid:'',
 tiles:{
  z:drawMeadow,
  B:(x,y,tx,ty,h)=>{r(x,y,16,16,P.teal);r(x+h%10,y+(h>>4)%10,6,3,P.purple);r(x+(h>>8)%12,y+(h>>12)%12,4,2,P.dgray);r(x+(h>>16)%14,y+2,1,5,P.green);r(x+(h>>20)%14,y+7,1,6,P.lgreen)},
  d:(x,y,tx,ty,h)=>{r(x,y,16,16,P.lgray);r(x+7,y+3,2,6,P.white);r(x+5,y+7,6,1,P.white);r(x+6,y+8,4,1,P.white)},
  y:(x,y,tx,ty,h)=>{r(x,y,16,16,P.lgray);r(x+h%12,y+(h>>4)%12,4,3,P.gray);r(x+7,y+6,2,7,P.white);r(x+5,y+8,6,1,P.white);r(x+6,y+7,4,1,P.white)}},
 entArt:{
  boat:(e,x,y)=>{r(x+1,y+7,14,6,P.purple);r(x+2,y+6,12,2,P.orange);r(x+7,y+1,1,6,P.lgray);r(x+8,y+2,4,4,P.white)},
  pool:(e,x,y)=>{r(x+1,y+3,14,11,P.lgray);r(x+2,y+4,12,9,P.navy);r(x+4,y+6,4,1,P.cyan);r(x+9,y+9,2,1,P.white)},
  jetty:(e,x,y)=>{r(x,y+6,16,5,P.orange);for(let i=1;i<16;i+=4)r(x+i,y+6,1,5,P.purple);r(x+2,y+11,2,4,P.purple);r(x+12,y+11,2,4,P.purple)},
  stall:(e,x,y)=>{r(x+1,y+2,14,4,P.red);r(x+1,y+2,14,1,P.white);r(x+2,y+6,1,9,P.purple);r(x+13,y+6,1,9,P.purple);r(x+4,y+10,3,4,P.orange);r(x+9,y+10,3,4,P.orange);r(x+10,y+11,1,2,P.ink)}},
 ach:{lakeIn:'Reached the Lake of Impressions',lakeStill:'Stilled the lake'},
 quests:[
  {id:'lake',title:'The Lake of Impressions',attr:'humility',facet:'heart',
   stages:[{text:'Find Moss, the path-keeper, in the lakeside village.',at:['lake',10,24]},
    {text:'Meet the four villagers with the right frame of mind.',at:nextVillager,prog:()=>calmCount()+'/4'},
    {text:'Ask Pell, on the east shore, to ferry you to the island.',at:['lake',36,9]},
    {text:'Look into the still pool at the heart of the island.',at:['lake',20,10]}],
   lesson:'What you see outside depends on the water inside.',
   real:{attr:'humility',task:'Today, notice four people: one who is happy, one who is struggling, one doing something good, one behaving badly. Meet them with friendliness, compassion, gladness, and calm indifference.',prompts:['Which of the four was hardest?','What did you feel before you chose how to respond?']}},
  {id:'groove',title:'A Road of Your Own',attr:'discipline',facet:'hand',
   stages:[{text:'Wear a road from the village to Pell\'s landing, around the marsh. Walk it until it holds.',at:['lake',35,10]},
    {text:'Tell Moss your road holds.',at:['lake',10,24]}],
   lesson:'Character is repeated habits. A road is a path you kept walking.',
   real:{attr:'discipline',task:'Choose one small good habit, two minutes long (a glass of water, five push-ups, one line in a notebook). Do it at the same time every day this week.',prompts:['What did you choose, and when?','Which day was hardest, and why?']}}],
 ents:[
  {id:'moss',map:'lake',x:10,y:24,kind:'npc',verb:'Talk',col:{hair:P.green,skin:P.yellow,body:P.teal,legs:P.purple},act:moss},
  {id:'wren',map:'lake',x:7,y:21,kind:'npc',verb:'Talk',col:{hair:P.yellow,skin:P.orange,body:P.white,legs:P.red},act:meet('wren')},
  {id:'tam',map:'lake',x:15,y:17,kind:'npc',verb:'Talk',col:{hair:P.white,skin:P.orange,body:P.navy,legs:P.dgray},act:meet('tam')},
  {id:'juni',map:'lake',x:29,y:15,kind:'npc',verb:'Talk',col:{hair:P.purple,skin:P.yellow,body:P.orange,legs:P.navy},act:meet('juni')},
  {id:'jettyBits',map:'lake',x:28,y:16,kind:'jetty',solid:true},
  {id:'crake',map:'lake',x:17,y:28,kind:'npc',verb:'Talk',col:{hair:P.dgray,skin:P.yellow,body:P.red,legs:P.ink},act:meet('crake')},
  {id:'stall',map:'lake',x:16,y:28,kind:'stall',solid:true},
  {id:'pell',map:'lake',x:36,y:9,kind:'npc',verb:'Talk',col:{hair:P.lgray,skin:P.orange,body:P.blue,legs:P.dgray},act:pell},
  {id:'ferry',map:'lake',x:34,y:10,kind:'boat',verb:'Board',act:pell},
  {id:'isleBoat',map:'lake',x:26,y:10,kind:'boat',verb:'Board',act:islandBoat},
  {id:'pool',map:'lake',x:20,y:10,kind:'pool',solid:true,verb:'Look in',act:stillPool},
  {id:'oda',map:'lake',x:22,y:8,kind:'npc',verb:'Talk',col:{hair:P.white,skin:P.yellow,body:P.lblue,legs:P.navy},act:oda},
  {id:'signRut',map:'lake',x:11,y:21,kind:'sign',verb:'Read',act:()=>say(null,'Someone has scratched on the post: EVERYONE GOES THIS WAY. Underneath, in another hand: AND EVERYONE GETS WET.')},
  {id:'signTerr',map:'lake',x:9,y:3,kind:'sign',verb:'Read',act:()=>say(null,done('lake')?'North, up the track: THE TERRACES OF WORK.':'North, up the track: THE TERRACES OF WORK. The track is washed out while the lake is this rough.')}],
 hint(){if(done('lake')&&!G.q.wall)return {text:'Take the track from the north shore up to the Terraces of Work.',at:['lake',6,2]};return null},
 wisdom:[
  {id:'habit',title:'Character Is Repeated Habits',facet:'hand',chapter:'How to Change Our Character',ref:'CW i, 207-08',unlock:()=>done('groove'),
   idea:'Every act leaves an impression in the mind, like a ripple that fades on a lake and leaves a mark behind. Enough marks together become a habit, and habits are most of what we call character. That is good news: whatever was made by habit can be remade by habit.',
   quote:'Character is repeated habits, and repeated habits alone can reform character.',
   where:'Your road to the landing was nothing at first. You walked it until it held, and then it carried you.'},
  {id:'counter',title:'Counter-Habits',facet:'hand',chapter:'How to Change Our Character',ref:'CW i, 207-08',unlock:()=>!!G.flags.marsh||(G.q.groove&&G.q.groove.stage>=1),
   idea:'You do not fix a bad habit by staring at it. Vivekananda said the only remedy is a counter-habit, repeated until it is stronger. And nobody is hopeless: a person is a bundle of habits, and new habits can check old ones.',
   quote:'The only remedy for bad habits is counter habits',
   where:'The old rut led everyone into the marsh. Nobody filled it in. A new road simply made it unnecessary, and the grass took it back.'},
  {id:'common',title:'Watch the Common Actions',facet:'hand',chapter:'How to Change Our Character',ref:'CW i, 29',unlock:()=>G.flags.att_juni===1,
   idea:'Anyone can rise to a big occasion once. Vivekananda said real character shows in the ordinary things a person does every day, when nobody is making a fuss. Great character is great always, wherever it is.',
   quote:'Watch a man do his most common actions',
   where:'Juni was fixing the jetty because it needed doing. Nobody asked, and nobody was watching.'},
  {id:'four',title:'Four Ways to Meet People',facet:'heart',chapter:'Control Your Negative Emotions',ref:'CW i, 222-23',unlock:()=>calmCount()>=4,
   idea:'Four attitudes keep the mind calm: friendship toward people who are happy, compassion toward people who suffer, gladness toward people who do good, and indifference toward people who do wrong. Indifference does not mean not caring. It means not letting their wrong set off a wave of hatred in you, which would only be a loss to you.',
   quote:'These attitudes of the mind towards the different subjects that come before it will make the mind peaceful.',
   where:'Wren, Tam, Juni and Crake each needed a different response. Each right one stilled the lake a little more.'},
  {id:'tuned',title:'Minds Tuned Alike',facet:'heart',chapter:'Influence of Thought',ref:'CW i, 81',unlock:()=>!!G.flags.ripple,
   idea:'Strike one string and another string tuned to the same note starts to hum. Vivekananda used this to describe how thoughts and actions spread from mind to mind. Doing good opens you to more good and passes it on; doing harm does the same in the other direction.',
   quote:'all minds that have the same tension, so to say, will be equally affected by the same thought.',
   where:'You were kind to Tam; Tam went to help Juni; Wren brought bread for the workers. It travelled.'},
  {id:'circle',title:'What Goes Out Comes Back',facet:'heart',chapter:'Control Your Negative Emotions',ref:'CW i, 196',unlock:()=>G.flags.att_crake===1,
   idea:'He compared hatred and love to an electric current that always completes its circuit back to where it started. The hatred you send out comes back to you, and so does the love. So even toward someone unkind, holding back hatred is not a loss. It is energy saved.',
   quote:'If you love, that love will come back to you, completing the circle.',
   where:'You let Crake\'s meanness pass without sending any back. He gave you the pot.'},
  {id:'yourself',title:'Change Yourself First',facet:'head',chapter:'Change Yourself First',ref:'CW vii, 27-28',unlock:()=>done('lake'),
   idea:'We spend a lot of energy worrying about other people and very little on ourselves. Vivekananda said the world we see is coloured by what we are inside. Criticising others has been tried for thousands of years and changed little. Change the one who is looking, and the world you see changes.',
   quote:'We cannot see outside what we are not inside.',
   where:'When your own water was rough, every villager seemed difficult. In the still pool, they looked like people.'}],
 check:{who:'Oda',
  intro:'Five questions. The pool will wait.',
  outro:'Good. When the water gets rough again, and it will, you know what settles it.',
  qs:[
   {q:'What did Vivekananda say character is?',opts:['Something you are born with and cannot change.','The sum of your impressions, built up by repeated habits.','Whatever other people think of you.'],a:1,
    why:'Yes. And because it is built by habit, it can be rebuilt by habit.',
    no:['If it were fixed, your road could never have been laid. He said the opposite.',null,'Other people\'s opinions are their impressions, not your character.']},
   {q:'How do you get free of a bad habit?',opts:['Hate yourself for it until it stops.','Build a counter-habit, and keep repeating it.','Nothing works. Habits are permanent.'],a:1,
    why:'That is it. The new road, walked again and again. The old rut grows over by itself.',
    no:['Hating yourself is just another wave on the water. He pointed to something that works.',null,'Then the grass would never have grown back over the rut.']},
   {q:'Someone near you is suffering. Which attitude fits?',opts:['Friendliness.','Indifference.','Compassion.'],a:2,
    why:'Yes. Tam did not need fixing, only company.',
    no:['Friendliness fits someone who is happy, like Wren.','Indifference is for wrongdoing, not suffering.',null]},
   {q:'Someone is being cruel to you. Which attitude keeps your mind calm?',opts:['Hatred back, so they learn.','Calm indifference: let it pass, do not take it up.','Gladness.'],a:1,
    why:'Yes. Not uncaring, just not letting their cruelty set your tone.',
    no:['Hatred goes out and comes back, he said, like a current completing its circuit.',null,'Gladness is for goodness, like Juni\'s.']},
   {q:'Why change yourself first?',opts:['Because we see outside what we are inside.','Because other people never change.','Because it is quicker.'],a:0,
    why:'Yes. Settle the water, and the shore looks different.',
    no:[null,'They did, at the lake. But it started with how you met them.','It is not quicker. It is the only part that is in your hands.']}]}
});
