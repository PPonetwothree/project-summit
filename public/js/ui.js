'use strict';
/* ============ UI panels: menus, pause, pack, profile, settings, travel, journal ============
   A view is a function returning {cls, html, on:{action(value)}}; buttons carry data-a / data-v. */

const UI={stack:[]};let curView=null;
function push(v){clearKeys();UI.stack.push(v);renderPanel()}
function pop(){UI.stack.pop();renderPanel()}
function replaceTop(v){UI.stack[UI.stack.length-1]=v;renderPanel()}
function closeAll(){UI.stack.length=0;renderPanel()}
function renderPanel(keepScroll){const v=UI.stack[UI.stack.length-1];if(!v){panel.className='box hidden';panel.innerHTML='';curView=null;if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();return}
 const st=panel.scrollTop,o=v();curView=o;panel.className='box '+(o.cls||'');panel.innerHTML=o.html;
 if(keepScroll)panel.scrollTop=st;else{panel.scrollTop=0;const f=panel.querySelector('button:not([disabled])');if(f)f.focus({preventScroll:true})}}
panel.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled||!curView)return;sfx('blip');const fn=curView.on&&curView.on[b.dataset.a];if(fn)fn(b.dataset.v)});
const btn=(a,label,v,dis)=>'<button data-a="'+a+'"'+(v!==undefined?' data-v="'+v+'"':'')+(dis?' disabled':'')+'>'+label+'</button>';
const facetTag=f=>f?'<span class="tag facet">'+FACET[f].toUpperCase()+'</span>':'';

function mainMenu(){const hasSave=!!loadSave();return {cls:'menu',
 html:'<h1>PROJECT SUMMIT</h1><div class="sub">THE CLIMB WITHIN</div><div class="col">'+btn('new','Begin Climb')+btn('cont','Continue Journey'+(hasSave?'':' (no save yet)'),undefined,!hasSave)+btn('journal','Mountain Journal')+btn('profile','Character Profile')+btn('settings','Settings')+btn('credits','Credits')+'</div><div class="foot">The mountain is outside. The climb is within.'+(J.summits?'<br>Summits reached: '+J.summits:'')+'</div>',
 on:{new(){if(hasSave)push(confirmView('Begin a new climb? Your saved climb will be replaced. Your journal and Wisdom pages are kept.',startNew));else startNew()},
  cont(){G=Object.assign(newGame(),loadSave()||{});enterPlay()},
  journal(){push(journalView('today'))},profile(){push(profileView)},settings(){push(settingsView)},credits(){push(creditsView)}}}}
function confirmView(msg,yes){return ()=>({cls:'small',html:'<p>'+msg+'</p>'+btn('no','Cancel')+btn('yes','Yes, go ahead'),on:{no(){pop()},yes(){pop();yes()}}})}
function startNew(){G=newGame();saveGame();enterPlay();
 run(async()=>{await say(null,'Dawn. The valley is still in shadow. Above it, the mountain has already caught the light.');await say(null,'Someone is tending a fire nearby.')})}
function enterPlay(){mode='play';tired=false;wasCliff=false;hurtT=0;closeAll();hudEl.classList.remove('hidden');initAudio();const m=MAPS[G.map];if(m.onLoad)m.onLoad();checkWisdom(true)}
function toMenu(){mode='menu';hudEl.classList.add('hidden');promptEl.innerHTML='';UI.stack=[mainMenu];renderPanel()}
function pauseView(){return {cls:'small',html:'<h2>PAUSED</h2>'+btn('resume','Resume')+btn('journal','Mountain Journal')+btn('profile','Character Profile')+btn('pack','Pack')+btn('log','Quest log')+btn('settings','Settings')+btn('menu','Save and return to main menu'),
 on:{resume(){pop()},journal(){push(journalView('today'))},profile(){push(profileView)},pack(){push(packView)},log(){push(questLogView)},settings(){push(settingsView)},menu(){saveGame();toMenu()}}}}
function questLogView(){let h='<h2>QUEST LOG</h2>';const act=QUESTS.filter(d=>G.q[d.id]&&!G.q[d.id].done),fin=QUESTS.filter(d=>G.q[d.id]&&G.q[d.id].done);
 if(!act.length&&!fin.length)h+='<p class="dim">No quests yet. '+esc(objective().text)+'</p>';
 act.forEach(d=>{const s=G.q[d.id],st=d.stages[s.stage];h+='<div class="card"><h3>'+esc(d.title)+facetTag(d.facet)+'</h3><p>'+esc(st.text)+(st.prog?' ('+st.prog()+')':'')+'</p></div>'});
 if(fin.length){h+='<h3>Completed</h3><ul>'+fin.map(d=>'<li>'+esc(d.title)+facetTag(d.facet)+'</li>').join('')+'</ul>'}
 return {cls:'small',html:h+btn('back','Back'),on:{back(){pop()}}}}
function packView(){let h='<h2>PACK</h2>';if(!G.inv.length)h+='<p class="dim">Your pack is empty.</p>';
 G.inv.forEach(i=>{const it=ITEMS[i];h+='<div class="card"><h3>'+it.name+'</h3><p>'+it.use+'</p><p class="dim">Stands for: '+it.means+'</p></div>'});
 return {html:h+btn('back','Back'),on:{back(){pop()}}}}
function profileView(){let h='<h2>CHARACTER PROFILE</h2><h3>Attributes</h3>';
 for(const a in ATTR){const v=G.attrs[a]||0;let pips='';for(let i=0;i<Math.max(8,v);i++)pips+='<span class="pip'+(i<v?' on':'')+'"></span>';h+='<div class="attr"><span>'+ATTR[a]+'</span><span>'+pips+'</span></div>'}
 h+='<p class="dim">Five separate measures. They are not added up.</p>';
 const fc={head:0,heart:0,hand:0};QUESTS.forEach(d=>{if(d.facet&&done(d.id))fc[d.facet]++});
 h+='<h3>Head, heart and hand</h3><p>'+Object.keys(FACET).map(f=>FACET[f]+': '+fc[f]).join(' &middot; ')+'</p><p class="dim">Quests completed that exercised each. A whole person trains all three.</p>';
 const fin=QUESTS.filter(d=>done(d.id));
 h+='<h3>Completed quests</h3>'+(fin.length?'<ul>'+fin.map(d=>'<li>'+esc(d.title)+'</li>').join('')+'</ul>':'<p class="dim">None yet.</p>');
 h+='<h3>Achievements</h3>'+(G.ach.length?'<ul>'+G.ach.map(a=>'<li>'+ACH[a]+'</li>').join('')+'</ul>':'<p class="dim">None yet.</p>');
 h+='<h3>Discoveries</h3>'+(G.found.length?'<ul>'+G.found.map(a=>'<li>'+FOUND[a]+'</li>').join('')+'</ul>':'<p class="dim">None yet.</p>');
 h+='<h3>Reflection history</h3><p>Reflections written: '+reflectionCount()+' &middot; Wisdom pages: '+Object.keys(J.wisdom).length+'/'+WISDOM.length+' &middot; Days practised: '+practised().size+' &middot; Falls: '+G.falls+'</p>';
 return {html:h+'<div class="rowb">'+btn('journal','Open journal')+btn('back','Back')+'</div>',on:{back(){pop()},journal(){push(journalView('log'))}}}}
function settingsView(){return {cls:'small',html:'<h2>SETTINGS</h2>'+btn('music','Music: '+(S.music?'On':'Off'))+btn('sfx','Sound effects: '+(S.sfx?'On':'Off'))+btn('fast','Text speed: '+(S.fast?'Fast':'Normal'))+btn('text','Text size: '+['Normal','Large','Largest'][S.text||0])+btn('calm','Motion: '+(S.calm?'Reduced':'Full'))+btn('erase','Erase all saved data')+btn('back','Back'),
 on:{music(){S.music=!S.music;saveSettings();renderPanel(true)},sfx(){S.sfx=!S.sfx;saveSettings();renderPanel(true)},fast(){S.fast=!S.fast;saveSettings();renderPanel(true)},text(){S.text=((S.text||0)+1)%3;saveSettings();renderPanel(true)},calm(){S.calm=!S.calm;saveSettings();renderPanel(true)},
  erase(){push(confirmView('Erase your saved climb and your whole journal, Wisdom pages included? This cannot be undone.',()=>{store.del(K.save);store.del(K.oldSave);store.del(K.journal);G=newGame();J=newJournal();toMenu()}))},back(){pop()}}}}
function creditsView(){return {html:'<h2>CREDITS</h2><h3>The ideas</h3><p>The ideas in this game come from <i>Personality Development</i> by Swami Vivekananda, a compilation from <i>The Complete Works of Swami Vivekananda</i> (Advaita Ashrama, Kolkata).</p>'+
 '<p>They are retold here in plain words. Quotes are short, are Vivekananda&rsquo;s own words, and carry the volume and page of the <i>Complete Works</i> (CW). Nothing of the compilation itself is reproduced. This game is a doorway to the book, not a replacement for it: please read the real thing.</p>'+
 '<h3>The game</h3><p>Project Summit: The Climb Within. Code, pixel art and music written for this project, built with Claude Code. Colour palette: Sweetie 16 by GrafxKid. All sound is synthesized in the browser.</p><p>No accounts and no tracking. Your climb and your journal are saved only in this browser.</p>'+
 '<h3>And you</h3><p>For everyone who climbs.'+(J.summits?' Summits reached in this browser: '+J.summits+'.':'')+'</p>'+btn('back','Back'),on:{back(){pop()}}}}
/* travel between regions already reached (lets a teacher jump back to a lesson) */
const levelOf=map=>LEVELS[levelIndex(map)];
function travelView(){const here=levelOf(G.map);let h='<h2>TRAVEL</h2><p class="dim">Go back to any part of the climb you have reached.</p>';
 LEVELS.forEach((L,i)=>{if(L.travel&&L.travel.reached())h+=btn('go',L.travel.label+(L===here?' (you are here)':''),i,L===here&&L.id!=='valley')});
 return {cls:'small',html:h+btn('back','Back'),on:{go(i){closeAll();LEVELS[+i].travel.go();saveGame()},back(){pop()}}}}
function grantReal(key,attr){if(mode==='play'&&!G.real[key]){G.real[key]=1;bump(attr);saveGame()}}

/* ---------------- Mountain Journal ---------------- */
function wisdomHtml(){let h='<p class="dim">Ideas from <i>Personality Development</i>, compiled from the talks and writings of Swami Vivekananda, put in plain words. Pages appear as you live them in the climb.</p>';
 LEVELS.forEach(L=>{const ws=WISDOM.filter(w=>w.level===L.id);if(!ws.length)return;const got=ws.filter(w=>J.wisdom[w.id]);
  h+='<h3>'+esc(L.name)+' <span class="dim">'+got.length+'/'+ws.length+'</span></h3>';
  got.forEach(w=>{h+='<div class="card"><h3>'+esc(w.title)+facetTag(w.facet)+'</h3><p>'+esc(w.idea)+'</p>'+(w.quote?'<p class="quote">&ldquo;'+esc(w.quote)+'&rdquo;</p>':'')+
   '<p class="dim">'+esc(w.by||'Swami Vivekananda')+' &middot; <i>'+esc(w.chapter)+'</i>'+(w.ref?' &middot; '+esc(w.ref):'')+'</p><p><span class="dim">Where you saw it:</span> '+esc(w.where)+'</p></div>'});
  if(got.length<ws.length)h+='<p class="dim">'+(ws.length-got.length)+' more page'+(ws.length-got.length>1?'s':'')+' to find here.</p>';
  if(CHECKS[L.id]&&got.length){const did=J.checks[L.id];h+='<div class="rowb">'+btn('check',(did?'Go over the questions again':'Answer the questions')+' ('+esc(CHECKS[L.id].who)+')',L.id,mode!=='play')+'</div>'+(mode!=='play'?'<p class="dim">Questions are asked in the game, during a climb.</p>':did?'<p class="ok">Questions answered on '+did+'.</p>':'')}});
 h+='<p class="dim">CW: <i>The Complete Works of Swami Vivekananda</i>, volume and page. Quotes are his own words.</p>';return h}
function journalView(tab){return ()=>{const tabs=[['today','Today'],['quests','Challenges'],['wisdom','Wisdom'],['log','Reflections'],['notes','Notes']];
 let h='<div class="tabs">'+tabs.map(t=>'<button data-a="tab" data-v="'+t[0]+'"'+(t[0]===tab?' class="on"':'')+'>'+t[1]+'</button>').join('')+'<button data-a="back" class="r">Close</button></div><h2>MOUNTAIN JOURNAL</h2>';
 const d=today();
 if(tab==='today'){const e=dailyEntry(d),c=DAILY[e.i];
  h+='<h3>A small challenge for today</h3><div class="card"><p>'+c.t+'</p><p class="dim">About '+c.m+' minutes &middot; '+ATTR[c.a]+'</p></div>';
  if(e.status==='done')h+='<p class="ok">Marked as done today.</p><div class="rowb">'+btn('dundo','Undo')+'</div>';
  else if(e.status==='skip')h+='<p class="dim">Skipped for today. That is allowed.</p><div class="rowb">'+btn('dundo','Undo')+'</div>';
  else h+='<div class="rowb">'+btn('ddone','I did this')+btn('dskip','Skip today')+btn('dnext','Show another')+'</div>';
  h+='<p class="dim">Days practised: '+practised().size+' &middot; Current run: '+currentRun()+'</p><p class="dim">Nothing here is checked. You confirm what you did.</p>'}
 else if(tab==='quests'){const list=QUESTS.filter(q=>G.q[q.id]);
  h+='<p class="dim">Each quest brings one optional real-life challenge. The mountain stays open whether you do them or not.</p>';
  if(!list.length)h+='<p class="dim">None yet. They appear here as you take quests on.</p>';
  list.forEach(q=>{const e=J.quests[q.id]||{};
   h+='<div class="card"><h3>'+esc(q.title)+facetTag(q.facet)+'<span class="tag'+(e.status==='done'?' done':'')+'">'+(e.status==='done'?'DONE':e.status==='skip'?'SKIPPED':'OPEN')+'</span></h3><p>'+q.real.task+'</p><ul>'+q.real.prompts.map(p=>'<li>'+p+'</li>').join('')+'</ul><textarea id="ta_'+q.id+'" rows="3" maxlength="2000" placeholder="Write a few lines, if you want to.">'+esc(e.text||'')+'</textarea><div class="rowb">'+btn('qsave','Save reflection',q.id)+(e.status?btn('qopen','Reopen',q.id):btn('qdone','I did this',q.id)+btn('qskip','Skip',q.id))+'</div></div>'})}
 else if(tab==='wisdom')h+=wisdomHtml();
 else if(tab==='log'){let any=false;h+='<h3>Completed reflections</h3>';
  QUESTS.forEach(q=>{const e=J.quests[q.id];if(e&&((e.text||'').trim()||e.status==='done')){any=true;h+='<div class="card"><p class="dim">'+(e.date||'')+' &middot; '+esc(q.title)+(e.status==='done'?' &middot; done':'')+'</p><p>'+(esc(e.text||'').replace(/\n/g,'<br>')||'<span class="dim">No words written.</span>')+'</p></div>'}});
  if(!any)h+='<p class="dim">Nothing written yet.</p>';
  const dd=Object.keys(J.daily).filter(k=>J.daily[k].status==='done').sort().reverse();
  h+='<h3>Daily challenges done</h3>'+(dd.length?'<ul>'+dd.map(k=>'<li>'+k+': '+DAILY[J.daily[k].i].t+'</li>').join('')+'</ul>':'<p class="dim">None yet.</p>');
  h+='<h3>Lessons from the trail</h3>'+(G.lessons.length?'<ul>'+G.lessons.map(l=>'<li>'+esc(l)+'</li>').join('')+'</ul>':'<p class="dim">Completed quests leave a line here.</p>')}
 else{h+='<h3>Personal observations</h3><textarea id="ta_note" rows="3" maxlength="2000" placeholder="Anything you noticed about yourself today."></textarea><div class="rowb">'+btn('nadd','Add note')+'</div>';
  if(!J.notes.length)h+='<p class="dim">No notes yet.</p>';
  for(let i=J.notes.length-1;i>=0;i--)h+='<div class="card"><p class="dim">'+J.notes[i].date+'</p><p>'+esc(J.notes[i].text).replace(/\n/g,'<br>')+'</p><div class="rowb">'+btn('ndel','Delete',i)+'</div></div>'}
 const qtext=id=>{const t=$('ta_'+id);const e=J.quests[id]||(J.quests[id]={});if(t)e.text=t.value;if(!e.date)e.date=d;return e};
 return {html:h,on:{tab(v){replaceTop(journalView(v))},back(){pop()},
  check(id){if(mode!=='play')return;closeAll();run(()=>runCheck(id))},
  ddone(){const e=dailyEntry(d);e.status='done';saveJournal();grantReal('d'+d,DAILY[e.i].a);renderPanel(true)},
  dskip(){dailyEntry(d).status='skip';saveJournal();renderPanel(true)},
  dundo(){dailyEntry(d).status=null;saveJournal();renderPanel(true)},
  dnext(){const e=dailyEntry(d);e.i=(e.i+1)%DAILY.length;saveJournal();renderPanel(true)},
  qsave(id){const e=qtext(id);saveJournal();if((e.text||'').trim()&&mode==='play'){ach('reflect');saveGame()}toast('Reflection saved.');renderPanel(true)},
  qdone(id){const e=qtext(id);e.status='done';e.date=d;saveJournal();grantReal(id,QD[id].real.attr);if((e.text||'').trim()&&mode==='play'){ach('reflect');saveGame()}renderPanel(true)},
  qskip(id){const e=qtext(id);e.status='skip';saveJournal();renderPanel(true)},
  qopen(id){const e=qtext(id);e.status=null;saveJournal();renderPanel(true)},
  nadd(){const t=$('ta_note');if(t&&t.value.trim()){J.notes.push({text:t.value.trim(),date:d});saveJournal();if(mode==='play'){ach('reflect');saveGame()}renderPanel(true)}else toast('Write something first.')},
  ndel(i){J.notes.splice(+i,1);saveJournal();renderPanel(true)}}}}}
