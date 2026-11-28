'use strict';
/* ============ LEVEL 1: VALLEY OF IDENTITY ============
   Book: It Is Personality That Matters, Different Layers of Personality, Man Is Divine, Imitation Is Bad.
   Idea: personality is head, heart and hand together; you are more than other people's labels. */

function buildValley(){const W=40,H=30,g=[];
 for(let y=0;y<H;y++){g[y]=[];for(let x=0;x<W;x++)g[y][x]=h2(x,y)%11===0?',':'.'}
 const R=(x0,y0,x1,y1,c)=>{for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)g[y][x]=c};
 R(0,0,39,7,'M');R(0,8,1,29,'T');R(38,8,39,29,'T');R(0,28,39,29,'T');
 R(19,2,20,7,'c');R(17,1,22,1,'l');
 R(2,16,37,16,'p');R(19,8,20,15,'p');R(10,17,10,21,'p');R(32,13,32,15,'p');
 R(27,8,28,27,'W');R(27,16,28,16,'b');
 R(4,23,7,25,'W');
 R(5,11,8,12,'r');R(5,13,8,13,'#');g[13][6]='o';
 R(12,10,15,11,'r');R(12,12,15,12,'#');g[12][14]='o';
 R(22,11,25,12,'r');R(22,13,25,13,'#');g[13][23]='o';
 R(31,10,34,11,'R');R(31,12,34,12,'H');g[12][32]='D';
 g[18][14]='t';g[18][16]='C';g[22][10]='w';
 R(4,8,9,9,'T');R(22,23,25,23,'T');R(29,8,37,8,'T');R(33,23,37,23,'T');R(33,24,33,26,'T');
 [[3,13],[4,19],[7,19],[13,23],[14,26],[17,24],[21,23],[23,19],[24,9],[25,10],[16,9],[15,8],[11,8],[12,9],[6,15],[3,21],[9,27],[17,13],[26,21],[12,20],
  [29,10],[36,9],[37,11],[36,12],[30,13],[35,14],[29,19],[30,20],[32,19],[34,21],[36,18],[37,20],[30,24],[31,22]].forEach(([x,y])=>g[y][x]='T');
 return {w:W,h:H,g,name:'VALLEY OF IDENTITY',sky:P.navy,weather:true,
  swap:c=>c==='b'&&G.flags.bridge?'=':c,
  exits:{house:[32,13],any:[19,1]},
  onStep(c,f){if(c==='D'){const p=place(5,6);G.map='house';G.x=p.x;G.y=p.y;G.dir='up';clearKeys();if(G.q.mirror&&G.q.mirror.stage===0)setStage('mirror',1)}
   else if(f[1]<=1){if(!G.flags.trailhead)run(trailhead);else if(enterForest())run(forestIntro)}},
  overlay(){if(!weather.rain)return;ctx.globalAlpha=.16;r(0,0,VW,VH,P.navy);ctx.globalAlpha=.7;for(let i=0;i<46;i++){const x=(h2(i,1)%280+T*40)%280-12,y=(h2(i,2)%240+T*260*(1+i%3*.15))%240;r(x|0,y|0,1,4,P.lblue)}ctx.globalAlpha=1}}}
function buildHouse(){const rows=['XXXXXXXXXXX','XXXXXmXXXXX','X_________X','X__k______X','X_________X','X______k__X','X_________X','XXXXXxXXXXX'];
 return {w:11,h:8,g:rows.map(s=>s.split('')),name:'THE EMPTY HOUSE',exits:{any:[5,7]},
  onStep(c){if(c==='x'){const p=place(32,13);G.map='valley';G.x=p.x;G.y=p.y;G.dir='down';clearKeys()}},
  overlay(){ctx.globalAlpha=.22;r(0,0,VW,VH,P.navy);ctx.globalAlpha=1}}}

/* ---------------- scripts ---------------- */
async function maren(){const q=G.q;
 if(!q.journal){await say('Maren','So you are the one who wants to go up. Everyone does, the first morning.');await say('Maren','Take this compass. It points at whatever you have decided to do next. It is no use until you decide.');give('compass');await say('Maren','I kept a journal for climbers once. I left it by the old well, south-west of here. Fetch it and it is yours.');startQuest('journal');return}
 if(q.journal.stage===0){await say('Maren',"The well is south-west, past the baker's house. The journal is beside it.");return}
 if(!q.journal.done){await say('Maren','You found it. Half the pages are mine. The rest are for you.');await say('Maren','Write in it or do not. The mountain will not check.');give('journal');completeQuest('journal');await say('Maren','Oru the fisher has been cursing at the river all week. He is by the bridge, east along the path. Go and see what he wants.');return}
 if(!q.bridge||!q.bridge.done){await say('Maren','Oru is by the bridge, east along the path. Rest at the fire whenever you need it.');return}
 if(!q.mirror){await say('Maren','The bridge holds. Good.');await say('Maren','By now the village has told you who you are. The baker has one answer. Oru has another.');await say('Maren','There is an empty house across the river with a mirror in it. Go and look before you believe either of them.');startQuest('mirror');return}
 if(q.mirror.stage<2){await say('Maren','The empty house is across the bridge, on the east bank.');return}
 if(!q.mirror.done){await say('Maren','You looked. Most people straighten their hair and leave.');
  const c=await choose('Maren: "What did you see?"',['Someone I am still working out.','Nothing I could put a name to.','I would rather keep it to myself.']);
  await say('Maren',['That is the usual state of things. It does not stop people climbing.','Names come later. Sometimes they never come, and people climb anyway.','Then keep it. It is yours.'][c]);
  await say('Maren','Take the rope. The rock face north of camp is the way to the Forest of Doubt. Climb it rested. It does not forgive a tired arm.');
  give('rope');bump('courage');completeQuest('mirror');startQuest('trail');return}
 if(!G.checks.valley){const c=await choose('Maren: "Before you go up, sit with me a minute. Three questions about the valley. There is no wrong way to reach the answers."',['Sit down.','Later.']);
  if(c===0){await runCheck('valley');return}}
 if(G.flags.clearing){await say('Maren','You came out the other side of the forest. It shows. You walk like someone who has stopped arguing with themselves.');return}
 if(G.flags.trailhead){await say('Maren','The forest starts at the top of the wall. If someone in there offers you a light, take it.');return}
 await say('Maren','North of camp, up the rock face. Fill your stamina at the fire first, and walk to the wall. Do not run.')}
async function tolo(){if(G.q.mirror&&G.q.mirror.stage>=2){await say('Tolo','I still say you are a natural. Mind you, I said the same about my cousin, and he opened a bakery.');return}
 await say('Tolo','Look at those shoulders! You are a natural. You will be standing on the summit by the end of the week, mark me.');await say('Tolo','I can always tell.')}
async function oru(){const q=G.q;
 if(!G.flags.oruMet){G.flags.oruMet=1;await say('Oru','Hm. You have the look of the ones who turn back at the first cold night. No offence meant.')}
 if(!q.journal||!q.journal.done){await say('Oru','Talk to Maren at the camp before you bother me.');return}
 if(!q.bridge){await say('Oru','Flood took three planks off the bridge. They will have washed up around this bank: the tree line, the pond, the river bank.');await say('Oru','Bring them and I will... no. Bring them and you fix it. My back is finished.');startQuest('bridge');if(G.planks>=3)setStage('bridge',1);return}
 const s=q.bridge;
 if(s.stage===0){await say('Oru','You have '+G.planks+' of three. Try the trees in the north-west, the pond in the south-west, and the bank south of here.');return}
 if(s.stage===1){await say('Oru','That is all three. The bridge is right there. Go on.');return}
 if(!s.done){await say('Oru','It holds. I did not think you would bother, and I said so. I was wrong about that much.');await say('Oru','Take these boots. Running in them costs you less.');give('boots');bump('resilience');ach('bridge');completeQuest('bridge');await say('Oru','Maren will want to hear about it.');return}
 await say('Oru','Bridge is holding. Fish are not biting. One out of two.')}
async function pim(){if(G.flags.trailhead){await say('Pim','You went UP the wall! I saw! Oru said a word I am not allowed to say.');return}
 await say('Pim','Are you a real climber? Tolo says you are the best one ever. Oru says you will be back by supper.');
 const c=await choose('Pim: "Which one is it?"',['I do not know yet.','Ask me when I am back.']);
 await say('Pim',['That is a weird answer. I like it.','Okay. I will wait right here. Probably.'][c])}
async function bridgeSpot(){if(!G.q.bridge){await say(null,'The bridge is out. Three planks are missing from the middle. Someone nearby might know more.');return}
 if(G.planks<3){await say(null,'Three planks are missing. You have '+G.planks+'.');return}
 G.flags.bridge=1;sfx('fix');await say(null,'You set the planks one at a time. The third takes four tries. It holds.');setStage('bridge',2)}
async function mirror(){const s=G.q.mirror;
 if(!s){await say(null,'A tall mirror under a grey skin of dust. You are not sure why you came in here.');return}
 if(s.stage>=2){await say(null,'The mirror, wiped clean in one hand-wide stripe. Your reflection does what you do.');return}
 await say(null,'A tall mirror under a grey skin of dust. You wipe a stripe clear with your sleeve.');G.flags.wiped=1;
 const who=['Someone still deciding.','Someone tired, but here.','I am not sure yet.'];
 let c=await choose('Who looks back?',who);
 bump(['awareness','resilience','humility'][c]);remember('In the mirror, asked who looked back, you said: "'+who[c]+'"');
 await say(null,['The reflection does not hurry you.','The reflection looks tired too. It stays anyway.','The reflection waits. It seems to have time.'][c]);
 c=await choose('The baker says you are a natural. The fisher says you will turn back. Which of them knows you?',['The baker.','The fisher.','Neither has known me a full day.']);
 if(c<2)await say(null,'The glass shifts. For a breath you are exactly what '+(c?'Oru':'Tolo')+' described. Then it slips, like a coat cut for someone else.');
 else await say(null,'The glass stays as it is: one stripe clear, the rest still dust.');
 await say(null,'Scratched into the frame, under the dust: WHAT DID YOU DO TODAY THAT WAS YOURS?');
 const mine=['I mended a bridge, plank by plank.','I asked strangers for directions.','I walked into an empty house alone.'];
 c=await choose('What did you do today that was yours?',mine);
 bump(['discipline','humility','courage'][c]);remember('Asked what you had done that was yours, you said: "'+mine[c]+'"');
 await say(null,'A corner of the mirror has come loose from the frame. It fits in your palm.');give('mirror');ach('mirror');setStage('mirror',2)}
async function cairn(){if(G.found.includes('cairn')){await say(null,'The cairn. You add a stone to it.');return}
 await say(null,'A cairn you walked past before. In the mirror, something glints between the stones.');
 await say(null,'A tin with a note inside: "Came up here to be someone else. Went home the same, but on better terms. R."');
 G.found.push('cairn');toast('Discovery: '+FOUND.cairn);bump('humility');saveGame()}
function plank(id){return ()=>{G.taken[id]=1;G.planks++;sfx('get');toast('Bridge plank ('+G.planks+'/3)');if(G.q.bridge&&G.q.bridge.stage===0&&G.planks>=3)setStage('bridge',1);saveGame()}}
async function trailhead(){G.flags.trailhead=1;
 await say(null,'The valley is small from here. The bakery chimney, the bridge, the empty house.');
 await say(null,'Ahead, the path drops into trees so close together that the light gives up. The Forest of Doubt.');
 ach('trail');completeQuest('trail');saveGame();
 const c=await choose('Go into the forest?',['Go in.','Not yet.']);
 if(c===0){if(enterForest())await forestIntro()}
 else{const p=place(19,9);G.x=p.x;G.y=p.y;G.dir='down';await say(null,'You climb back down. The forest will keep.')}}
function slip(){G.falls++;G.hp--;const from=Math.round(cliffStart),out=G.hp<=0;if(out)G.hp=3;sfx('fall');
 G.map=G.cp.map;G.x=G.cp.x;G.y=G.cp.y;G.st=30;G.dir='down';tired=false;wasCliff=false;ach('fall');saveGame();
 run(async()=>{await say(null,out?'Your grip went. Maren found you at the foot of the wall and walked you back to the fire.':'Your arms gave out partway up the wall. You slide down, pick yourself up, and walk back to the fire.');
  const c=await choose('What happened up there?',['Think it through.','Shake it off and rest.']);
  if(c===0){await say(null,'You started the climb with about '+from+'% stamina. The wall takes close to 80%. Rest at the fire first, and walk to the wall instead of running.');if(!G.flags.thought){G.flags.thought=1;bump('awareness')}}
  else await say(null,'Fair enough. The fire is right here.')})}
function toCamp(){const p=place(START[0],START[1]);G.map='valley';G.x=p.x;G.y=p.y;G.dir='down';G.cp={map:'valley',x:p.x,y:p.y};clearKeys()}

/* ---------------- Base Camp ---------------- */
function campView(){return {cls:'small',html:'<h2>BASE CAMP</h2><p class="dim">The fire is low and steady.</p>'+btn('rest','Rest and save')+btn('log','Review objectives')+btn('reflect','Reflect in the journal')+btn('plan','Plan the next climb')+(G.flags.trailhead?btn('travel','Travel'):'')+btn('leave','Leave the fire'),
 on:{rest(){G.st=100;G.hp=3;tired=false;const p=place(START[0],START[1]);G.cp={map:'valley',x:p.x,y:p.y};ach('camp');saveGame();sfx('get');toast('Rested. Progress saved.');pop()},
  log(){push(questLogView)},reflect(){push(journalView('quests'))},plan(){push(planView)},travel(){push(travelView)},leave(){pop()}}}}
function planView(){const o=objective();return {cls:'small',html:'<h2>THE NEXT CLIMB</h2><p>'+esc(o.text)+'</p><p class="dim">Stamina '+Math.round(G.st)+'%. Weather: '+(weather.rain?'drizzle. Stamina recovers more slowly in rain.':'clear.')+'</p><p class="dim">Running and climbing spend stamina. Standing still recovers it fastest.</p>'+btn('back','Back'),on:{back(){pop()}}}}

defineLevel({id:'valley',name:'Valley of Identity',
 maps:{valley:buildValley(),house:buildHouse()},
 travel:{label:'Base Camp, by the fire',reached:()=>true,go:toCamp},
 items:{
  compass:{name:'Compass',use:'Points toward your current objective.',means:'Direction and purpose.'},
  journal:{name:'Journal',use:'Press J to open the Mountain Journal anywhere.',means:'Reflection.'},
  boots:{name:'Boots',use:'Running costs a third less stamina.',means:'Discipline.'},
  mirror:{name:'Mirror',use:'Shows things the eye passes over.',means:'Self-awareness.'},
  rope:{name:'Rope',use:'Lets you climb sheer rock faces.',means:'Support systems.'}},
 ach:{bridge:'Bridge mender',mirror:'Looked in the mirror',trail:'Reached the trailhead',fall:'Fell and came back'},
 found:{cairn:"The climber's cairn"},
 quests:[
  {id:'journal',title:"The Keeper's Journal",attr:'awareness',facet:'heart',
   stages:[{text:'Find the journal by the old well, south-west of camp.',at:['valley',11,23]},{text:'Bring the journal back to Maren at Base Camp.',at:['valley',18,18]}],
   lesson:'Things you set down are still yours when you come back for them.',
   real:{attr:'awareness',task:'Record one thing you did well today. Small counts.',prompts:['What was it?','Why does it count, even if nobody saw it?']}},
  {id:'bridge',title:'The Broken Bridge',attr:'discipline',facet:'hand',
   stages:[{text:'Find three bridge planks scattered around the west bank.',at:null,prog:()=>G.planks+'/3'},{text:'Repair the bridge on the river.',at:['valley',26,16]},{text:'Tell Oru the bridge is mended.',at:['valley',25,17]}],
   lesson:'A crossing gets mended one plank at a time.',
   real:{attr:'discipline',task:'Identify one unresolved task you have been avoiding. Spend 10 minutes making progress on it.',prompts:['What stopped you from beginning?','What did you discover after starting?','What will you do differently tomorrow?']}},
  {id:'mirror',title:'The Mirror in the Empty House',attr:'awareness',facet:'head',
   stages:[{text:'Cross the bridge and enter the empty house on the east bank.',at:['valley',32,13]},{text:'Look into the mirror.',at:['house',5,2]},{text:'Return to Maren at Base Camp.',at:['valley',18,18]}],
   lesson:"Other people's guesses about you are information, not a verdict.",
   real:{attr:'awareness',task:'Write down five personal strengths. Then name one negative assumption you hold about yourself, and one piece of evidence against it.',prompts:['Which strength was hardest to write down?','Where did the negative assumption come from?']}},
  {id:'trail',title:'The North Wall',attr:'resilience',facet:'hand',
   stages:[{text:'Rest at the fire, then climb the rock face north of camp.',at:['valley',19,8]}],
   lesson:'Arriving rested is part of the climb.',
   real:{attr:'humility',task:'Identify three areas you would like to improve. Describe each one the way you would describe it for a friend, without judging.',prompts:['Which one would make the most difference?','What is one small first step for it?']}}],
 ents:[
  {id:'maren',map:'valley',x:18,y:18,kind:'npc',verb:'Talk',col:{hair:P.lgray,skin:P.yellow,body:P.purple,legs:P.dgray},act:maren},
  {id:'tolo',map:'valley',x:9,y:14,kind:'npc',verb:'Talk',col:{hair:P.white,skin:P.yellow,body:P.orange,legs:P.gray},act:tolo},
  {id:'oru',map:'valley',x:25,y:17,kind:'npc',verb:'Talk',col:{hair:P.navy,skin:P.orange,body:P.teal,legs:P.dgray},act:oru},
  {id:'pim',map:'valley',x:22,y:20,kind:'npc',verb:'Talk',col:{hair:P.orange,skin:P.yellow,body:P.red,legs:P.navy},act:pim},
  {id:'fire',map:'valley',x:16,y:18,kind:'spot',verb:'Make camp',act:()=>push(campView)},
  {id:'jrn',map:'valley',x:11,y:23,kind:'item',icon:'journal',verb:'Take',vis:()=>G.q.journal&&G.q.journal.stage===0,act:()=>{sfx('get');toast('You found the journal.');setStage('journal',1)}},
  {id:'p1',map:'valley',x:2,y:8,kind:'item',icon:'plank',verb:'Take',vis:()=>!G.taken.p1,act:plank('p1')},
  {id:'p2',map:'valley',x:5,y:26,kind:'item',icon:'plank',verb:'Take',vis:()=>!G.taken.p2,act:plank('p2')},
  {id:'p3',map:'valley',x:24,y:24,kind:'item',icon:'plank',verb:'Take',vis:()=>!G.taken.p3,act:plank('p3')},
  {id:'bridge',map:'valley',x:27,y:16,kind:'spot',verb:'Examine',vis:()=>!G.flags.bridge,act:bridgeSpot},
  {id:'sign1',map:'valley',x:21,y:9,kind:'sign',verb:'Read',act:()=>say(null,'NORTH WALL. Trail to the Forest of Doubt. Rope required. Climb rested.')},
  {id:'sign2',map:'valley',x:18,y:15,kind:'sign',verb:'Read',act:()=>say(null,'Base Camp: south. Bridge: east. Old well: south-west.')},
  {id:'cairn',map:'valley',x:36,y:25,kind:'cairn',verb:'Examine',vis:()=>has('mirror'),act:cairn},
  {id:'mirror',map:'house',x:5,y:1,kind:'spot',verb:'Look',act:mirror}],
 hint(){const q=G.q;
  if(!q.journal)return {text:'Talk to Maren, by the fire.',at:['valley',18,18]};
  if(!q.bridge)return {text:'Find Oru the fisher by the bridge, east along the path.',at:['valley',25,17]};
  if(!q.mirror)return {text:'Talk to Maren at Base Camp.',at:['valley',18,18]};
  return null},
 /* Teaching pages: ideas in plain words; quotes are Vivekananda's own, from The Complete Works (CW) */
 wisdom:[
  {id:'presence',title:'Who You Are Speaks First',facet:'heart',chapter:'It Is Personality That Matters',ref:'CW ii, 13-15',unlock:()=>done('journal'),
   idea:'Two people can say exactly the same words and leave completely different marks. Vivekananda noticed that what moves others is mostly the whole person: how they think, feel and act. Words carry only part of it.',
   quote:'the personality of the man is two-thirds, and his intellect, his words, are but one-third.',
   where:'Maren trusted you with her journal because of what you did, not because of anything you said about yourself.'},
  {id:'deeds',title:'Feeling Has to Become Doing',facet:'hand',chapter:'It Is Personality That Matters',ref:'CW vi, 49',unlock:()=>done('bridge'),
   idea:'Caring about a problem and understanding it are not enough on their own. Vivekananda wanted people who carry their feeling and understanding all the way through into actual work. A developed person finishes the job.',
   where:'Oru grumbled about the bridge for a week. You fixed it, one plank at a time.'},
  {id:'own',title:'A Self of Your Own',facet:'head',chapter:'Imitation Is Bad',ref:'CW v, 463',unlock:()=>done('mirror'),
   idea:'Learn from everyone, but do not become a copy of anyone. Take what others can teach you, then shape it to your own nature and keep what is truly yours. Labels other people hand you are information, not instructions.',
   quote:'when we take anything from others, we must mould it after our own way.',
   where:'Tolo said you were a natural. Oru said you would turn back. In the mirror, neither label fitted.'},
  {id:'whole',title:'Head, Heart and Hand',chapter:'It Is Personality That Matters',ref:'CW vi, 49',unlock:()=>done('journal')&&done('bridge')&&done('mirror'),
   idea:'This is his picture of a developed person: a heart that feels for others, a head that finds the meaning of things, and hands that turn both into deeds. Growth means training all three together, not one at the cost of the others.',
   quote:'Such a combination of head, heart, and hand is what we want.',
   where:"The valley gave you one of each: Maren's journal (heart), the mirror (head), the bridge (hand)."},
  {id:'layers',title:'Layers of a Person',facet:'hand',chapter:'Different Layers of Personality',ref:'CW i, 11',unlock:()=>done('trail'),
   idea:'The tradition Vivekananda taught describes a person in layers: the body and senses, the energy that keeps them running, the thinking and feeling mind, the deciding intellect, and deepest of all the real Self. The body is an instrument to look after. It is not the one in charge.',
   quote:'matter is your servant, not you the servant of matter.',
   where:'The North Wall punished a tired body. You rested first, because the climber depends on the instrument.'},
  {id:'lions',title:'Lions, Not Sheep',chapter:'Man Is Divine',ref:'CW i, 11',unlock:()=>G.found.includes('cairn'),
   idea:"Vivekananda refused to call anyone a sinner or weak by nature. His central message was that every person is potentially divine: already whole underneath, with growth meaning letting that show. You do not have to become someone else to be worth something.",
   quote:'Come up, O lions, and shake off the delusion that you are sheep',
   where:'R. climbed hoping to become someone else, and went home the same person, "on better terms".'}],
 check:{who:'Maren',
  intro:'You have seen a good deal of the valley. Let us see what stayed with you.',
  outro:'Good. Keep those close. The mountain asks the same questions, in harder ways.',
  qs:[
   {q:'What did Vivekananda say makes a whole person?',opts:['A strong body and a sharp mind.','Head, heart and hand, working together.','Being liked by the people around you.'],a:1,
    why:'Yes. Feeling, understanding, and doing. Any one of them alone leaves a person lopsided.',
    no:['Those help, but he wanted more: a heart that feels, and hands that act on it.',null,'Being liked comes and goes. He was talking about what the person is.']},
   {q:'Tolo calls you a natural. Oru says you will turn back. What does the teaching suggest you do with labels like these?',opts:['Believe the kinder one.','Learn what you can from them, then shape yourself your own way.','Prove the unkind one wrong, whatever it takes.'],a:1,
    why:'That is it. Take what is useful from other people, and keep what is your own.',
    no:['A kind label is still a borrowed one.',null,'Then Oru would be the one steering you. Better to steer yourself.']},
   {q:'Why rest at the fire before the North Wall?',opts:['The body is an instrument. Look after it and it carries you.','The body is all you are, so protect it above everything.','No reason. Resting is a waste of time.'],a:0,
    why:'Yes. The body is the outermost layer. You are more than it, and it still needs care.',
    no:[null,'He taught that you are more than the body. Still worth caring for, though.','The wall disagreed, if you remember.']}]}
});
