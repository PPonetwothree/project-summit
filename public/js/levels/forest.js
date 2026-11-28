'use strict';
/* ============ LEVEL 2: FOREST OF DOUBT ============
   Book: Weakness Is Death, Be Brave, Heroism, Faith in Oneself.
   Idea: misery and doubt only take hold of a weakened mind; faith in yourself is the light you carry.
   Mechanic: darkness you see through only within your light; doubt wisps chase you (slower than walking);
   lighting a waystone means answering the doubt that waits there, and lit stones keep the wisps back. */

/* waystones: [flag id, tile x, tile y] */
const STONES=[['ws1',30,22],['ws2',6,7],['ws3',30,8]];
const litCount=()=>STONES.filter(s=>G.flags[s[0]]).length;
function nextStone(){let best=null,bd=1e9;for(const s of STONES)if(!G.flags[s[0]]){const d=Math.hypot(s[1]*TS-G.x,s[2]*TS-G.y);if(d<bd){bd=d;best=['forest',s[1],s[2]]}}return best}

/* F tree, f floor, v path, g bramble (opens with flag thicket), e exit to valley */
function buildForest(){const W=36,H=30,g=[];
 for(let y=0;y<H;y++){g[y]=[];for(let x=0;x<W;x++)g[y][x]=h2(x+97,y+31)%100<44?'F':'f'}
 const R=(x0,y0,x1,y1,c)=>{for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)g[y][x]=c};
 const open=(x,y)=>{if(x>0&&y>0&&x<W-1&&y<H-1&&g[y][x]==='F')g[y][x]='f'};
 const lane=(x0,y0,x1,y1)=>{for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){g[y][x]='v';for(let oy=-1;oy<=1;oy++)for(let ox=-1;ox<=1;ox++)open(x+ox,y+oy)}};
 const zone=(cx,cy,rad)=>{for(let y=cy-rad;y<=cy+rad;y++)for(let x=cx-rad;x<=cx+rad;x++)if(Math.hypot(x-cx,y-cy)<=rad+.3)open(x,y)};
 STONES.forEach(s=>zone(s[1],s[2],2));zone(4,24,1);
 for(let y=11;y<=19;y++)for(let x=2;x<=12;x++)open(x,y);
 lane(17,6,18,28);lane(7,17,16,17);lane(10,7,10,16);lane(7,7,9,7);lane(19,10,30,10);lane(30,9,30,9);lane(19,22,29,22);lane(5,24,16,24);
 R(11,1,24,4,'.');for(let y=1;y<=4;y++)for(let x=11;x<=24;x++)if(h2(x,y+50)%5===0)g[y][x]=',';
 R(1,5,34,5,'F');R(17,5,18,5,'g');
 R(4,13,8,14,'R');R(4,15,8,15,'H');
 R(24,14,26,16,'W');
 R(0,0,35,0,'F');R(0,0,0,29,'F');R(35,0,35,29,'F');R(0,29,35,29,'F');R(17,29,18,29,'e');R(17,0,18,0,'n');
 return {w:W,h:H,g,name:'FOREST OF DOUBT',exits:{pass:[17,0],any:[17,29]},
  /* g: brambles open once Sela is done; n: the road north to the Chariot Pass opens once you reach the clearing */
  swap:c=>c==='g'&&G.flags.thicket?'v':c==='n'&&!G.flags.clearing?'F':c,
  onStep(c,f,dt){if(c==='e')leaveForest();else if(c==='n'){if(enterPass())run(passIntro)}else if(f[1]<=4&&G.flags.thicket&&!G.flags.clearing)run(clearing);else wispTick(dt)},
  onLoad(){fogT=0;resetWisps()},
  overlay(cx,cy){drawFog(cx,cy);drawWisps(cx,cy)}}}

/* ---------------- scripts ---------------- */
async function forestIntro(){ach('forest');
 await say(null,'The trees close overhead. Within twenty steps the light is mostly gone.');
 await say(null,'Somewhere ahead, something whispers. It sounds like your own voice, only less kind.');
 startQuest('forest')}
function enterForest(){const p=place(17,27);G.map='forest';G.x=p.x;G.y=p.y;G.dir='up';clearKeys();G.cp={map:'forest',x:p.x,y:p.y};tired=false;wasCliff=false;hurtT=1.5;fogT=0;resetWisps();saveGame();return !G.q.forest}
function leaveForest(){const p=place(19,9),c=place(START[0],START[1]);G.map='valley';G.x=p.x;G.y=p.y;G.dir='down';clearKeys();G.cp={map:'valley',x:c.x,y:c.y};toast('You climb back down to the valley.');saveGame()}
async function sela(){const s=G.q.forest;
 if(!s){await say('Sela','Not many come in this far.');return}
 if(s.stage===0){await say('Sela','Another climber. The voices followed you in, I expect. They follow everyone.');
  await say('Sela','They are loud, not strong. A doubt is like a fever going round a village: it only takes hold of someone who is already worn down. Keep your strength up and it passes you by.');
  await say('Sela','They cannot stop you walking. They can only make you forget which way you were going.');
  await say('Sela','Take this lantern. And watch your compass. It still points where you decided. That is what it is for.');give('lantern');
  await say('Sela','Three waystones stand in these woods, gone cold. Light them and the forest gets quieter. Something waits by each one. You will have to answer it.');
  setStage('forest',1);return}
 if(s.stage===1){await say('Sela','One stone east off the main path, one north of my hut, one to the north-east. '+litCount()+' of three lit so far.');restAtHut();return}
 if(!s.done){await say('Sela','Three lit. Listen. Quieter, is it not? Not silent. It is never silent.');
  const c=await choose('Sela: "Which one was hardest to answer?"',['The one about everyone else.','The one about getting it wrong.','The one about being a fraud.']);
  await say('Sela',['That one is old. It was here before the trees.','That one keeps more people at the edge of the forest than all the others put together.','That one is the quietest, and it lasts the longest. What you keep thinking about yourself, you slowly become. So think something truer.'][c]);
  await say('Sela','The brambles on the north path have drawn back. There is a clearing past them. Go and stand in it.');
  G.flags.thicket=1;completeQuest('forest');startQuest('clearing');return}
 if(!G.checks.forest){const c=await choose('Sela: "Sit a moment before you go on? I have three questions. They are not a test of you, only of what the forest showed you."',['Sit down.','Later.']);
  if(c===0){await runCheck('forest');restAtHut();return}}
 if(!G.flags.clearing)await say('Sela','North, up the main path, where the brambles were.');
 else await say('Sela','You found the clearing and came back through the trees anyway. That is most of the trick.');
 restAtHut()}
function restAtHut(){if(G.hp<3||G.st<100){G.hp=3;G.st=100;tired=false;toast('You rest a while by the hut.')}}
/* the three doubts and the answers that light each stone; every answer is valid, each builds something different */
const WHISPER={
 ws1:{line:'Everyone else found the path on the first try. What is wrong with you?',opts:['I am not here to be everyone else.','I am on the path now. That will do.','Slow is still moving.'],attrs:['courage','resilience','awareness']},
 ws2:{line:'You will only get it wrong. Why start at all?',opts:['Then I will get it wrong, learn, and try again.','Starting is the part I can do.','A wall never makes mistakes either. I would rather be a climber.'],attrs:['resilience','discipline','courage']},
 ws3:{line:'You are a fraud. Sooner or later they will all see it.',opts:['That is a guess, not a fact.','I could ask them, instead of guessing.','If I keep calling myself weak, I will be weak. I choose a truer thought.'],attrs:['humility','courage','awareness']}};
function waystone(id){return async()=>{const s=STONES.find(x=>x[0]===id);
 if(G.flags[id]){const c=await choose('The waystone burns low and steady.',['Rest here.','Move on.']);
  if(c===0){G.hp=3;G.st=100;tired=false;const p=place(s[1],s[2]+1);G.cp={map:'forest',x:p.x,y:p.y};sfx('get');toast('Rested. If you lose the path, you will wake here.');saveGame()}return}
 if(!has('lantern')){await say(null,'A stone pillar, waist high, with a cold hollow in the top. You have nothing to light it with.');return}
 const w=WHISPER[id];
 await say(null,'A stone pillar with a cold hollow in the top. You lift the lantern to it, and the whisper gets there first.');
 const c=await choose('"'+w.line+'"',w.opts);
 bump(w.attrs[c]);G.flags[id]=1;sfx('fix');wisps=wisps.filter(x=>x.key!==id);remember('At a waystone, a doubt said "'+w.line+'" You answered: "'+w.opts[c]+'"');
 await say(null,'The hollow catches. A small, steady flame. The voice has nothing to add, and the trees nearest the stone go back to being plain wood.');
 const n=litCount();toast('Waystones lit: '+n+'/3');
 if(n>=3){ach('stones');setStage('forest',2);await say(null,'Three flames now, scattered through the trees. Sela will want to know.')}
 saveGame()}}
async function note2(){if(G.found.includes('note2')){await say(null,'The hollow stump where R. left a second note.');return}
 await say(null,'A hollow stump. In the mirror shard, a flash of tin inside it.');
 await say(null,'A note in the same hand as the one at the cairn: "Lost in here two days. The voices said I would never get out. They were wrong about that, and about most things. Leaving this for whoever is next. R."');
 G.found.push('note2');toast('Discovery: '+FOUND.note2);bump('awareness');saveGame()}
async function clearing(){G.flags.clearing=1;
 await say(null,'The trees stop as if someone drew a line. Sunlight, real sunlight, on grass.');
 await say(null,'The whispering is still back there in the woods. From here it sounds small. It was always about that size.');
 await say(null,'Your lantern burns brighter than when Sela gave it to you. It seems you can carry more light than you thought.');
 await say(null,'At the far side of the clearing, a stone road leaves the trees and climbs north into bare rock.');
 ach('clearing');completeQuest('clearing');saveGame()}

/* ---------------- doubt wisps ---------------- */
const DOUBTS=['Turn back. You are not built for this.','Who do you think you are?','Everyone can see you struggling.','It is too late to start now.','You always give up eventually.','Someone else would do this better.'];
const WISPS=[[24,19,'ws1'],[13,9,'ws2'],[25,12,'ws3'],[12,21,null]];
let wisps=[],fogT=0;
function resetWisps(){wisps=WISPS.filter(w=>!w[2]||!G.flags[w[2]]).map((w,i)=>({hx:w[0]*TS+8,hy:w[1]*TS+8,x:w[0]*TS+8,y:w[1]*TS+8,ph:i*1.7,key:w[2]}))}
const nearLitStone=(x,y,d)=>STONES.some(s=>G.flags[s[0]]&&Math.hypot(s[1]*TS+8-x,s[2]*TS+8-y)<d);
function wispTick(dt){fogT=Math.max(0,fogT-dt);const px=G.x+8,py=G.y+10,safe=nearLitStone(px,py,56)||G.y<6*TS;
 for(const w of wisps){const d=Math.hypot(px-w.x,py-w.y),hd=Math.hypot(w.x-w.hx,w.y-w.hy);let tx,ty,sp;
  if(!safe&&d<90&&hd<160){tx=px;ty=py;sp=34}else{tx=w.hx+Math.sin(T*.7+w.ph)*22;ty=w.hy+Math.cos(T*.9+w.ph)*14;sp=22}
  const mx=tx-w.x,my=ty-w.y,md=Math.hypot(mx,my);if(md>1){const k=Math.min(md,sp*dt)/md;w.x+=mx*k;w.y+=my*k}
  if(!safe&&d<10&&hurtT<=0){hitByDoubt(w);return}}}
function hitByDoubt(w){hurtT=2.5;fogT=5;G.hp--;G.st=Math.max(0,G.st-20);w.x=w.hx;w.y=w.hy;sfx('fall');toast(DOUBTS[(Math.random()*DOUBTS.length)|0]);if(G.hp<=0)lostWay()}
function lostWay(){G.hp=3;G.st=40;G.map=G.cp.map;G.x=G.cp.x;G.y=G.cp.y;G.dir='down';fogT=0;hurtT=3;tired=false;resetWisps();ach('lost');saveGame();
 run(async()=>{await say(null,'The whispers crowd in until you cannot tell which way you were walking. You stop. You breathe.');
  await say(null,'When you look up, you are back where you last felt sure of the path.');
  const c=await choose('What helps next time?',['Keep moving. They are slower than me.','Stay near the light.','Watch the compass, not the voices.']);
  await say(null,['They are. Walking is enough to stay ahead of them.','Lit waystones keep them back. So does the clearing.','The compass points where you decided. The voices do not get a vote.'][c]);
  if(!G.flags.lostThought){G.flags.lostThought=1;bump('resilience')}})}

/* ---------------- darkness: 8px blocks lit by the player, lit waystones and the clearing ---------------- */
function lightRadius(){let rad=(has('lantern')?3.4:2.1)*TS+litCount()*6+(G.flags.clearing?TS*.6:0);if(fogT>0)rad-=TS*.9;return rad+Math.sin(T*3.1)*1.5}
function drawFog(cx,cy){const srcs=[[G.x+8,G.y+10,lightRadius()],[18*TS,2*TS,6*TS]];
 for(const s of STONES)if(G.flags[s[0]])srcs.push([s[1]*TS+8,s[2]*TS+8,2.4*TS]);
 for(let by=0;by<VH;by+=8)for(let bx=0;bx<VW;bx+=8){const wx=bx+cx+4,wy=by+cy+4;let a=1;
  for(const s of srcs){const v=(Math.hypot(wx-s[0],wy-s[1])-s[2])/22;if(v<a)a=v}
  if(a<=0)continue;ctx.globalAlpha=Math.min(1,Math.ceil(a*4)/4)*.93;r(bx,by,8,8,P.ink)}
 ctx.globalAlpha=1}
function drawWisps(cx,cy){for(const w of wisps){const x=Math.round(w.x-cx),y=Math.round(w.y-cy+Math.sin(T*4+w.ph)*2);
  ctx.globalAlpha=.4;r(x-4,y-5,8,8,P.lgray);r(x-3,y+3,2,3,P.lgray);r(x+1,y+3,2,2,P.lgray);ctx.globalAlpha=.75;r(x-5,y-3,10,4,P.dgray);
  ctx.globalAlpha=1;r(x-3,y-2,2,1,P.white);r(x+1,y-2,2,1,P.white)}}

/* ---------------- art ---------------- */
function fFloor(x,y,h){r(x,y,16,16,P.teal);r(x+h%13,y+(h>>4)%13,2,1,P.green);r(x+(h>>8)%14,y+(h>>12)%14,1,1,P.navy);r(x+(h>>16)%12,y+(h>>20)%12,1,2,P.navy)}
function fPath(x,y,h){r(x,y,16,16,P.purple);r(x+h%14,y+(h>>4)%14,2,1,P.dgray);r(x+(h>>8)%14,y+(h>>12)%14,1,1,P.red)}

defineLevel({id:'forest',name:'Forest of Doubt',
 maps:{forest:buildForest()},
 travel:{label:'Forest of Doubt, the edge of the trees',reached:()=>!!G.flags.trailhead,go:()=>{if(enterForest())run(forestIntro)}},
 solid:'Fg',
 tiles:{
  f:(x,y,tx,ty,h)=>fFloor(x,y,h),
  F:(x,y,tx,ty,h)=>{fFloor(x,y,h);r(x+6,y+10,4,6,P.ink);r(x+1,y+2,14,9,P.navy);r(x+3,y,10,2,P.navy);r(x+2,y+3,4,2,P.teal);r(x+9,y+6,3,2,P.teal);r(x+1,y+10,14,1,P.ink)},
  v:(x,y,tx,ty,h)=>fPath(x,y,h),
  e:(x,y,tx,ty,h)=>{fPath(x,y,h);r(x+7,y+3,2,6,P.lgray);r(x+5,y+7,6,1,P.lgray);r(x+6,y+8,4,1,P.lgray)},
  n:(x,y,tx,ty,h)=>{r(x,y,16,16,P.lgray);r(x+h%12,y+(h>>4)%12,4,3,P.gray);r(x+7,y+6,2,7,P.white);r(x+5,y+8,6,1,P.white);r(x+6,y+7,4,1,P.white)},
  g:(x,y,tx,ty,h)=>{fFloor(x,y,h);r(x+1,y+3,14,11,P.purple);for(let i=0;i<6;i++)r(x+1+(h>>(i*3))%13,y+3+(h>>(i*3+2))%10,2,1,P.red);r(x+2,y+6,12,1,P.ink);r(x+4,y+10,9,1,P.ink)}},
 entArt:{
  stone:(e,x,y)=>{r(x+4,y+5,8,10,P.gray);r(x+3,y+14,10,2,P.dgray);r(x+5,y+4,6,2,P.lgray);r(x+6,y+5,4,1,P.ink);
   if(G.flags[e.id]){const f=((T*8)|0)%2;r(x+6,y+f,4,5-f,P.orange);r(x+7,y+2,2,3,P.yellow)}},
  stump:(e,x,y)=>{r(x+3,y+8,10,7,P.purple);r(x+3,y+7,10,2,P.orange);r(x+6,y+8,4,2,P.ink);if(!G.found.includes('note2')&&((T*4)|0)%2)r(x+8,y+9,1,1,P.white)}},
 items:{lantern:{name:'Lantern',use:'Widens the light around you in dark places.',means:'Faith in yourself: a light you can carry.'}},
 ach:{forest:'Entered the Forest of Doubt',stones:'Lit all three waystones',clearing:'Reached the clearing',lost:'Lost the path and found it again'},
 found:{note2:"R.'s second note"},
 quests:[
  {id:'forest',title:'The Forest of Doubt',attr:'courage',facet:'heart',
   stages:[{text:"Follow the path into the trees and find the hermit's hut.",at:['forest',6,17]},{text:'Light the three cold waystones.',at:nextStone,prog:()=>litCount()+'/3'},{text:'Return to Sela at her hut.',at:['forest',6,17]}],
   lesson:'Doubts are loud, not strong. They cannot stop you walking.',
   real:{attr:'courage',task:'Write down one doubt that shows up for you often. Then write what you would say to a friend who had the same doubt.',prompts:['When does this doubt usually show up?','What would you tell the friend?','Is any of that true for you as well?']}},
  {id:'clearing',title:'The Clearing',attr:'resilience',facet:'head',
   stages:[{text:'Take the north path, past where the brambles were, to the clearing.',at:['forest',17,3]}],
   lesson:'You do not have to beat a doubt. You only have to keep walking while it talks.',
   real:{attr:'resilience',task:'Pick one thing you stopped because it felt too hard. Do the smallest possible piece of it today, for 5 minutes.',prompts:['What was the smallest piece?','How did it feel compared to what you expected?']}}],
 ents:[
  {id:'sela',map:'forest',x:6,y:17,kind:'npc',verb:'Talk',col:{hair:P.white,skin:P.orange,body:P.green,legs:P.purple},act:sela},
  ...STONES.map(s=>({id:s[0],map:'forest',x:s[1],y:s[2],kind:'stone',solid:true,verb:()=>G.flags[s[0]]?'Rest':'Examine',act:waystone(s[0])})),
  {id:'note2',map:'forest',x:4,y:24,kind:'stump',solid:true,verb:'Examine',vis:()=>has('mirror'),act:note2},
  {id:'sign3',map:'forest',x:19,y:25,kind:'sign',verb:'Read',act:()=>say(null,'Carved into a post, half grown over: KEEP WALKING. THEY ARE SLOWER THAN YOU.')}],
 hint(){if(!G.q.forest)return {text:'The Forest of Doubt waits at the top of the north wall.',at:['valley',19,1]};
  if(done('clearing')&&!G.q.pass)return {text:'Take the stone road north out of the clearing, to the Chariot Pass.',at:['forest',17,0]};
  return null},
 wisdom:[
  {id:'brave',title:'Assert the Reality',facet:'heart',chapter:'Be Brave',ref:'CW ii, 403',unlock:()=>litCount()>=1,
   idea:'When things look darkest, Vivekananda advised standing firmly on what is true about you, instead of on what fear says. Difficulties can look mountain-high, and most of their power is in how they look.',
   quote:'Whenever darkness comes, assert the reality and everything adverse must vanish.',
   where:'At the waystone, the whisper spoke first. You answered it, and the stone lit.'},
  {id:'strength',title:'Strength Is Life',facet:'heart',chapter:'Weakness Is Death',ref:'CW ii, 3',unlock:()=>done('forest'),
   idea:'He compared misery to germs: they are everywhere, but they only take hold of a body that is already weak. In the same way, troubles get a grip on a weakened mind. So the work is less about fighting each trouble and more about building strength.',
   quote:'they have no power to get a hold on us, until the mind is weakened.',
   where:'The wisps only caught you when you stopped, wandered, or ran yourself out of stamina. Walking steadily, you stayed ahead.'},
  {id:'faith',title:'Faith in Yourself',facet:'head',chapter:'Faith in Oneself',ref:'CW viii, 228',unlock:()=>done('clearing'),
   idea:'Vivekananda called faith in oneself the strongest driving force in every great life, and said the first duty is not to hate ourselves. What you keep thinking about yourself, you slowly become: think yourself weak and you grow weak, think yourself strong and you grow strong.',
   quote:'The history of the world is the history of a few men who had faith in themselves.',
   where:'Your lantern burned brighter in the clearing. The light you carry grows the more you trust it.'},
  {id:'mark',title:'Leave a Mark',chapter:'Heroism',unlock:()=>G.found.includes('note2'),
   idea:'He asked people to take their stand on good purpose, right means and honest courage, and to live so that something good is left behind them. Heroism, for him, was mostly ordinary courage kept up over time, used for others as well as yourself.',
   quote:'take your stand on good purpose, right means, righteous courage, and be brave.',
   where:'R. was lost in here for two days, and still left a note for whoever came next.'}],
 check:{who:'Sela',
  intro:'Good. Three questions, then you can go and stand in the sun.',
  outro:'You listened to the forest better than most. Take that up the mountain with you.',
  qs:[
   {q:'According to Vivekananda, when does misery get a hold on us?',opts:['Whenever something bad happens.','When the mind has already been weakened.','Only when other people can see it.'],a:1,
    why:'Yes. Like germs and a tired body. The trouble is everywhere; the weakness is what lets it in.',
    no:['Bad things happen to everyone. He said what matters is whether the mind is strong enough that they cannot take hold.',null,'It gets hold of us whether anyone sees or not. Strength is what keeps it off.']},
   {q:'What did he advise when darkness comes?',opts:['Wait quietly for it to pass.','Run from it as fast as you can.','Assert the reality: stand on what is true about you.'],a:2,
    why:'That is it. You did exactly that at each waystone.',
    no:['Waiting leaves the voice talking. He asked for something more active.','Running burns your stamina, and the dark comes with you.',null]},
   {q:'Which driving force did he call the strongest in great lives?',opts:['Faith in themselves.','Good luck.','The approval of others.'],a:0,
    why:'Yes. And he said it starts with not hating ourselves.',
    no:[null,'Luck comes and goes. He pointed to something you can grow.','Approval was the voice at the third stone. He pointed somewhere steadier.']}]}
});
