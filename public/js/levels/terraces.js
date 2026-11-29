'use strict';
/* ============ LEVEL 5: TERRACES OF WORK ============
   Book: Take the Whole Responsibility (ch. 10), How to Work (11), Work Like a Master (12),
         Doing Good to This World (13), Unselfishness Will Bring Success (14), It Is Love That Pays (15).
   Idea: work like a master, not a slave: for the work's sake, calmly, not for the pay or praise;
         take responsibility instead of blaming; give and expect nothing back; love makes duty light.
   Mechanics: CARRYING STONES for the broken wall, first with Hira's pay tally (slower, tiring, and every
         delivery interrupted by sums), then without it (faster, lighter). THE BROKEN CHANNEL: only owning the
         repair, not blaming, unlocks it. SAPLINGS that fruit after you have gone. Small choices at the soup
         line and with an ungrateful traveller. */

/* K wall, S steps, L rubble (1-6: wall gap, built one stone at a time), h tilled soil,
   I flooded soil (slow, dries when the channel is mended), a path back down to the lake */
const GAP_X=18,STONES_TALLY=3,STONES_FREE=3,BREACHES=[[36,23],[36,25],[36,30]],SAPS=[[9,16],[13,16],[17,16],[21,16]];
const carrying=()=>!!G.flags.carry;
const terracesDone=()=>done('wall')&&done('channel')&&done('orchard');
function buildTerraces(){const W=40,H=34,g=[];
 for(let y=0;y<H;y++){g[y]=[];for(let x=0;x<W;x++)g[y][x]='h'}
 const R=(x0,y0,x1,y1,c)=>{for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)g[y][x]=c};
 for(let y=4;y<=12;y++)for(let x=1;x<=36;x++)g[y][x]=h2(x+700,y)%7===0?',':'.';
 R(1,13,36,13,'K');R(19,13,20,13,'S');
 R(1,20,36,20,'K');R(5,20,6,20,'S');R(33,20,34,20,'S');for(let i=0;i<6;i++)g[20][GAP_X+i]=String(i+1);
 R(1,27,36,27,'K');R(8,27,9,27,'S');R(30,27,31,27,'S');
 R(26,28,35,32,'I');
 R(37,4,37,32,'W');
 for(const [x,y] of [[2,5],[5,9],[30,6],[34,10],[12,4],[27,11]])g[y][x]='T';
 R(0,0,39,3,'Y');R(0,0,0,33,'Y');R(38,0,39,33,'Y');R(0,33,39,33,'Y');R(19,33,20,33,'a');R(16,3,17,3,'j');
 return {w:W,h:H,g,name:'TERRACES OF WORK',sky:P.navy,weather:true,exits:{up:[16,3],down:[19,33]},
  /* j: the path up to the ridge opens once all three terrace jobs are done */
  swap:c=>c>='1'&&c<='6'?((G.wallN||0)>=+c?'K':'L'):c==='I'&&G.flags.drained?'h':c==='j'&&!terracesDone()?'Y':c,
  get speed(){const f=feet(),c=tileAt('terraces',f[0],f[1]);if(c==='I')return 30;if(!carrying())return 60;return G.flags.tally?(G.st<=1?20:40):54},
  onStep(c,f,dt){if(c==='a'){leaveTerraces();return}
   if(c==='j'){if(enterRidge())run(ridgeIntro);return}
   if(carrying()&&G.flags.tally){G.st=Math.max(0,G.st-12*dt);if(G.st<=0&&!G.flags.tallyTired){G.flags.tallyTired=1;toast('Your arms ache. You keep working out what the stone is worth.')}}},
  onLoad(){},
  drawPlayer(x,y,dir,fr){person(x,y,dir,fr,C_PLAYER);if(carrying()){r(x+3,y-6,10,6,P.gray);r(x+4,y-5,8,2,P.lgray);r(x+3,y-1,2,2,C_PLAYER.skin);r(x+11,y-1,2,2,C_PLAYER.skin)}},
  hudExtra(){if(carrying()&&G.flags.tally){ctx.fillStyle=P.yellow;ctx.font='bold 8px "Courier New",monospace';ctx.fillText('TALLY '+(G.tallyCoins||0),64,30)}}}}

/* ---------------- the wall: with the tally, then without ---------------- */
async function stonePile(){const s=G.q.wall;
 if(!s||s.stage<1||s.stage>2){await say(null,'A pile of squared stones from the old wall.');return}
 if(carrying()){await say(null,'You already have a stone. One at a time.');return}
 G.flags.carry=1;sfx('get');toast(G.flags.tally?'You heave up a stone. Two coins, Hira said. Or was it three for the big ones?':'You heave up a stone.')}
async function setStone(){const s=G.q.wall;
 if(!s||s.stage<1){await say(null,'A gap in the terrace wall, full of rubble.');return}
 if(s.stage>2){await say(null,'The wall is whole again. You can hardly tell which stones are new.');return}
 if(!carrying()){await say(null,'The gap in the wall. Fetch a stone from the pile by the west steps.');return}
 G.flags.carry=0;G.wallN=(G.wallN||0)+1;sfx('fix');
 if(G.flags.tally){G.tallyCoins=(G.tallyCoins||0)+2;
  await say('Hira','One more. That is '+G.tallyCoins+' coins on your tally.');
  await say(null,['Bao was paid three for a stone that looked smaller than yours. You find you are working it out.','You count the coins again on the walk back. It does not take long, and you do it anyway.','Two coins. You wonder whether Hira is rounding down.'][(G.wallN-1)%3]);
  if(G.wallN>=STONES_TALLY){
   await say('Bao','You are carrying two loads there, friend. The stone, and the tally. The stone is the lighter one.');
   await say('Bao','Try the next three the way I do. Set the stone because the wall needs it. Let Hira do the counting.');
   G.flags.tally=0;G.flags.tallyTired=0;setStage('wall',2);remember('On the terraces, you carried '+STONES_TALLY+' stones counting the pay.')}}
 else{toast('The stone sits square. The wall is a little higher.');
  if(G.wallN>=STONES_TALLY+STONES_FREE){await say(null,'The last stone drops into place. The wall is whole. You notice you did not count anything at all for the last three.');setStage('wall',3);remember('On the terraces, you carried '+STONES_FREE+' more stones without counting anything.')}}
 saveGame()}
async function hira(){const s=G.q.wall;
 if(!s){await say('Hira','Busy season.');return}
 if(s.stage===0){
  await say('Hira','A climber! Good, I need hands. The spring rains brought down a stretch of the middle wall. Six stones should do it.');
  await say('Hira','I pay by the stone. Two coins each. I keep a tally, see, right here. Fetch from the pile by the west steps, set them in the gap.');
  G.flags.tally=1;setStage('wall',1);return}
 if(s.stage===1){await say('Hira','The tally says '+(G.tallyCoins||0)+' coins so far. The wall says it needs more stone.');return}
 if(s.stage===2){await say('Hira','Bao has a way of carrying stone. Faster than anyone, and he never asks me about the tally.');return}
 if(!s.done){await say('Hira','Six stones. The second three went in faster than the first, I noticed. Here, your coins.');
  await say('Hira','Funny. The ones who watch the tally always seem slowest. Bao has never once asked me what he is owed.');
  completeQuest('wall');return}
 if(!G.checks.terraces&&done('channel')&&done('orchard')){const c=await choose('Hira: "You have done a season\'s work in a day. Five questions before you go up?"',['Go on.','Later.']);if(c===0){await runCheck('terraces');return}}
 await say('Hira','The terraces have never looked better. Do not tell Bao I said so.')}
async function bao(){const s=G.q.wall;
 if(!s||s.stage<3){await say('Bao','Stone does not care who carries it. That is the nice thing about stone.');return}
 if(!G.flags.baoWhy){G.flags.baoWhy=1;
  await say('Bao','Why do I carry stone, at my age? Hira asks me that too.');
  await say('Bao','My granddaughter\'s rice grows on the terrace below that wall. Every stone I set, I set for her. It makes them lighter. Duty is heavy work until there is love in it.');
  await say('Bao','Hira calls me her best worker. I only carry stones. But I carry them properly.');saveGame();return}
 await say('Bao','You carry stone properly now, too. I saw.')}

/* ---------------- the broken channel: responsibility ---------------- */
async function trio(){const s=G.q.channel;
 if(!s){await say('Pema','Not now. We are working out whose fault this is.');return}
 if(s.stage===0){
  await say('Oskar','I told you the channel bank was weak. I told everyone.');
  await say('Lio','You "told everyone" after it broke, Oskar.');
  await say('Pema','Whoever was meant to check it should be the one to fix it. Climber, you tell us. Whose fault is it?');
  const c=await choose('Whose fault is it?',['The rain\'s. Nobody could have stopped that rain.','Whoever was meant to check the channel.','Mine, probably. I am useless at this sort of thing.','I do not know whose it was. Fixing it can be mine.']);
  if(c!==3){await say(null,['Blaming the rain feels fair, and leaves the water exactly where it is: on the terrace.','Pointing at someone else gives the argument a new direction and the flood no change at all. Blame weakens the one who throws it.','Calling yourself useless is not taking responsibility; it is just blame aimed inward. It makes you weaker, not the channel stronger.'][c]);
   await say('Pema','Well, that settles nothing. The water is still coming.');return}
  await say(null,'Nobody says anything for a moment. Then Oskar picks up a shovel. So does Lio. Pema mutters, and fetches turf.');
  await say('Pema','The rain did half of it. We did the other half, leaving the bank weak all winter. Our half we can do something about.');
  remember('At the flooded terrace, asked whose fault it was, you said fixing it could be yours.');
  setStage('channel',1);return}
 if(s.stage===1){await say('Lio','Three breaches in the channel bank, along the east side. We are holding back the worst of it.');return}
 if(!s.done){await say('Pema','Drying out already. Funny how fast it goes once someone just starts.');completeQuest('channel');return}
 await say('Oskar','I said the bank was weak, you know. I said so.')}
function breach(i){return async()=>{const s=G.q.channel,k='br'+i;
 if(G.flags[k]){await say(null,'The mended bank holds. Water runs where it should.');return}
 if(!s||s.stage<1){await say(null,'Water pours through a gap in the channel bank, down onto the lower terrace.');return}
 await say(null,'You pack stones and turf into the gap, and stamp it down, until the water stays where it belongs.');
 G.flags[k]=1;sfx('fix');const n=BREACHES.filter((b,j)=>G.flags['br'+j]).length;toast('Breaches mended: '+n+'/3');
 if(n>=3){G.flags.drained=1;setStage('channel',2);await say(null,'The last breach closes. Below, the flood starts to drain away into the soil.')}
 saveGame()}}

/* ---------------- saplings: trees for someone else ---------------- */
async function nima(){const s=G.q.orchard;
 if(!s){await say('Nima','Bare terrace, this one. Not for long.');return}
 if(s.stage===0){
  await say('Nima','I am planting an orchard. Apricots. They will fruit in ten years, maybe twelve.');
  await say('Nima','I will not be here to eat them, and neither will you, I expect. Plant a few with me anyway?');
  setStage('orchard',1);return}
 if(s.stage===1){await say('Nima',SAPS.filter((p,i)=>G.flags['sap'+i]).length+' of four planted. The holes are marked with sticks.');return}
 if(s.stage===2){await say('Nima','Off you go, then. Trees do their growing when nobody is watching.');return}
 if(!s.done){await say('Nima','Look at them. They did all that while you were away, and they did not need you to see it.');
  await say('Nima','Someone will eat apricots off these one day. They will not know your name. That is rather the point.');
  completeQuest('orchard');return}
 await say('Nima','Water them if you pass. Or do not. They are not keeping score.')}
function sapling(i){return async()=>{const s=G.q.orchard,k='sap'+i;
 if(G.flags[k]){await say(null,G.flags.grown?'A young apricot tree, already taller than you expected.':'A sapling, newly planted, tied to its stick.');return}
 if(!s||s.stage<1){await say(null,'A stick marking a hole in the soil.');return}
 G.flags[k]=1;sfx('get');const n=SAPS.filter((p,j)=>G.flags['sap'+j]).length;toast('Saplings planted: '+n+'/4');
 if(n>=4){setStage('orchard',2);await say(null,'Four saplings in a row, tied to their sticks. They look very small.')}
 saveGame()}}

/* ---------------- small choices: the soup line, the traveller ---------------- */
async function sona(){
 if(G.flags.soupLast){await say('Sona','Plenty more tomorrow. Bao says you ate from his bowl. He looked pleased about it.');return}
 await say('Sona','Soup\'s on! Line up, everyone, there is enough if nobody is greedy.');
 const c=await choose('Where do you stand in the line?',['Push to the front. I have worked hard.','Somewhere in the middle.','At the back. Let the others eat first.']);
 if(c===2){G.flags.soupLast=1;
  await say(null,'By the time you reach the pot, it is nearly empty. Sona scrapes out what is left. Bao, without a word, tips half his bowl into yours.');
  await say(null,'It is the best soup you have had on the mountain.');bump('humility');remember('In the soup line, you went last.');saveGame();return}
 await say(null,c===0?'You eat quickly at the front. It tastes of not very much. Behind you, the line is slow and patient.':'You eat in the middle of the line. It is fine soup.');
 await say('Sona','Second pot is on. Line up again if you like.')}
async function kel(){
 if(G.flags.kelDone){await say('Kel','...');return}
 await say('Kel','You. Climber. Got any bread?');
 const c=await choose('Give Kel your bread?',['Give it to him.','Keep it.']);
 if(c===1){await say('Kel','Thought not.');return}
 await say(null,'Kel takes the bread, turns, and walks off chewing. Not a word of thanks.');
 const d=await choose('What do you do?',['Call after him: "You could say thank you!"','Stand there feeling cheated.','Nothing. You gave it; that is the end of it.']);
 if(d===2){G.flags.kelDone=1;await say(null,'You gave him what you had to give. Whether he is grateful is his business, not yours. The bread was only passing through your hands.');
  bump('humility');remember('You gave Kel your bread, and asked nothing back.');saveGame();return}
 await say(null,d===0?'He does not turn round. Your bread is gone, and now your peace of mind is going after it.':'Expecting thanks turned a gift into a trade. He never agreed to the trade.');
 await say('Kel','Got any more?');}

/* ---------------- arriving and leaving ---------------- */
async function terracesIntro(){ach('terrIn');
 await say(null,'Above the lake, the mountainside has been cut into long green steps, each held up by a stone wall. People are working on every one of them.');
 startQuest('wall');startQuest('channel');startQuest('orchard')}
function enterTerraces(){const p=place(19,31);G.map='terraces';G.x=p.x;G.y=p.y;G.dir='up';G.flags.terrVisited=1;G.flags.carry=0;G.cp={map:'terraces',x:p.x,y:p.y};clearKeys();tired=false;
 if(G.q.orchard&&G.q.orchard.stage===2&&G.flags.leftAfterPlanting){G.flags.grown=1;setStage('orchard',3);toast('Up on the top terrace, the saplings have grown while you were away.')}
 saveGame();return !G.q.wall}
function leaveTerraces(){const p=place(6,3);G.map='lake';G.x=p.x;G.y=p.y;G.dir='down';G.flags.carry=0;if(G.q.orchard&&G.q.orchard.stage===2)G.flags.leftAfterPlanting=1;G.cp={map:'lake',x:p.x,y:p.y};clearKeys();lastTile='';toast('You walk back down to the lake.');saveGame()}

/* ---------------- art ---------------- */
defineLevel({id:'terraces',name:'Terraces of Work',
 maps:{terraces:buildTerraces()},
 travel:{label:'Terraces of Work, the lowest terrace',reached:()=>!!G.flags.terrVisited,go:()=>{if(enterTerraces())run(terracesIntro)}},
 solid:'KL',
 tiles:{
  h:(x,y,tx,ty,h)=>{r(x,y,16,16,P.orange);r(x,y+3,16,1,P.purple);r(x,y+8,16,1,P.purple);r(x,y+13,16,1,P.purple);if(ty>=14&&ty<=26&&h%3===0){r(x+3+h%8,y+4,2,3,P.green);r(x+9-h%5,y+9,2,3,P.lgreen)}},
  I:(x,y,tx,ty,h)=>{r(x,y,16,16,P.orange);r(x+1,y+2,14,11,P.blue);r(x+(h+((T*3)|0))%10,y+5,4,1,P.lblue);r(x+3,y+12,10,1,P.purple)},
  K:(x,y,tx,ty,h)=>{r(x,y,16,16,P.gray);r(x,y+5,16,1,P.dgray);r(x,y+11,16,1,P.dgray);r(x+(tx%2?4:10),y,1,5,P.dgray);r(x+(tx%2?11:3),y+6,1,5,P.dgray);r(x+7,y+12,1,4,P.dgray);r(x,y,16,1,P.lgray)},
  S:(x,y,tx,ty,h)=>{r(x,y,16,16,P.lgray);for(let i=0;i<4;i++)r(x,y+i*4+3,16,1,P.gray)},
  L:(x,y,tx,ty,h)=>{r(x,y,16,16,P.orange);r(x+1,y+6,6,5,P.gray);r(x+8,y+9,7,5,P.dgray);r(x+4,y+11,5,4,P.lgray);r(x+10,y+4,4,3,P.gray)},
  a:(x,y,tx,ty,h)=>{r(x,y,16,16,P.lgray);r(x+7,y+3,2,6,P.white);r(x+5,y+7,6,1,P.white);r(x+6,y+8,4,1,P.white)},
  j:(x,y,tx,ty,h)=>{r(x,y,16,16,P.lgray);r(x+h%12,y+(h>>4)%12,4,3,P.gray);r(x+7,y+6,2,7,P.white);r(x+5,y+8,6,1,P.white);r(x+6,y+7,4,1,P.white)}},
 entArt:{
  pile:(e,x,y)=>{r(x+1,y+8,14,7,P.gray);r(x+3,y+4,10,5,P.lgray);r(x+2,y+9,5,2,P.dgray);r(x+9,y+11,5,2,P.dgray);r(x+6,y+5,4,2,P.gray)},
  breach:(e,x,y)=>{if(G.flags['br'+BREACHES.findIndex(b=>b[0]===e.x&&b[1]===e.y)]){r(x+2,y+6,12,8,P.gray);r(x+3,y+5,10,2,P.green);return}
   const o=((T*6)|0)%3;r(x+8,y+2,8,4,P.blue);r(x+3,y+5+o,10,2,P.lblue);r(x+1,y+10,14,4,P.lblue);r(x+5,y+11+o,3,1,P.white)},
  sap:(e,x,y)=>{const i=SAPS.findIndex(s=>s[0]===e.x&&s[1]===e.y);r(x+7,y+6,1,9,P.lgray);if(!G.flags['sap'+i])return;
   if(G.flags.grown){r(x+7,y+6,2,9,P.purple);r(x+2,y,12,8,P.green);r(x+4,y-2,8,3,P.lgreen);r(x+4,y+3,2,2,P.orange);r(x+10,y+2,2,2,P.orange)}else{r(x+6,y+9,3,6,P.purple);r(x+4,y+6,7,4,P.green)}},
  pot:(e,x,y)=>{r(x+3,y+7,10,8,P.dgray);r(x+2,y+6,12,2,P.gray);r(x+5,y+13,6,2,P.red);r(x+6+((T*2)|0)%2,y+1,2,4,P.lgray)}},
 ach:{terrIn:'Reached the Terraces of Work'},
 quests:[
  {id:'wall',title:'The Terrace Wall',attr:'discipline',facet:'hand',
   stages:[{text:'Find Hira, the terrace steward, on the middle terrace.',at:['terraces',12,24]},
    {text:'Carry stones from the pile to the gap in the wall, for Hira\'s pay.',at:()=>carrying()?['terraces',20,21]:['terraces',3,23],prog:()=>(G.wallN||0)+'/'+STONES_TALLY},
    {text:'Carry three more stones the way Bao does: no tally.',at:()=>carrying()?['terraces',20,21]:['terraces',3,23],prog:()=>Math.max(0,(G.wallN||0)-STONES_TALLY)+'/'+STONES_FREE},
    {text:'Tell Hira the wall is whole.',at:['terraces',12,24]}],
   lesson:'The stone is lighter than the tally.',
   real:{attr:'discipline',task:'Do one task today without checking how it is going until it is finished: no messages, scores, likes or clock-watching in the middle.',prompts:['What did you want to check most?','Was the work different without checking?']}},
  {id:'channel',title:'The Broken Channel',attr:'courage',facet:'head',
   stages:[{text:'Find out why the lower terrace is flooding.',at:['terraces',22,29]},
    {text:'Mend the three breaches in the channel bank, on the east side.',at:()=>{const i=BREACHES.findIndex((b,j)=>!G.flags['br'+j]);return i<0?null:['terraces',BREACHES[i][0],BREACHES[i][1]]},prog:()=>BREACHES.filter((b,j)=>G.flags['br'+j]).length+'/3'},
    {text:'Tell Pema the flood is draining.',at:['terraces',22,29]}],
   lesson:'Whoever broke it, the fixing can be mine.',
   real:{attr:'courage',task:'Think of one problem you have been blaming on someone or something else. Write down the part of it that is yours, and one step you can take on that part this week.',prompts:['What was your part?','What is the step, and when will you take it?']}},
  {id:'orchard',title:'Trees for Someone Else',attr:'humility',facet:'heart',
   stages:[{text:'Talk to Nima on the top terrace.',at:['terraces',27,16]},
    {text:'Plant four apricot saplings with Nima.',at:()=>{const i=SAPS.findIndex((s,j)=>!G.flags['sap'+j]);return i<0?null:['terraces',SAPS[i][0],SAPS[i][1]]},prog:()=>SAPS.filter((s,j)=>G.flags['sap'+j]).length+'/4'},
    {text:'Leave the terraces for a while, then come back.',at:['terraces',19,33]},
    {text:'See what grew, and tell Nima.',at:['terraces',27,16]}],
   lesson:'Plant for people who will never know your name.',
   real:{attr:'humility',task:'Do one genuinely helpful thing today that nobody will ever know was you.',prompts:['What did you do?','Did it feel different from help that gets noticed?']}}],
 ents:[
  {id:'hira',map:'terraces',x:12,y:24,kind:'npc',verb:'Talk',col:{hair:P.purple,skin:P.yellow,body:P.green,legs:P.dgray},act:hira},
  {id:'bao',map:'terraces',x:5,y:25,kind:'npc',verb:'Talk',col:{hair:P.white,skin:P.orange,body:P.gray,legs:P.purple},act:bao},
  {id:'pile',map:'terraces',x:3,y:23,kind:'pile',solid:true,verb:'Lift a stone',act:stonePile},
  {id:'gap',map:'terraces',x:20,y:21,kind:'spot',verb:'Set the stone',act:setStone},
  {id:'sona',map:'terraces',x:26,y:24,kind:'npc',verb:'Talk',col:{hair:P.red,skin:P.yellow,body:P.white,legs:P.navy},act:sona},
  {id:'pot',map:'terraces',x:27,y:24,kind:'pot',solid:true},
  {id:'pema',map:'terraces',x:22,y:29,kind:'npc',verb:'Talk',col:{hair:P.navy,skin:P.orange,body:P.red,legs:P.dgray},act:trio},
  {id:'oskar',map:'terraces',x:23,y:31,kind:'npc',verb:'Talk',col:{hair:P.orange,skin:P.yellow,body:P.blue,legs:P.navy},act:trio},
  {id:'lio',map:'terraces',x:20,y:31,kind:'npc',verb:'Talk',col:{hair:P.dgray,skin:P.orange,body:P.lgreen,legs:P.purple},act:trio},
  ...BREACHES.map((b,i)=>({id:'breach'+i,map:'terraces',x:b[0],y:b[1],kind:'breach',solid:true,verb:'Mend',act:breach(i)})),
  {id:'nima',map:'terraces',x:27,y:16,kind:'npc',verb:'Talk',col:{hair:P.lgray,skin:P.orange,body:P.teal,legs:P.dgray},act:nima},
  ...SAPS.map((s,i)=>({id:'sap'+i,map:'terraces',x:s[0],y:s[1],kind:'sap',verb:'Plant',act:sapling(i)})),
  {id:'kel',map:'terraces',x:20,y:7,kind:'npc',verb:'Talk',col:{hair:P.dgray,skin:P.yellow,body:P.purple,legs:P.ink},act:kel},
  {id:'signRidge',map:'terraces',x:19,y:4,kind:'sign',verb:'Read',act:()=>say(null,terracesDone()?'Up the path: THE RIDGE OF THE IDEAL.':'Up the path: THE RIDGE OF THE IDEAL. Hira keeps the gate shut until the terrace work is done.')}],
 hint(){if(terracesDone()&&!G.q.ridge)return {text:'The terraces are in good order. Take the path up to the Ridge of the Ideal.',at:['terraces',16,3]};return null},
 wisdom:[
  {id:'master',title:'Work Like a Master',facet:'hand',chapter:'Work Like a Master',ref:'CW i, 57',unlock:()=>G.q.wall&&G.q.wall.stage>=3,
   idea:'Everyone works. The question is how. Vivekananda said most work is slave\'s work: done for the whip, the pay or the applause, and it brings misery. Work done freely, for its own sake or out of love, is a master\'s work. "I work for work\'s sake" is easy to say, he added, and very hard to do.',
   quote:'you should work like a master and not as a slave',
   where:'Three stones counting the tally, slow and heavy; three more without it, and they went in faster.'},
  {id:'calm',title:'Calm Hands Do the Most Work',facet:'hand',chapter:'How to Work',ref:'CW ii, 292-93; vii, 508',unlock:()=>done('wall'),
   idea:'Passion and agitation feel like energy, but he said they waste it: the calmer the mind, the more work gets done. And no work is petty. A person should be judged not by which duty they have, but by how they do it. Doing the duty nearest to you, well, is how strength grows.',
   quote:'It is the calm, forgiving, equable, well-balanced mind that does the greatest amount of work.',
   where:'Bao "only carries stones", and Hira calls him her best worker.'},
  {id:'blame',title:'Take the Whole Responsibility',facet:'head',chapter:'Take the Whole Responsibility',ref:'CW ii, 7; ii, 225',unlock:()=>G.q.channel&&G.q.channel.stage>=1,
   idea:'Blaming others feels like a relief, but Vivekananda said it only weakens the one who blames. Every blow we receive takes two halves: the world does one, we do the other. We cannot control the world\'s half. Our own half is in our hands, and that is the hopeful part.',
   quote:'blame none for your own faults, stand upon your own feet',
   where:'At the flooded terrace, blaming the rain, someone else, or yourself changed nothing. "Fixing it can be mine" did.'},
  {id:'love',title:'Love Greases the Wheels',facet:'heart',chapter:'It Is Love That Pays',ref:'CW iv, 367; i, 67',unlock:()=>!!G.flags.baoWhy,
   idea:'Duty on its own is seldom sweet, he said: it grinds. Love is what makes it run smoothly. Money, name and fame do not pay in the end. Love and character do.',
   quote:'It is love that pays',
   where:'Bao sets every stone for his granddaughter. He says it makes them lighter.'},
  {id:'give',title:'Give, and There It Ends',facet:'heart',chapter:'Doing Good to This World',ref:'CW ii, 5-6',unlock:()=>!!G.flags.kelDone,
   idea:'Give what you have to give, and expect nothing back: not even thanks. Then ingratitude cannot hurt you, because you never thought you had a right to anything in return. He compared giving to a river emptying into the sea and being filled again.',
   quote:'Ask nothing; want nothing in return.',
   where:'Kel took your bread without a word of thanks, and you let that be the end of it.'},
  {id:'giver',title:'It Is the Giver Who Is Blessed',facet:'heart',chapter:'Doing Good to This World',ref:'CW i, 76',unlock:()=>done('orchard'),
   idea:'We imagine that helping others is a favour to them. Vivekananda turned it round: the world will manage without our help, and helping is really how we grow. So be grateful for the chance to give, rather than proud of having given.',
   quote:'It is not the receiver that is blessed, but it is the giver.',
   where:'You planted apricot trees you will never eat from. They grew while you were away.'},
  {id:'unselfish',title:'I Will Be Last',facet:'heart',chapter:'Unselfishness Will Bring Success',ref:'CW v, 240; iii, 143',unlock:()=>!!G.flags.soupLast,
   idea:'Selfishness, "I first, more for me", he called the chief obstacle. The unselfish person says "I will be last". He also noticed that behind every real success there is great sincerity, and that how unselfish someone is shows how far they will go.',
   quote:'The degree of unselfishness marks the degree of success everywhere.',
   where:'You stood at the back of the soup line. Bao shared his bowl.'}],
 check:{who:'Hira',
  intro:'Five questions. I will not even keep a tally.',
  outro:'Good. Go on up, if you are going. The terraces will manage.',
  qs:[
   {q:'What makes work "slave\'s work", in Vivekananda\'s sense?',opts:['Hard physical labour.','Working for what you will get back: pay, praise, applause.','Working for other people.'],a:1,
    why:'Yes. The same stone can be carried as a slave or as a master. The difference is in why.',
    no:['Bao\'s work is hard, and it is a master\'s work.',null,'Work for others can be the freest work of all, if nothing is wanted back.']},
   {q:'Which mind gets the most work done?',opts:['An excited, passionate one.','An angry, driven one.','A calm, balanced one.'],a:2,
    why:'That is it. Agitation spends the energy that should go into the work.',
    no:['Excitement feels like energy, and mostly leaks away as feeling.','Anger breaks the worker before it builds anything.',null]},
   {q:'Something has gone wrong and several people played a part. What does the teaching suggest?',opts:['Find out who is to blame first.','Take responsibility for your part, and act on it.','Blame yourself for all of it.'],a:1,
    why:'Yes. Your half is the half you can do something about.',
    no:['That is where the trio started, and the water kept coming.',null,'Blaming yourself is still blame. It weakens; it does not mend.']},
   {q:'You give something and get no thanks. What then?',opts:['Remind them to say thank you.','Stop giving to ungrateful people.','Give, and there it ends.'],a:2,
    why:'Yes. Expecting nothing means ingratitude cannot touch you.',
    no:['Then the gift was really a trade.','He said give anyway: the giver is the one who gains.',null]},
   {q:'According to Vivekananda, who is blessed by a gift?',opts:['The giver.','The receiver.','Nobody, really.'],a:0,
    why:'Yes. Be grateful for the chance to give.',
    no:[null,'That is how it looks. He turned it the other way round.','Someone is. Think of the apricot trees.']}]}
});
