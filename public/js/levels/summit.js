'use strict';
/* ============ LEVEL 7: THE SUMMIT ============
   Book: Be Free (ch. 25), March On! (ch. 26), Man Is Divine (ch. 4).
   Idea: do not brood over past deeds, good or bad: what is done is done; nothing has power over you unless you
         allow it; the sign of freedom is a mind that stays the same in success and defeat. What is strong and good
         in you was always within you. And the climb does not stop at the top: march on.
   Mechanics: ECHOES on the snowfield: memories of your own climb, proud ones and shameful ones, stand in the gaps
         between the rocks. Hold on to one and it comes with you, heavy; let it go and it fades. The LAST PITCH cannot
         be climbed carrying anything, good or bad. At the summit stone you SET DOWN THE PACK, item by item, then see
         THE VIEW of the whole climb, and choose: begin again (New Game+, the journal kept) or stay and keep practising. */

const SW=20,SH=30,ECHO_ROWS=[25,22,19,16,13,10],ECHO_X=[10,7,12,8,11,9],PEAK=[9,2],SUMMIT_ENTRY=[9,27];
/* A snow, Z summit rock, V the path back down to the ridge */
function buildSummit(){const g=[];
 for(let y=0;y<SH;y++){g[y]=[];for(let x=0;x<SW;x++)g[y][x]='Z'}
 const open=(y,a,b)=>{for(let x=a;x<=b;x++)g[y][x]='A'};
 for(let y=1;y<=6;y++)open(y,5,14);            /* the summit plateau */
 for(let y=7;y<=9;y++)open(y,6,13);            /* the last pitch */
 for(let y=10;y<=28;y++){const i=ECHO_ROWS.indexOf(y);if(i>=0)g[y][ECHO_X[i]]='A';else open(y,y>=26?4:3,y>=26?15:16)}
 g[SH-1][9]='V';g[SH-1][10]='V';
 return {w:SW,h:SH,g,name:'THE SUMMIT',sky:P.blue,exits:{down:[9,SH-1]},
  get speed(){return Math.max(24,60-9*heldEchoes().length)},
  get hideInv(){return !!G.flags.packDown},
  onLoad(){},
  onStep(c,f){if(c==='V'){leaveSummit();return}
   if(f[1]<=8&&heldEchoes().length){run(slideBack);return}
   if(f[1]<=6&&!G.flags.summitTop){run(summitArrive)}},
  overlay(cx,cy){if(S.calm)return;ctx.globalAlpha=.7;for(let i=0;i<22;i++){const h=h2(i,57),x=((h%300)+Math.sin(T*.7+i)*8)%256,y=((h>>9)%240+T*(10+i%4*3))%224;r(x|0,y|0,1,1,P.white)}ctx.globalAlpha=1},
  drawPlayer(x,y,dir,fr){person(x,y,dir,fr,C_PLAYER);const held=heldEchoes();
   held.forEach((i,k)=>{const a=(S.calm?0:T*2)+k*2*Math.PI/held.length,c=G.echoes[i].good?P.yellow:P.lblue;r((x+6+Math.cos(a)*11)|0,(y+5+Math.sin(a)*5)|0,3,3,c)})}}}

/* ---------------- the echoes: your own climb, good and bad ---------------- */
const ECHO_GOOD=[()=>G.flags.stepDone&&'You held the rope for Tova at the Step.',()=>done('channel')&&'You mended the broken channel on the terraces.',()=>done('bridge')&&'You rebuilt the bridge in the valley.',
 ()=>done('lake')&&'You stilled the Lake of Impressions.',()=>done('pass')&&'You drove the cart the whole way up the pass.',()=>'You climbed all this way.'];
const ECHO_BAD=[()=>G.ridgeFalls&&'You fell '+G.ridgeFalls+(G.ridgeFalls>1?' times':' time')+' on the ridge.',()=>G.flags.lingered&&'You stayed far too long in the warm hut.',()=>G.falls&&'You slipped on the cliffs below.',
 ()=>'Every time you gave the wrong answer on the way up.',()=>'All the times you were slow, or unsure, or afraid.',()=>'The days you did not practise at all.'];
function makeEchoes(){const pick=(list,n)=>list.map(f=>f()).filter(Boolean).slice(0,n);const g=pick(ECHO_GOOD,3),b=pick(ECHO_BAD,3),out=[];
 for(let i=0;i<6;i++)out.push(i%2?{good:false,text:b[i>>1]}:{good:true,text:g[i>>1]});return out}
const heldEchoes=()=>Object.keys(G.echo||{}).filter(i=>G.echo[i]==='held').map(Number);
const echoesMet=()=>Object.keys(G.echo||{}).length;
async function echoTalk(i){const e=G.echoes[i];
 if(e.good){await say(null,'A warm light hangs in the gap between the rocks. In it you see yourself: '+e.text);
  await say('The echo','That was you. That was good. Keep it close; you will want to remember how good you were.')}
 else{await say(null,'A cold light hangs in the gap between the rocks. In it you see yourself: '+e.text);
  await say('The echo','That was you, too. Do not ever forget it. You should carry this.')}
 const c=await choose('What do you do with it?',['Hold on to it.','Let it go.']);
 G.echo=G.echo||{};
 if(c===0){G.echo[i]='held';remember('On the snowfield, you held on to a memory: "'+e.text+'"');toast('You carry it with you. It is heavier than it looks.');saveGame();return}
 G.echo[i]='free';
 if(e.good){G.flags.freeGood=1;await say(null,'You look at it a moment longer. It was good. It is done. You let it go, and it fades into the snow.')}
 else{G.flags.freeBad=1;await say(null,'You look at it. It happened, and it taught you what it had to teach. It has only the weight you give it. You let it go, and it fades into the snow.')}
 saveGame()}
async function slideBack(){const held=heldEchoes();
 const p=place(ECHO_X[5],11);G.x=p.x;G.y=p.y;G.dir='up';clearKeys();sfx('fall');G.flags.slid=(G.flags.slid||0)+1;
 await say(null,'The last pitch is steep, hard snow. Halfway up, what you are carrying drags at you, and you slide back down.');
 const kinds=new Set(held.map(i=>G.echoes[i].good));
 await say(null,kinds.size>1?'Pride and regret weigh exactly the same up here.':kinds.has(true)?'Even a good memory, held tight, is a weight. A chain of gold still binds.':'A regret, held tight, is a weight like any other.');
 const c=await choose('What you are carrying:',['Let it all go.','Keep it.']);
 if(c===1){await say(null,'You stand at the foot of the pitch, holding on.');saveGame();return}
 for(const i of held){G.echo[i]='free';if(G.echoes[i].good)G.flags.freeGood=1;else G.flags.freeBad=1}
 await say(null,'You open your hands. Good and bad go together, and the snow takes them. You feel light enough to climb anything.');saveGame()}

/* ---------------- the top ---------------- */
async function summitArrive(){G.flags.summitTop=1;ach('summit');completeQuest('free');
 await say(null,'The snow levels out. There is nothing above you now but sky.');
 await say(null,'The wind has dropped away completely. It is very quiet.');
 if(G.flags.tovaTop)await say(null,'A little later Tova limps up the last pitch behind you, and sits down on the snow, laughing for no reason at all.');
 startQuest('summit');saveGame()}
const PACK_LINES={
 compass:'It always pointed at the next thing to do. There will always be a next thing; now you know how to find it.',
 journal:'Every line you wrote is in it. The writing mattered more than the book.',
 boots:'Discipline, laced up every morning. The boots come off. The habit stays on.',
 mirror:'It showed you yourself, without the labels. You do not need it to see that any more.',
 rope:'Other people held you, and you held them. Leave the rope; keep the people.',
 lantern:'Faith in yourself, the light in the forest. The light was never in the glass.',
 reins:'The mind, held by your own judgement. Your hands remember how.'};
async function peakStone(){
 if(G.flags.packDown){await endingChoice(false);return}
 await say(null,'The summit stone is a plain cairn, built up over the years by everyone who got this far. There is nothing on it. No flag. No prize.');
 await say(null,'You take off your pack. One by one, you take out the things you carried up the mountain, and set them down on the stones.');
 for(const i of G.inv){const it=ITEMS[i];await say(null,it.name.toUpperCase()+'. '+(PACK_LINES[i]||it.means))}
 await say(null,'Last of all, the pack itself.');
 await say(null,'Your shoulders are light. You are not. What those things stood for, the light, the reins, the rope, the direction, was never in the pack. It was in the one who carried it.');
 G.flags.packDown=1;J.summits=(J.summits||0)+1;saveJournal();setStage('summit',1);
 remember('At the summit, you set your pack down.');saveGame();startView()}

/* ---------------- the view: the whole climb at once ---------------- */
const VIEW_LINES=[
 'From up here you can see the whole climb at once.',
 'The valley, where you found you were more than other people\'s labels. The forest, where you carried your own light. The pass, where you took the reins.',
 'The lake, where your habits wore their roads. The terraces, where you worked without counting. The ridge, where you fell, and got up, and went on.',
 'From up here they do not look like separate places. They are one mountain. And you were one person all the way up: head, heart and hand.',
 'Vivekananda had a picture for this: one infinite ocean, and each of us a wave rising out of it, each trying to show the whole ocean in its own shape.',
 'The summit was never a thing to own. It is a place to see from.'];
function wrapText(s,w){const out=[];let line='';for(const word of s.split(' ')){const t=line?line+' '+word:word;if(ctx.measureText(t).width>w&&line){out.push(line);line=word}else line=t}if(line)out.push(line);return out}
function startView(){scene={i:0,t:0,full:true,prompt:(TOUCH?'A':'E')+': go on',
 update(dt){this.t+=dt},
 key(k){if((k==='e'||k===' '||k==='Enter')&&this.t>.4){this.i++;this.t=0;sfx('blip');if(this.i>=VIEW_LINES.length)endView()}},
 quit(){endView()},
 render(){const bands=[P.navy,P.blue,P.lblue,P.cyan];bands.forEach((c,k)=>r(0,k*22,VW,22,c));
  const drift=S.calm?0:T*3;for(let i=0;i<5;i++){const h=h2(i,91),x=((h%300)+drift*(1+i%2))%300-40,y=10+(h>>8)%60;r(x|0,y,30+h%20,3,P.white);r((x+6)|0,y-2,16,2,P.white)}
  /* far to near: ridge, terraces, lake, pass, forest, valley */
  const layers=[[P.lgray,66,.9,1],[P.gray,82,.7,2],[P.blue,98,.0,3],[P.teal,108,.5,4],[P.green,122,.4,5],[P.lgreen,136,.3,6]];
  for(const [c,base,amp,s] of layers){if(amp===0){r(0,base,VW,12,c);r(0,base+3,VW,1,P.lblue);continue}
   for(let x=0;x<VW;x++){const y=(base+Math.sin(x*.03*s+s)*8*amp*s/2+h2(x>>2,s)%3)|0;r(x,y,1,VH-y,c)}}
  r(0,146,VW,VH-146,P.ink);r(0,146,VW,1,P.white);
  ctx.font='bold 8px "Courier New",monospace';ctx.fillStyle=P.white;
  const lines=wrapText(VIEW_LINES[this.i],232),n=Math.min(1,this.t*(S.fast?4:1.5));ctx.globalAlpha=n;
  lines.forEach((l,k)=>ctx.fillText(l,10,160+k*10));ctx.globalAlpha=1;
  ctx.fillStyle=P.lgray;ctx.fillText((this.i+1)+'/'+VIEW_LINES.length,228,12)}}}
function endView(){scene=null;clearKeys();G.flags.viewSeen=1;saveGame();run(()=>endingChoice(true))}

/* ---------------- after the summit: begin again, or march on ---------------- */
async function endingChoice(first){
 if(first){await say(null,'There is no trophy up here. There is the view, and the way down, and the rest of your life.');completeQuest('summit')}
 const c=await choose('What now?',['Begin the climb again. (Your journal and Wisdom pages come with you.)','Look out at the view again.','Read the credits.','Stay up here a while.']);
 G.flags.chose=1;saveGame();
 if(c===0){const d=await choose('Begin again from the valley? This climb ends here, and a new one starts at dawn.',['Yes, begin again.','Not yet.']);if(d===0)beginAgain();return}
 if(c===1){startView();return}
 if(c===2){push(creditsView);return}
 await say(null,'You sit down by the cairn. The daily practice in your journal goes on, up here or down there. Even the least thing, done well, counts.')}
function beginAgain(){const ng=(G.ng||0)+1;G=newGame();G.ng=ng;G.ach.push('again');saveGame();enterPlay();
 setTimeout(()=>run(async()=>{await say(null,'Dawn. The valley again, still in shadow, the mountain catching the first light.');
  await say(null,'It all looks exactly the same. You do not. Climb '+(ng+1)+'.');
  await say(null,'Your journal and every Wisdom page you found came with you.')}),0)}

/* ---------------- arriving and leaving ---------------- */
function enterSummit(){const p=place(SUMMIT_ENTRY[0],SUMMIT_ENTRY[1]);G.map='summit';G.x=p.x;G.y=p.y;G.dir='up';G.cp={map:'summit',x:p.x,y:p.y};clearKeys();tired=false;
 const first=!G.flags.summitVisited;G.flags.summitVisited=1;if(!G.echoes)G.echoes=makeEchoes();G.echo=G.echo||{};saveGame();return first}
async function summitIntro(){ach('snow');
 await say(null,'Above the ridge the rock gives way to snow. The summit is right there, a short climb away.');
 await say(null,'Between the rocks on the snowfield, small lights are glowing. As you come closer, you see they are not lights at all. They are pieces of your own climb.');
 startQuest('free')}
function leaveSummit(){const p=place(ridgeX(2),2);G.map='ridge';G.x=p.x;G.y=p.y;G.dir='down';G.cp={map:'ridge',x:p.x,y:p.y};clearKeys();
 toast(G.flags.packDown?'You pick your things up again. They feel lighter.':'You walk back down to the ridge.');saveGame()}

defineLevel({id:'summit',name:'The Summit',
 maps:{summit:buildSummit()},
 travel:{label:'The Summit, the snowfield',reached:()=>!!G.flags.summitVisited,go:()=>{if(enterSummit())run(summitIntro)}},
 solid:'Z',
 tiles:{
  A:(x,y,tx,ty,h)=>{r(x,y,16,16,P.white);if(h%3===0)r(x+h%13,y+(h>>4)%13,2,1,P.lgray);if(h%7===0)r(x+(h>>8)%14,y+(h>>12)%14,1,1,P.cyan)},
  Z:(x,y,tx,ty,h)=>{r(x,y,16,16,P.gray);r(x+h%10,y+(h>>3)%10,5,3,P.dgray);r(x+(h>>6)%11,y+(h>>9)%11,3,2,P.lgray);const up=MAPS.summit.g[ty-1];if(!up||up[tx]==='Z')r(x,y,16,4,P.white)},
  V:(x,y,tx,ty,h)=>{r(x,y,16,16,P.white);r(x+7,y+3,2,6,P.gray);r(x+5,y+7,6,1,P.gray);r(x+6,y+8,4,1,P.gray)}},
 entArt:{
  echo:(e,x,y)=>{const good=G.echoes&&G.echoes[e.i].good,c1=good?P.yellow:P.lblue,c2=good?P.orange:P.navy,p=S.calm?0:Math.sin(T*3+e.i)*1.5;
   ctx.globalAlpha=.35;r(x+1,(y+3+p)|0,14,12,c1);ctx.globalAlpha=1;r(x+4,(y+5+p)|0,8,8,c1);r(x+6,(y+7+p)|0,4,4,c2);r(x+5,(y+6+p)|0,2,2,P.white)},
  peak:(e,x,y)=>{r(x+1,y+10,14,6,P.gray);r(x+3,y+5,10,5,P.lgray);r(x+5,y+1,6,4,P.gray);r(x+6,y-2,4,3,P.lgray);r(x+1,y+15,14,1,P.dgray);
   if(G.flags.packDown){r(x+15,y+11,6,5,P.orange);r(x+16,y+9,4,2,P.orange);r(x-5,y+13,4,3,P.yellow)}},
  tovaSum:(e,x,y)=>person(x,y,'down',0,{hair:P.orange,skin:P.yellow,body:P.lblue,legs:P.navy,pack:P.red})},
 ach:{snow:'Reached the summit snowfield',summit:'Stood on the summit',again:'Began the climb again'},
 quests:[
  {id:'free',title:'Be Free',attr:'humility',facet:'heart',
   stages:[{text:'Climb the snowfield to the summit.',at:()=>{for(let i=5;i>=0;i--)if(!(G.echo||{})[i])return ['summit',ECHO_X[i],ECHO_ROWS[i]];return ['summit',PEAK[0],5]},prog:()=>echoesMet()+'/6 echoes'}],
   lesson:'Good or bad, what is done is done. Let it go.',
   real:{attr:'humility',task:'Write down one thing you are proud of and one thing you regret. Read them both once. Then let the page go: tear it up, or delete it.',prompts:['Which was harder to let go of, the pride or the regret?','How did you feel afterwards?']}},
  {id:'summit',title:'The Summit',attr:'awareness',facet:'head',
   stages:[{text:'Set your pack down at the summit stone.',at:['summit',PEAK[0],PEAK[1]+1]},
    {text:'Look out from the summit.',at:['summit',PEAK[0],PEAK[1]+1]}],
   lesson:'What I carried up was always in me. March on.',
   real:{attr:'awareness',task:'Choose one small practice from the climb and keep it up for seven days. The Today tab will suggest one if you need it. Even the least thing, done well, counts.',prompts:['Which practice did you choose?','What does marching on look like for you this week?']}}],
 ents:[
  ...ECHO_ROWS.map((y,i)=>({id:'echo'+i,i,map:'summit',x:ECHO_X[i],y,kind:'echo',solid:true,verb:'Look',vis:()=>!(G.echo&&G.echo[i]),act:()=>echoTalk(i)})),
  {id:'peak',map:'summit',x:PEAK[0],y:PEAK[1],kind:'peak',solid:true,verb:()=>G.flags.packDown?'Sit by the stone':'Set down your pack',act:peakStone},
  {id:'tovaSum',map:'summit',x:12,y:3,kind:'tovaSum',verb:'Talk',vis:()=>!!(G.flags.summitTop&&G.flags.tovaTop),act:tovaSummit}],
 hint(){if(done('summit'))return {text:'You stood on the summit. Begin again at the summit stone, or keep the daily practice going.',at:['summit',PEAK[0],PEAK[1]+1]};return null},
 wisdom:[
  {id:'spitout',title:'Good Deeds Weigh Too',facet:'heart',chapter:'Be Free',ref:'CW vii, 91',unlock:()=>!!G.flags.freeGood,
   idea:'He asked people to drop their past actions, good and bad alike, and not keep thinking about them: do not repent, do not brood, and do not keep remembering your good deeds either. What is done is done. Face what follows from it, take care not to repeat a mistake, and walk on free.',
   quote:'Do not repent, do not brood over past deeds',
   where:'On the snowfield, you let go of a memory you were proud of.'},
  {id:'power',title:'Nothing Has Power Over You',facet:'head',chapter:'Be Free',ref:'CW i, 90',unlock:()=>!!G.flags.freeBad,
   idea:'Hard to believe, he admitted, but nothing outside you has power over you until you allow it to. The proof is not in saying so; it is a mind that does not change with good or bad fortune.',
   quote:'nothing in the universe has power over you until you allow it',
   where:'You let go of a memory that shamed you. It had only the weight you gave it.'},
  {id:'sameness',title:'The Same in Success and Defeat',facet:'heart',chapter:'Be Free',ref:'CW i, 426',unlock:()=>!!G.flags.summitTop,
   idea:'The sign of coming closer to freedom, he said, is more and more of this sameness. Not numbness: you still feel things. But neither the good day nor the bad one gets to decide who you are.',
   quote:'In misery and happiness the same, in success and defeat the same',
   where:'You could only climb the last pitch carrying neither pride nor regret.'},
  {id:'divinity',title:'Bring Out What Is Within',facet:'hand',chapter:'Man Is Divine',ref:'CW iv, 351',unlock:()=>!!G.flags.packDown,
   idea:'Everything strong and good in a person, he said, comes from the divinity already inside them; people differ only in how much of it they let show. The work is not to add something from outside, but to bring out what is already there.',
   quote:'Manifest the divinity within you, and everything will be harmoniously arranged around it.',
   where:'You set down everything you carried at the summit stone, and what it stood for stayed with you.'},
  {id:'ocean',title:'Waves of One Ocean',facet:'heart',chapter:'Man Is Divine',ref:'CW i, 388',unlock:()=>!!G.flags.viewSeen,
   idea:'Vivekananda pictured an infinite ocean behind us all, with each person a wave rising out of it. There is no difference between one person and another in what they are; only in how much of that ocean they manage to show.',
   quote:'you and I are so many waves, coming out of that infinite ocean',
   where:'From the summit, the whole climb, and everyone on it, looked like one mountain.'},
  {id:'actor',title:'Free to Play Any Part',facet:'head',chapter:'Be Free',ref:'CW ii, 323-24',unlock:()=>done('summit'),
   idea:'He compared an actor playing a beggar with a real beggar in the street. The words may be the same, but one is free and the other is bound. Free inside, you can take up any part life hands you and play it fully, without being trapped by it. That is where personality development ends: not in one fixed self-image, but in freedom.',
   quote:'Be free, and then have any number of personalities you like.',
   where:'At the top the climb was finished, and you were free to begin it again, or to do anything else.'},
  {id:'least',title:'March On',facet:'hand',chapter:'March On!',ref:'CW iii, 245',unlock:()=>!!G.flags.chose,
   idea:'The climb does not stop at the top. He asked for the same steady effort people give to their work, and promised that even a little, done well, bears fruit. Whoever you are, a student, a fisher, a lawyer, knowing the spirit within makes you better at it. Advance like a hero, and do not stop.',
   quote:'Even the least thing well done brings marvellous results',
   where:'At the summit, you chose what to do next. Either way, the practice goes on.'}],
 check:{who:'Tova',
  intro:'Last questions. The view will wait.',
  outro:'That is all of them. See you on the next climb, maybe.',
  qs:[
   {q:'What did Vivekananda say to do with your past good deeds?',opts:['Keep a list, to feel better on bad days.','Let them go too, along with the bad ones.','Remember only the good, forget the bad.'],a:1,
    why:'Yes. Do not keep the good and give up only the bad. Both go.',
    no:['A list of good deeds is still a weight. He said not to keep remembering them.',null,'He said both, not just the bad. Pride binds as well as regret.']},
   {q:'Who gives things the power to push you around?',opts:['The world, and there is nothing to be done.','Luck.','You do, by allowing it.'],a:2,
    why:'That is it. Nothing has power over you until you allow it.',
    no:['He said the opposite: nothing has power over you until you allow it.','Luck comes and goes. A steady mind stays the same through both.',null]},
   {q:'What is the sign that someone is getting freer?',opts:['They stay the same in success and defeat.','They always succeed.','They stop feeling anything.'],a:0,
    why:'Yes. More and more sameness, whatever the day brings.',
    no:[null,'Nobody always succeeds. Freedom is about how you meet both.','Sameness is not numbness. You still feel; the feeling just does not run you.']},
   {q:'The actor and the beggar say the same lines. What is the difference?',opts:['The actor has a better costume.','The actor is free, and knows the part is a part.','There is no difference.'],a:1,
    why:'Yes. Free inside, you can play any part well.',
    no:['The costume is not it. One is free and the other is bound.',null,'The words are the same, but one suffers and one plays.']},
   {q:'What does "March on" ask of you?',opts:['Stop at the top: you have arrived.','Keep going: even the least thing, done well, counts.','Start over from nothing.'],a:1,
    why:'Yes. Arise, awake, and do not stop.',
    no:['The top is a place to see from, not a place to stop.',null,'You never start from nothing. What you learned comes with you.']}]}
});
async function tovaSummit(){
 if(!G.checks.summit){const c=await choose('Tova: "Five last questions? Then I will stop asking things, I promise."',['Go on.','Later.']);if(c===0){await runCheck('summit');return}}
 await say('Tova',G.flags.packDown?'You put it all down. I think I will too. Then we can go down and be useful.':'Have you been to the stone yet? Everyone leaves something there.')}
