/* Reading Missions — app logic. Content lives in content.js, photo credits in credits.js. */
{
const $=id=>document.getElementById(id);
const app=$('app'),modal=$('modal');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const pick=a=>a[Math.random()*a.length|0];
const dayNo=()=>Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/864e5);
const CREDITS=window.CREDITS||{};
const LEVELS=['Words','More words','Sentences','Fact file'];
const PRAISE=['Great reading!','Spot on!','Nice one!','Well done!','Brilliant!','You got it!','Top work!','Legend!','Too easy!','Ripper!'];
const SAYPRAISE=['Perfect, I heard you!','Clear as a bell!','You said it!','Spot on!','Loud and clear!','Copy that, Captain!'];

/* ---------- SAVE ---------- */
const KEY='birdman-reading-v3';
const FRESH={name:'Captain Birdman',call:'Birdman',xp:0,coins:0,streak:0,last:'',best:{},wc:{},own:{},day:{d:0,n:0,got:false},log:{},hist:[],
 facts:[],stories:{},reqs:[],rewards:[],claimed:[],custom:[],pin:'',diff:'auto',goal:4,unlockAll:false,rate:.8,accent:'en-AU',sound:true,mic:true,welcomed:false};
let S=JSON.parse(JSON.stringify(FRESH));
try{Object.assign(S,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){}
let saveWarn=false;
function save(){try{localStorage.setItem(KEY,JSON.stringify(S));saveWarn=false}catch(e){saveWarn=true}}

/* ---------- TOPICS (built-in + helper-made) ---------- */
let TOP=[],WT={},IMG={};
function buildTopics(){
 TOP=window.TOPICS.map(t=>({...t}));
 S.custom.forEach(c=>{const ws=c.list.map(x=>x.w);c.list.forEach(x=>{IMG[x.w]=x.img||''});
  TOP.push({id:c.id,name:c.name,color:c.color||'#7a4f12',custom:true,cover:ws[0],words:[ws.slice(0,6),ws.slice(6,14)],sent:c.sent||[],facts:c.facts||[]})});
 WT={};TOP.forEach(t=>t.words.flat().forEach(w=>{WT[w]=t}))}
buildTopics();
const allWords=()=>Object.keys(WT);
/* a picture: built-in photo, a helper's photo, or an emoji */
function pic(key,cls){const c=IMG[key];
 if(c&&c.startsWith('data:'))return `<img class="${cls||''}" src="${c}" alt="">`;
 if(c)return `<div class="emo ${cls||''}">${esc(c)}</div>`;
 if(CREDITS[key])return `<img class="${cls||''}" src="img/${encodeURIComponent(key)}.jpg" alt="" loading="lazy">`;
 return `<div class="emo ${cls||''}">${(window.EMOJI||{})[key]||'📷'}</div>`}
const imgUrl=k=>IMG[k]&&IMG[k].startsWith('data:')?IMG[k]:CREDITS[k]?`img/${encodeURIComponent(k)}.jpg`:'';

/* ---------- SPEECH OUT + SOUND ---------- */
let voices=[];const loadV=()=>{try{voices=speechSynthesis.getVoices()}catch(e){}};
try{loadV();speechSynthesis.onvoiceschanged=loadV}catch(e){}
function shush(){try{speechSynthesis.cancel()}catch(e){}}
function speak(text,onend){
 try{shush();const u=new SpeechSynthesisUtterance(text);u.rate=S.rate;u.lang=S.accent;
  const v=voices.find(v=>v.lang.replace('_','-')===S.accent)||voices.find(v=>v.lang.startsWith('en-AU'))||voices.find(v=>v.lang.startsWith('en'));if(v)u.voice=v;
  if(onend)u.onend=onend;speechSynthesis.speak(u)}catch(e){onend&&onend()}}
let ac;function tone(notes){if(!S.sound)return;try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();ac.resume();
 notes.forEach(([f,t,d,type])=>{const o=ac.createOscillator(),g=ac.createGain();o.type=type||'sine';o.frequency.value=f;
  const s=ac.currentTime+t;g.gain.setValueAtTime(.0001,s);g.gain.exponentialRampToValueAtTime(.22,s+.02);g.gain.exponentialRampToValueAtTime(.0001,s+d);
  o.connect(g).connect(ac.destination);o.start(s);o.stop(s+d+.05)})}catch(e){}}
const sYes=()=>tone([[660,0,.18],[990,.12,.3]]);
const sCombo=()=>tone([[660,0,.12],[880,.09,.12],[1320,.18,.3]]);
const sNo=()=>tone([[300,0,.25,'triangle']]);
const sWin=()=>tone([[523,0,.2],[659,.15,.2],[784,.3,.2],[1047,.45,.5]]);
const sCoin=()=>tone([[988,0,.1,'square'],[1319,.08,.35,'square']]);
function popText(t){const d=document.createElement('div');d.className='pop';d.textContent=t;document.body.append(d);setTimeout(()=>d.remove(),1100)}
function confetti(n=70){const c=['#f2b705','#1f8a4c','#3a6fb0','#e8eef2','#c0392b'];for(let i=0;i<n;i++){const d=document.createElement('i');d.className='cf';
 d.style.left=Math.random()*100+'vw';d.style.background=pick(c);d.style.animationDuration=(1.8+Math.random()*1.8)+'s';d.style.animationDelay=Math.random()*.6+'s';
 document.body.append(d);setTimeout(()=>d.remove(),4500)}}

/* ---------- SPEECH IN ---------- */
// Claude's dictation when running on claude.ai; else the phone's own speech recognition; else an honour button.
let DICT=null,MIC='self',CUR=null,REC=null,TIMER=0,acc='';
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
if(SR)MIC='native';
try{if(window.claude&&claude.use)claude.use('dictation').then(d=>{if(d){DICT=d;MIC='claude';
 d.onPartial(({text})=>CUR&&check(acc+' '+text));
 d.onFinal(({text})=>{acc+=' '+text;CUR&&check(acc)});
 d.onState(({state,reason})=>{if(state==='idle'&&CUR&&!CUR.done)endTry(reason)})}}).catch(()=>{})}catch(e){}
const norm=s=>s.toLowerCase().replace(/[^a-z' ]/g,' ').replace(/\s+/g,' ').trim();
function lev(a,b){const m=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){let p=m[0];m[0]=i;for(let j=1;j<=b.length;j++){const t=m[j];m[j]=Math.min(m[j]+1,m[j-1]+1,p+(a[i-1]===b[j-1]?0:1));p=t}}return m[b.length]}
const close=(h,t)=>h===t||h===t+'s'||h+'s'===t||lev(h,t)<=(t.length<=5?1:2);
function match(target,heard){const tw=norm(target).split(' ').filter(Boolean),hw=norm(heard).split(' ').filter(Boolean);if(!hw.length)return false;
 const joined=hw.join('');
 if(tw.length===1)return hw.some(h=>close(h,tw[0]))||joined.includes(tw[0]);
 return tw.filter(t=>hw.some(h=>close(h,t))||joined.includes(t)).length/tw.length>=.7}
function check(text){if(!CUR||CUR.done)return;CUR.ui.heard(text.trim());if(CUR.target&&match(CUR.target,text)){CUR.done=true;stopListen();CUR.ui.ok()}}
function endTry(reason){clearTimeout(TIMER);const c=CUR;if(!c||c.done)return;c.done=true;
 if(['not_granted','unavailable','not-allowed','service-not-allowed','audio-capture','no_gesture'].includes(reason)){MIC='self';c.ui.none()}
 else if(!c.target)c.ui.done(acc.trim());else c.ui.fail(acc.trim())}
function stopListen(){clearTimeout(TIMER);try{if(MIC==='claude'&&DICT&&DICT.active())DICT.stop()}catch(e){}const r=REC;REC=null;try{r&&r.abort()}catch(e){}}
function listen(target,ui,ms){ // call straight from a tap
 stopListen();shush();acc='';CUR={target,ui,done:false};ui.start();
 if(MIC==='claude'&&DICT){DICT.start({language:'en'}).catch(e=>endTry(e&&e.code))}
 else if(MIC==='native'){try{const r=new SR();REC=r;r.lang=S.accent;r.interimResults=true;r.continuous=false;r.maxAlternatives=3;
   r.onresult=e=>{if(REC!==r)return;let t='';for(const x of e.results){t+=' '+[...x].map(a=>a.transcript).join(' ')}acc=t;check(t)};
   r.onerror=e=>{if(REC===r)endTry(e.error)};r.onend=()=>{if(REC===r){REC=null;setTimeout(()=>endTry('end'),150)}};r.start()}catch(e){endTry('not-allowed')}}
 TIMER=setTimeout(()=>{if(CUR&&!CUR.done){stopListen();setTimeout(()=>endTry('time'),400)}},ms||7000)}
/* a say-it-out-loud block: onOK('mic'|'self') once */
function sayBlock(el,target,onOK){
 const useMic=S.mic&&MIC!=='self';
 el.innerHTML=useMic?`<button class="mic" data-mic>🎤 Tap, then say it</button><div class="heard" aria-live="polite"></div>`
  :`<p class="note" style="margin:4px 0">Say it out loud, then tap the button.</p><button class="btn gold" data-self>✔ I said it!</button>`;
 if(!useMic){const s=el.querySelector('[data-self]');s.onclick=()=>{s.disabled=true;onOK('self')};return}
 const b=el.querySelector('[data-mic]'),h=el.querySelector('.heard');let tries=0;
 const ui={start:()=>{b.classList.add('on');b.textContent='👂 Listening… say it now';h.textContent=''},
  heard:t=>{h.textContent=t?`I heard: “${t}”`:''},
  ok:()=>{b.classList.remove('on');b.disabled=true;b.textContent='✔ Got it!';onOK('mic')},
  fail:t=>{b.classList.remove('on');tries++;b.textContent='🎤 Try again';
   h.textContent=t?`I heard “${t}”. Have another go!`:'I didn’t catch that. Tap and try again.';
   if(tries>=2&&!el.querySelector('[data-self]')){const s=document.createElement('button');s.className='btn alt';s.dataset.self=1;s.style.marginTop='8px';s.textContent='✔ I said it — next';
    s.onclick=()=>{s.disabled=true;b.disabled=true;onOK('self')};el.append(s)}},
  none:()=>sayBlock(el,target,onOK)};
 b.onclick=()=>{if(!b.disabled)listen(target,ui)}}

/* ---------- PROGRESS HELPERS ---------- */
const wingOf=x=>{let r=0;WINGS.forEach((k,i)=>{if(x>=k[0])r=i});return r};
function wingsSvg(r){const col=r>=5?'#f2b705':r>=4?'#d9dde0':r>=3?'#d08a45':'#ffffff';
 return `<svg class="wings" viewBox="0 0 44 26" aria-hidden="true"><path d="M22 8 C16 2 6 3 1 6 C6 8 9 10 12 13 C9 13 6 14 4 16 C9 17 14 16 18 15 C19 18 20 20 22 21 C24 20 25 18 26 15 C30 16 35 17 40 16 C38 14 35 13 32 13 C35 10 38 8 43 6 C38 3 28 2 22 8Z" fill="${col}"/><circle cx="22" cy="12" r="4" fill="#465a24" stroke="${col}" stroke-width="2"/></svg>`}
function header(){const r=wingOf(S.xp),nx=WINGS[r+1];
 $('rankBtn').innerHTML=wingsSvg(r)+`<span><b>${esc(S.name)}</b><small>${esc(WINGS[r][1])}${nx?` · ${nx[0]-S.xp} XP to ${esc(nx[1])}`:''}</small></span>`;
 $('coinPill').textContent='🪙 '+S.coins;$('streakPill').textContent='🔥 '+(S.streak||0)}
function tickStreak(){const t=dayNo();if(S.last===t)return;S.streak=S.last===t-1?(S.streak||0)+1:1;S.last=t}
function dayRec(){if(S.day.d!==dayNo())S.day={d:dayNo(),n:0,got:false};return S.day}
function logIt(k,n=1){const d=dayNo();const L=S.log[d]||(S.log[d]={w:0,v:0,m:0,f:0,s:0,p:0});L[k]=(L[k]||0)+n;
 Object.keys(S.log).forEach(x=>{if(+x<d-60)delete S.log[x]})}
function addCoins(n,label){S.coins+=n;popText(label||`+${n} 🪙`);sCoin();header()}
const GAP=[0,1,2,4,7,14,30];
function stat(w,first){const c=S.wc[w]||(S.wc[w]={r:0,m:0,box:0,due:0});
 if(first){c.r++;c.box=Math.min(6,(c.box||0)+1)}else{c.m++;c.box=1}c.due=dayNo()+GAP[c.box];
 S.hist.push(first?1:0);if(S.hist.length>30)S.hist.shift()}
const collected=w=>(S.wc[w]?.r||0)>=3;
function nChoices(l){const auto=()=>{const h=S.hist.slice(-20);if(h.length<8)return l===0?2:3;const a=h.reduce((x,y)=>x+y,0)/h.length;return a>=.9?4:a>=.7?3:2};
 return {easy:2,normal:3,hard:4}[S.diff]||(l===0?Math.min(auto(),3):auto())}
const best=(t,l)=>S.best[t.id+'-'+l]||0;
function hasLevel(t,l){return l===0?t.words[0].length>=2:l===1?t.words[1].length>=2:l===2?t.sent.length>=3:t.facts.length>0}
function unlocked(t,l){return S.unlockAll||l===0||best(t,l-1)>0||(l>=2&&best(t,l-2)===3)||(l===3&&!hasLevel(t,2)&&best(t,1)>0)}
const passed=()=>Object.values(S.best).filter(Boolean).length;

/* ---------- SHARE ---------- */
function share(text){if(navigator.share){navigator.share({text}).catch(()=>{});return}
 modal.innerHTML=`<div class="modal"><div class="stage" style="text-align:left"><h2 style="margin-top:0">Send it</h2><textarea id="shTxt" rows="7" style="max-width:none">${esc(text)}</textarea>
 <div class="row"><button class="btn gold" id="shCp">Copy</button><a class="btn" style="text-decoration:none;display:inline-flex;align-items:center;border-radius:18px" href="sms:?&body=${encodeURIComponent(text)}">Text message</a><button class="btn alt" id="shX">Close</button></div><p class="note" id="shM"></p></div></div>`;
 $('shX').onclick=()=>modal.innerHTML='';
 $('shCp').onclick=()=>{try{navigator.clipboard.writeText(text).then(()=>$('shM').textContent='Copied! Paste it into a message.',()=>{$('shTxt').select();$('shM').textContent='Select the text and copy it.'})}catch(e){$('shTxt').select()}}}

/* ---------- HOME ---------- */
function nextMission(){for(const l of [0,1,2,3])for(const t of TOP)if(hasLevel(t,l)&&unlocked(t,l)&&!best(t,l))return[t,l];
 let lo=null;TOP.forEach(t=>[0,1,2,3].forEach(l=>{if(hasLevel(t,l)&&(!lo||best(t,l)<lo[2]))lo=[t,l,best(t,l)]}));return lo}
const seenWords=()=>allWords().filter(w=>S.wc[w]);
const thumb=k=>`<div class="th">${pic(k)}</div>`;
function home(){shush();stopListen();L=null;modal.innerHTML='';header();const d=dayRec(),[nt,nl]=nextMission(),seen=seenWords().length,storiesOpen=S.unlockAll||passed()>=3;
 const due=seenWords().filter(w=>(S.wc[w].due||0)<=dayNo()).length;
 app.innerHTML=`<h1>G’day, ${esc(S.call)}!</h1>
 <div class="card"><div class="orders"><b style="font-size:20px">📋 Today’s orders: ${Math.min(d.n,S.goal)} of ${S.goal}</b>
  <div class="bar">${Array.from({length:S.goal},(_,i)=>`<i class="${i<d.n?'on':''}"></i>`).join('')}</div></div>
  ${d.n>=S.goal&&!d.got?`<button class="btn gold" id="daily" style="margin-top:10px;width:100%">📦 Orders done! Open your big supply drop</button>`:
   d.got?`<p class="note" style="margin:6px 0 0">Orders complete. Legend! Extra missions still earn coins.</p>`:`<p class="note" style="margin:6px 0 0">Missions, stories and puzzles all count. Do ${S.goal} today for a big supply drop.</p>`}</div>
 <div class="gogrid">
 <button class="go" id="cont">${thumb(nl<2?nt.words[nl][0]:nt.cover)}<div>▶ Next mission<small>${esc(nt.name)} · ${LEVELS[nl]}</small></div></button>
 ${seen>=6?`<button class="go" id="mix" style="background:#1d5f8f">${thumb('x_f35')}<div>🔀 Daily mix<small>${due?`${due} word${due>1?'s':''} to practise again`:'A bit of everything'}</small></div></button>`:''}
 <button class="go" id="goBase" style="background:#7a4f12">${thumb('x_warship')}<div>🏗️ My base<small>${Object.keys(S.own).length} built · spend your coins</small></div></button>
 <button class="go" id="goStories" style="background:#6b3a2e">${thumb('s_emuwar')}<div>📖 Funny true stories<small>${storiesOpen?`${Object.keys(S.stories).length} of ${STORIES.length} read`:`Opens after ${3-passed()} more mission${3-passed()===1?'':'s'}`}</small></div></button>
 <button class="go" id="goPuz" style="background:#3a6fb0">${thumb('compass')}<div>🧩 Puzzles<small>Unscramble, missing letter, memory</small></div></button>
 <button class="go" id="goFacts" style="background:#2f7d6d">${thumb('kookaburra')}<div>💡 My facts to share<small>${S.facts.length} fact${S.facts.length===1?'':'s'} learned</small></div></button>
 <button class="go" id="goReq" style="background:#8a6a1f">${thumb('x_cessna')}<div>🙋 I want to learn about…<small>Ask for a new topic</small></div></button>
 </div>
 <h2>All missions</h2>
 <div class="topics">${TOP.map(t=>{const u=imgUrl(t.cover);return `<section class="topic"><div class="hd" style="background-color:${esc(t.color)};${u?`background-image:url('${u}')`:''}"><b>${esc(t.name)}</b></div>
  ${[0,1,2,3].filter(l=>hasLevel(t,l)).map(l=>{const ok=unlocked(t,l),b=best(t,l);
   return `<button class="lv" data-t="${esc(t.id)}" data-l="${l}" ${ok?'':'disabled'}>${ok?'':'🔒 '}${l+1}. ${LEVELS[l]}<span class="st" aria-label="${b} stars">${b?'★'.repeat(b)+'☆'.repeat(3-b):''}</span></button>`}).join('')}
 </section>`}).join('')}</div>
 <div class="row"><button class="btn alt" id="goCol">📒 Words collected</button><button class="btn alt" id="goWings">🎖️ Wings</button><button class="btn alt" id="goHelp">🔒 Helpers</button></div>`;
 app.querySelectorAll('.lv').forEach(b=>b.onclick=()=>start(TOP.find(t=>t.id===b.dataset.t),+b.dataset.l));
 $('cont').onclick=()=>start(nt,nl);if($('mix'))$('mix').onclick=mix;$('goBase').onclick=base;
 $('goStories').onclick=()=>storiesOpen?stories():(speak('Finish a few more missions to open the stories.'),popText('🔒 Soon!'));
 $('goPuz').onclick=puzzles;$('goFacts').onclick=myFacts;$('goReq').onclick=request;
 if($('daily'))$('daily').onclick=()=>crate(200,400,()=>{dayRec().got=true;save();home()});
 $('goCol').onclick=collection;$('goWings').onclick=wings;$('goHelp').onclick=helperGate;scrollTo(0,0);
 if(!S.welcomed)welcome()}
function welcome(){modal.innerHTML=`<div class="modal"><div class="stage">${pic('eagle','photo')}<h1>Welcome, ${esc(S.name)}!</h1>
 <p style="font-size:20px">Do missions. Read words. Earn coins. Build your base.</p><button class="btn gold" id="wGo" style="font-size:24px;padding:12px 40px">Let’s go! ▶</button></div></div>`;
 $('wGo').onclick=()=>{S.welcomed=true;save();tone([[523,0,.15]]);speak(`Welcome, ${S.name}! Let’s start your first mission.`);modal.innerHTML='';const[t,l]=nextMission();setTimeout(()=>start(t,l),1200)}}

/* ---------- LESSONS ---------- */
let L=null;
function optsFor(q,pool,n){const bad=q.s?norm(q.s):'';const others=shuf(pool.filter(x=>x!==q.w&&!(' '+bad+' ').includes(' '+norm(x)+' ')));return shuf([q.w,...others.slice(0,n-1)])}
function wordQs(words,poolOf,n,nSay){const types=['pw','wp','hw'];const qs=shuf(words).map((w,i)=>({type:types[i%3],w}));
 shuf(words).slice(0,nSay).forEach(w=>qs.splice(1+Math.random()*qs.length|0,0,{type:'sw',w}));
 qs.forEach(q=>{if(q.type!=='sw')q.opts=optsFor(q,poolOf(q.w),n)});return qs}
function start(t,l){const n=nChoices(l);let qs,learn=[];
 const tw=t.words.flat();
 if(l<2){const pool=t.words[l];learn=pool.filter(w=>!collected(w));qs=wordQs(pool,()=>l===0?pool:tw,Math.min(n,pool.length),3)}
 else if(l===2){const ss=shuf(t.sent).map(([s,k])=>({s:s.replace('{N}',S.call),w:k}));
  qs=ss.slice(0,6).map(x=>({type:'sp',...x}));ss.slice(6).concat(ss.slice(0,ss.length>6?1:2)).slice(0,3).forEach(x=>qs.splice(1+Math.random()*qs.length|0,0,{type:'ss',...x}));
  qs.forEach(q=>{if(q.type==='sp')q.opts=optsFor(q,tw,Math.min(Math.max(n,3),tw.length))})}
 else qs=t.facts.map((f,i)=>({type:'fq',f,id:t.id+'-'+i,w:f.img}));
 L={t,l,qs,i:0,learn,li:0,first:0,miss:false,coins:0,xp:0,combo:0,best:0,said:{},mix:false};
 tickStreak();save();header();learn.length?learnCard():ask()}
function mix(){const seen=seenWords(),today=dayNo();
 const due=shuf(seen.filter(w=>(S.wc[w].due||0)<=today)),rest=shuf(seen.filter(w=>(S.wc[w].due||0)>today)).sort((a,b)=>(S.wc[b].m||0)-(S.wc[a].m||0));
 const words=[...due,...rest].slice(0,7);const n=Math.max(3,nChoices(1));
 const qs=wordQs(words,w=>WT[w].words.flat(),n,3);
 L={t:{id:'mix',name:'Daily mix',words:[words,[]]},l:9,qs,i:0,learn:[],li:0,first:0,miss:false,coins:0,xp:0,combo:0,best:0,said:{},mix:true};
 tickStreak();save();header();ask()}
function dots(total,i){return `<div class="dots" aria-label="Step ${i+1} of ${total}">${Array.from({length:total},(_,k)=>`<i class="${k<i?'on':k===i?'now':''}"></i>`).join('')}</div>`}
function topbar(){return `<div class="lhead"><button class="btn alt sm" id="quit">← Home</button><b style="font-size:17px;text-align:right">${esc(L.t.name)}${L.mix?'':' · '+LEVELS[L.l]}</b></div>`}
function reward(coins,xp){L&&(L.coins+=coins,L.xp+=xp);S.coins+=coins;S.xp+=xp;header()}
function learnCard(){const w=L.learn[L.li];
 app.innerHTML=topbar()+dots(L.learn.length,L.li)+`<div class="stage"><p class="ask">New word — look, listen, then say it</p>${pic(w,'photo')}
  <div class="big">${esc(w)}</div><div class="tools"><button class="hear" id="h">🔊 Hear it</button></div><div id="sayHere"></div><div class="say" id="say"></div>
  <div class="row" style="justify-content:center"><button class="btn" id="nx">${L.li<L.learn.length-1?'Next word →':'Start the quiz →'}</button></div></div>`;
 $('quit').onclick=home;$('h').onclick=()=>speak(w);
 sayBlock($('sayHere'),w,k=>{if(L.said[w])return;L.said[w]=1;const c=k==='mic'?15:5;reward(c,k==='mic'?2:1);logIt('v');sYes();popText(`+${c} 🪙`);
  const p=k==='mic'?pick(SAYPRAISE):'Nice!';$('say').textContent=p;speak(p)});
 $('nx').onclick=()=>{stopListen();L.li++;L.li<L.learn.length?learnCard():ask()};setTimeout(()=>speak(w),250)}
const comboTxt=()=>L.combo>=5?'🔥 Combo x3':L.combo>=3?'🔥 Combo x2':'';
const sentHTML=(s,small)=>`<div class="sent${small?' small':''}">${s.split(' ').map(w=>`<button>${esc(w)}</button>`).join('')}</div>`;
function wireSent(){app.querySelectorAll('.sent button').forEach(b=>b.onclick=()=>{b.classList.add('lit');setTimeout(()=>b.classList.remove('lit'),700);speak(b.textContent.replace(/[.!?,:;’']+$/g,'').replace(/^[‘']/,''))})}
function readSent(){const bs=[...app.querySelectorAll('.sent button')];let i=0;
 const next=()=>{bs.forEach(b=>b.classList.remove('lit'));if(i>=bs.length)return;const b=bs[i++];b.classList.add('lit');speak(b.textContent.replace(/[.!?,:;]/g,''),()=>setTimeout(next,80))};next()}
function ask(){const q=L.qs[L.i];L.miss=false;let body='';const hear=`<button class="hear" id="h">🔊 Hear it</button>`;
 if(q.type==='pw')body=`<p class="ask">Which word is this?</p>${pic(q.w,'photo')}`;
 if(q.type==='wp')body=`<p class="ask">Read the word. Find the picture.</p><div class="big">${esc(q.w)}</div><div class="tools">${hear}</div>`;
 if(q.type==='hw')body=`<p class="ask">Listen. Tap the word you hear.</p><div class="emo" style="font-size:80px">👂</div><div class="tools"><button class="hear" id="h">🔊 Hear it again</button></div>`;
 if(q.type==='sp')body=`<p class="ask">Read the sentence. Tap a word if you get stuck.</p>${sentHTML(q.s)}<div class="tools"><button class="hear" id="h">🔊 Read it to me</button></div><p class="ask" style="margin-top:8px">Which picture matches?</p>`;
 if(q.type==='sw')body=`<p class="ask">🎤 Read this word out loud</p><div class="big">${esc(q.w)}</div><div id="sayHere"></div><div class="tools"><button class="hear" id="h">🔊 Need help? Hear it</button></div>`;
 if(q.type==='ss')body=`<p class="ask">🎤 Read this sentence out loud</p>${sentHTML(q.s)}<div id="sayHere"></div><div class="tools"><button class="hear" id="h">🔊 Need help? Hear it</button></div>`;
 if(q.type==='fq'){body=`<p class="ask">💡 Fact file — read it, then answer</p>${pic(q.f.img,'photo')}${sentHTML(q.f.t,true)}<div class="tools"><button class="hear" id="h">🔊 Read it to me</button></div><p class="fact" style="margin:10px 0 0;font-size:22px">${esc(q.f.q)}</p>`;
  q.opts=q.opts||shuf(q.f.a)}
 const pic2=q.type==='wp'||q.type==='sp',hasCh=!['sw','ss'].includes(q.type),n=(q.opts||[]).length;
 app.innerHTML=topbar()+dots(L.qs.length,L.i)+`<div class="stage"><div class="combo" id="combo">${comboTxt()}</div>${body}${hasCh?`<div class="choices${n===4&&pic2?' n4':''}">${q.opts.map((o,i)=>`<button class="ch${pic2?' p':''}${q.type==='fq'?' t':''}" data-i="${i}" aria-label="${pic2?'picture '+(i+1):esc(o)}">${pic2?pic(o):esc(o)}</button>`).join('')}</div>`:''}<div class="say" id="say" aria-live="polite"></div></div>`;
 $('quit').onclick=home;wireSent();
 if($('h'))$('h').onclick=(q.s||q.f)?()=>{if(q.type==='ss')L.miss=true;readSent()}:()=>{if(q.type==='sw')L.miss=true;speak(q.w)};
 app.querySelectorAll('.ch').forEach(b=>b.onclick=()=>answer(b,q,q.opts[+b.dataset.i]));
 if(!hasCh)sayBlock($('sayHere'),q.s||q.w,k=>correct(q,k==='mic'?'say':'self'));
 if(q.type==='hw')setTimeout(()=>speak(q.w),300)}
function correct(q,kind){const isFact=q.type==='fq';
 if(!isFact){const before=S.wc[q.w]?.r||0;stat(q.w,!L.miss);if(before===2&&!L.miss)q.got=true}
 if(!L.miss){L.first++;L.combo++}else L.combo=0;L.best=Math.max(L.best,L.combo);
 const mult=L.combo>=5?3:L.combo>=3?2:1,base=isFact?20:kind==='say'?15:kind==='self'?8:10,c=base*mult;reward(c,kind==='say'?2:1);
 logIt('w');if(kind==='say')logIt('v');
 if(isFact&&!S.facts.includes(q.id)){S.facts.push(q.id);logIt('f')}
 (mult>1?sCombo:sYes)();popText(`+${c} 🪙${mult>1?' x'+mult:''}`);$('combo').textContent=comboTxt();
 const p=kind==='say'?pick(SAYPRAISE):pick(PRAISE),say=$('say');say.className='say';
 say.textContent=isFact?p+' Fact saved to share!':p+(q.got?` “${q.w}” collected!`:'');
 speak(['pw','wp','hw'].includes(q.type)?`${q.w}. ${p}`:p);save();
 setTimeout(()=>{if(!L||L.qs[L.i]!==q)return;L.i++;L.i<L.qs.length?ask():finish()},isFact?2200:1600)}
function answer(b,q,o){if(b.disabled)return;const say=$('say');
 if(o===(q.type==='fq'?q.f.a[0]:q.w)){app.querySelectorAll('.ch').forEach(x=>x.disabled=true);b.classList.add('yes');correct(q,'tap')}
 else{b.disabled=true;b.classList.add('no');sNo();if(!L.miss&&q.type!=='fq')stat(q.w,false);L.miss=true;L.combo=0;$('combo').textContent='';say.className='say try';
  const isPic=q.type==='wp'||q.type==='sp'||q.type==='fq';say.textContent=isPic?'Not that one. Have another go.':`That one says “${o}”. Have another go.`;
  speak(isPic?'Not that one. Have another go.':`That says ${o}. Have another go.`)}}
function finish(){stopListen();const pct=L.first/L.qs.length,st=pct>=.9?3:pct>=.7?2:1,key=L.t.id+'-'+L.l,before=wingOf(S.xp-L.xp);
 const bonus=50+(st===3?50:0);reward(bonus,5);if(!L.mix)S.best[key]=Math.max(S.best[key]||0,st);dayRec().n++;logIt('m');save();
 const r=wingOf(S.xp),promo=r>before,T=L.t,LL=L.l,mixed=L.mix;
 const nextL=!mixed&&[LL+1,LL+2].find(x=>x<=3&&hasLevel(T,x)&&unlocked(T,x)&&!best(T,x)),skip=!mixed&&st===3&&LL<2&&hasLevel(T,LL+2);
 sWin();confetti(promo?140:70);const d=dayRec();
 app.innerHTML=`<div class="stage"><div class="medal">${promo?'🎖️':'🏆'}</div><h1>${promo?`New wings: ${esc(WINGS[r][1])}!`:'Mission complete!'}</h1>
 <p style="font-size:46px;color:var(--gold);margin:0;letter-spacing:6px" aria-label="${st} of 3 stars">${'★'.repeat(st)}${'☆'.repeat(3-st)}</p>
 <p style="font-size:21px;margin:6px 0">You earned <b>${L.coins} 🪙</b>${st===3?' with a perfect-mission bonus':''}. Best combo: <b>${L.best}</b> in a row.</p>
 ${skip?`<p style="font-weight:700;color:var(--good)">Too easy for you! You can skip ahead.</p>`:''}
 <p class="note">Today’s orders: ${Math.min(d.n,S.goal)} of ${S.goal}${d.n>=S.goal&&!d.got?' — big supply drop waiting on the home screen!':''}</p>
 <p style="font-weight:700;margin:12px 0 0">A supply drop has landed! Tap it.</p><button class="crate" id="crate" aria-label="Open supply drop">📦</button>
 <div class="row" style="justify-content:center" id="after" hidden>${nextL?`<button class="btn gold" id="nx">Next: ${LEVELS[nextL]} →</button>`:''}
 <button class="btn" id="again">Play again</button><button class="btn alt" id="hm">Home</button></div></div>`;
 speak(promo?`Mission complete! New wings: ${WINGS[r][1]}!`:`Mission complete! Great work, ${S.call}.`);
 $('crate').onclick=()=>{const c=20+(Math.random()*9|0)*10;$('crate').outerHTML=`<div class="medal" style="font-size:60px;color:var(--gold);font-weight:700">+${c} 🪙</div>`;addCoins(c,'Supply drop!');save();$('after').hidden=false};
 if($('nx'))$('nx').onclick=()=>start(T,nextL);$('again').onclick=()=>mixed?mix():start(T,LL);$('hm').onclick=home}
function crate(min,max,done){const c=min+Math.round(Math.random()*(max-min)/10)*10;
 modal.innerHTML=`<div class="modal"><div class="stage"><h1>Supply drop</h1><button class="crate" id="mc">📦</button><p>Tap to open</p></div></div>`;
 $('mc').onclick=()=>{modal.querySelector('.stage').innerHTML=`<div class="medal">💰</div><h1>+${c} coins!</h1><button class="btn gold" id="mk">Collect</button>`;
  addCoins(c);confetti(90);speak(`${c} coins!`);save();$('mk').onclick=()=>{modal.innerHTML='';done&&done()}}}
function activityDone(coins,label){dayRec().n++;save();sWin();confetti(60);
 return `<div class="medal">🏆</div><h1>${label}</h1><p style="font-size:21px">You earned <b>${coins} 🪙</b>.</p><p class="note">Today’s orders: ${Math.min(dayRec().n,S.goal)} of ${S.goal}</p>`}

/* ---------- STORIES ---------- */
function stories(){header();
 app.innerHTML=`<button class="btn alt sm" id="bk">← Home</button><h1>Funny true stories</h1><p class="sub">Read a story, answer 2 easy questions, then tell someone about it!</p>
 <div class="list">${STORIES.map(s=>`<button class="item" data-s="${s.id}">${pic(s.img)}<div><b>${esc(s.title)}</b><small>${S.stories[s.id]?'✔ Read — read it again any time':s.pages.length+' short pages · 60 🪙'}</small></div></button>`).join('')}</div>`;
 $('bk').onclick=home;app.querySelectorAll('.item').forEach(b=>b.onclick=()=>story(STORIES.find(s=>s.id===b.dataset.s)));scrollTo(0,0)}
function story(s){let p=0,earned=0;const said={};tickStreak();
 const page=()=>{app.innerHTML=`<div class="lhead"><button class="btn alt sm" id="quit">← Stories</button><b>${esc(s.title)}</b></div>${dots(s.pages.length+s.qs.length,p)}
  <div class="stage">${pic(s.img,'photo')}${sentHTML(s.pages[p],true)}<div class="tools"><button class="hear" id="h">🔊 Read it to me</button></div><div id="sayHere"></div><div class="say" id="say"></div>
  <div class="row" style="justify-content:center"><button class="btn" id="nx">${p<s.pages.length-1?'Next page →':'Questions →'}</button></div></div>`;
  $('quit').onclick=stories;wireSent();$('h').onclick=readSent;
  sayBlock($('sayHere'),s.pages[p],k=>{if(said[p])return;said[p]=1;const c=k==='mic'?15:5;earned+=c;S.coins+=c;S.xp+=k==='mic'?2:1;header();logIt('v');sYes();popText(`+${c} 🪙`);$('say').textContent=pick(SAYPRAISE);save()});
  $('nx').onclick=()=>{stopListen();p++;p<s.pages.length?page():quiz(0)}};
 const quiz=i=>{const [qq,...a]=s.qs[i],opts=shuf(a);let miss=false;
  app.innerHTML=`<div class="lhead"><button class="btn alt sm" id="quit">← Stories</button><b>${esc(s.title)}</b></div>${dots(s.pages.length+s.qs.length,s.pages.length+i)}
  <div class="stage">${sentHTML(qq,true)}<div class="tools"><button class="hear" id="h">🔊 Read it to me</button></div><div class="choices">${opts.map((o,j)=>`<button class="ch t" data-j="${j}">${esc(o)}</button>`).join('')}</div><div class="say" id="say"></div></div>`;
  $('quit').onclick=stories;wireSent();$('h').onclick=readSent;
  app.querySelectorAll('.ch').forEach(b=>b.onclick=()=>{if(b.disabled)return;if(opts[+b.dataset.j]===a[0]){app.querySelectorAll('.ch').forEach(x=>x.disabled=true);b.classList.add('yes');const c=miss?10:20;earned+=c;S.coins+=c;S.xp+=1;header();sYes();popText(`+${c} 🪙`);
    $('say').textContent=pick(PRAISE);setTimeout(()=>i+1<s.qs.length?quiz(i+1):end(),1300)}else{miss=true;b.disabled=true;b.classList.add('no');sNo();$('say').className='say try';$('say').textContent='Not that one. Have another go.'}})};
 const end=()=>{const first=!S.stories[s.id],c=first?60:20;earned+=c;S.coins+=c;S.xp+=5;S.stories[s.id]=1;logIt('s');header();
  app.innerHTML=`<div class="stage">${activityDone(earned,'Story done!')}<p style="font-size:20px">Now tell someone about <b>${esc(s.title)}</b>!</p>
  <div class="row" style="justify-content:center"><button class="btn gold" id="tell">📣 Send it to Mum</button><button class="btn" id="more">More stories</button><button class="btn alt" id="hm">Home</button></div></div>`;
  speak('Story done! Now tell someone about it.');
  $('tell').onclick=()=>share(`📖 ${S.name} read a true story: ${s.title}!\n\n${s.pages.join(' ')}`);$('more').onclick=stories;$('hm').onclick=home};
 page()}

/* ---------- FACTS ---------- */
function myFacts(){const all=[];TOP.forEach(t=>t.facts.forEach((f,i)=>all.push({id:t.id+'-'+i,f,t})));const got=all.filter(x=>S.facts.includes(x.id));
 app.innerHTML=`<button class="btn alt sm" id="bk">← Home</button><h1>My facts to share</h1><p class="sub">${got.length} of ${all.length} learned. Finish a topic’s Fact file mission to learn more. Tap a fact to hear it, or send it to someone!</p>
 ${got.length?`<div class="list">${got.map((x,i)=>`<div class="item">${pic(x.f.img)}<div style="flex:1"><b style="font-size:18px">${esc(x.f.t)}</b><div class="row" style="margin-top:6px"><button class="btn alt sm" data-h="${i}">🔊 Hear</button><button class="btn gold sm" data-s="${i}">📣 Send</button></div></div></div>`).join('')}</div>
 <div class="row"><button class="btn gold" id="all">📣 Send all my facts</button></div>`:'<p class="card">No facts yet. Do a <b>Fact file</b> mission — it opens after the Sentences mission in each topic.</p>'}`;
 $('bk').onclick=home;
 app.querySelectorAll('[data-h]').forEach(b=>b.onclick=()=>speak(got[+b.dataset.h].f.t));
 app.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>share(`💡 Did you know? ${got[+b.dataset.s].f.t}\n— learned by ${S.name}`));
 if($('all'))$('all').onclick=()=>share(`💡 ${S.name}'s facts:\n\n`+got.map(x=>'• '+x.f.t).join('\n'));scrollTo(0,0)}

/* ---------- PUZZLES ---------- */
function puzWords(){let w=allWords().filter(x=>S.wc[x]&&/^[a-z]{3,8}$/.test(x));if(w.length<8)w=w.concat(TOP.flatMap(t=>t.words[0]).filter(x=>/^[a-z]{3,8}$/.test(x)));return [...new Set(w)]}
function puzzles(){header();
 app.innerHTML=`<button class="btn alt sm" id="bk">← Home</button><h1>Puzzles</h1><p class="sub">Each one counts towards today’s orders.</p><div class="list">
 <button class="item" id="p1"><div class="emo">🔤</div><div><b>Unscramble</b><small>Put the letters in the right order · 5 rounds</small></div></button>
 <button class="item" id="p2"><div class="emo">❓</div><div><b>Missing letter</b><small>Find the letter that fills the gap · 6 rounds</small></div></button>
 <button class="item" id="p3"><div class="emo">🃏</div><div><b>Memory match</b><small>Match each word to its picture</small></div></button></div>`;
 $('bk').onclick=home;$('p1').onclick=()=>unscramble(0,0);$('p2').onclick=()=>missing(0,0);$('p3').onclick=memory;scrollTo(0,0)}
function puzTop(title,i,n){return `<div class="lhead"><button class="btn alt sm" id="quit">← Puzzles</button><b>${title}</b></div>${n?dots(n,i):''}`}
function puzEnd(earned,label){logIt('p');app.innerHTML=`<div class="stage">${activityDone(earned,label)}<div class="row" style="justify-content:center"><button class="btn" id="more">More puzzles</button><button class="btn alt" id="hm">Home</button></div></div>`;
 speak(label);$('more').onclick=puzzles;$('hm').onclick=home}
function unscramble(r,earned){const w=pick(puzWords().filter(x=>x.length<=7));let letters=shuf(w.split(''));if(letters.join('')===w)letters=letters.reverse();
 const slots=Array(w.length).fill(null);let hinted=false;tickStreak();
 const draw=()=>{app.innerHTML=puzTop('Unscramble',r,5)+`<div class="stage">${pic(w,'photo')}<div class="slots">${slots.map((s,i)=>`<button data-s="${i}">${s===null?'':esc(letters[s])}</button>`).join('')}</div>
  <div class="tiles">${letters.map((l,i)=>`<button data-t="${i}" ${slots.includes(i)?'disabled':''}>${esc(l)}</button>`).join('')}</div>
  <div class="tools"><button class="hear" id="h">🔊 Hear the word</button><button class="hear" id="clr">↺ Clear</button></div><div class="say" id="say"></div></div>`;
  $('quit').onclick=puzzles;$('h').onclick=()=>{hinted=true;speak(w)};$('clr').onclick=()=>{slots.fill(null);draw()};
  app.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{const k=slots.indexOf(null);if(k<0)return;slots[k]=+b.dataset.t;tone([[520+k*60,0,.08]]);draw();checkIt()});
  app.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{slots[+b.dataset.s]=null;draw()})};
 const checkIt=()=>{if(slots.includes(null))return;const g=slots.map(i=>letters[i]).join('');
  if(g===w){const c=hinted?10:15;earned+=c;addCoins(c);S.xp+=1;header();$('say').textContent=`${pick(PRAISE)} It says ${w}!`;speak(`${w}! ${pick(PRAISE)}`);save();
   setTimeout(()=>r<4?unscramble(r+1,earned):puzEnd(earned,'Puzzle master!'),1500)}
  else{sNo();app.querySelector('.slots').classList.add('shake');$('say').className='say try';$('say').textContent='Not quite. Try again!';setTimeout(()=>{slots.fill(null);draw()},800)}};
 draw()}
function missing(r,earned){const w=pick(puzWords()),k=Math.random()*w.length|0,right=w[k];tickStreak();
 const pool='abcdefghijklmnoprstuwy'.split('').filter(x=>x!==right),opts=shuf([right,...shuf(pool).slice(0,2)]);let miss=false;
 app.innerHTML=puzTop('Missing letter',r,6)+`<div class="stage">${pic(w,'photo')}<div class="big">${esc(w.slice(0,k))}<span style="color:var(--gold)">_</span>${esc(w.slice(k+1))}</div>
 <div class="tools"><button class="hear" id="h">🔊 Hear the word</button></div><div class="choices">${opts.map(o=>`<button class="ch" data-o="${o}">${o}</button>`).join('')}</div><div class="say" id="say"></div></div>`;
 $('quit').onclick=puzzles;$('h').onclick=()=>speak(w);
 app.querySelectorAll('.ch').forEach(b=>b.onclick=()=>{if(b.disabled)return;if(b.dataset.o===right){app.querySelectorAll('.ch').forEach(x=>x.disabled=true);b.classList.add('yes');
   app.querySelector('.big').textContent=w;const c=miss?5:10;earned+=c;addCoins(c);S.xp+=1;header();speak(`${w}! ${pick(PRAISE)}`);save();setTimeout(()=>r<5?missing(r+1,earned):puzEnd(earned,'Sharp eyes!'),1400)}
  else{miss=true;b.disabled=true;b.classList.add('no');sNo()}})}
function memory(){const ws=shuf(puzWords()).slice(0,4);const cards=shuf(ws.flatMap(w=>[{w,p:1},{w,p:0}]));let open=[],done=0,moves=0,lock=false;tickStreak();
 const draw=()=>{app.innerHTML=puzTop('Memory match')+`<div class="stage"><p class="ask">Flip two cards. Match each word to its picture.</p><div class="mem" style="grid-template-columns:repeat(4,minmax(0,1fr))">${cards.map((c,i)=>
  `<button data-i="${i}" class="${c.done?'done':c.up?'up':''}">${c.up||c.done?(c.p?pic(c.w):esc(c.w)):'?'}</button>`).join('')}</div><div class="say" id="say"></div></div>`;
  $('quit').onclick=puzzles;app.querySelectorAll('.mem button').forEach(b=>b.onclick=()=>flip(+b.dataset.i))};
 const flip=i=>{const c=cards[i];if(lock||c.up||c.done)return;c.up=true;if(!c.p)speak(c.w);open.push(c);draw();
  if(open.length===2){moves++;const[a,b]=open;open=[];
   if(a.w===b.w){a.done=b.done=true;done++;sYes();setTimeout(draw,300);if(done===4){const c2=Math.max(20,60-moves*4);addCoins(c2);S.xp+=3;header();save();setTimeout(()=>puzEnd(c2,'All matched!'),900)}}
   else{lock=true;setTimeout(()=>{a.up=b.up=false;lock=false;draw()},1000)}}};
 draw()}

/* ---------- BASE ---------- */
function base(){header();const rw=S.rewards;
 app.innerHTML=`<button class="btn alt sm" id="bk">← Home</button><h1>My base</h1><p class="sub">You have <b>${S.coins} 🪙</b>. Tap something to buy it — read its name first!</p>
 ${rw.length?`<section class="zone" style="background:#a2266b"><h2>🎁 Real rewards</h2><div class="list">${rw.map((x,i)=>`<button class="item" data-r="${i}"><div class="emo">🎁</div><div><b>${esc(x.n)}</b><small>${x.p} 🪙 · from your helpers</small></div></button>`).join('')}</div></section>`:''}
 ${SHOP.map(z=>`<section class="zone" style="background:${z.c}"><h2>${esc(z.z)} · ${z.items.filter(i=>S.own[i[0]]).length}/${z.items.length}</h2><div class="grid">${z.items.map(([n,k,p])=>{const o=S.own[n],can=S.coins>=p;
  return `<button class="cell ${o?'own':can?'':'cant'}" data-n="${esc(n)}">${pic(k)}<b>${esc(n)}</b><small>${o?'✔ Yours':p+' 🪙'}</small></button>`}).join('')}</div></section>`).join('')}`;
 $('bk').onclick=home;
 app.querySelectorAll('.cell').forEach(c=>c.onclick=()=>{const n=c.dataset.n,it=SHOP.flatMap(z=>z.items).find(i=>i[0]===n);speak(n);if(!S.own[n])buy(it)});
 app.querySelectorAll('[data-r]').forEach(c=>c.onclick=()=>{const x=rw[+c.dataset.r];speak(x.n);buy([x.n,null,x.p],true)});scrollTo(0,0)}
function buy([n,k,p],real){const can=S.coins>=p;
 modal.innerHTML=`<div class="modal"><div class="stage">${k?pic(k,'photo'):'<div class="emo">🎁</div>'}<div class="big" style="font-size:clamp(34px,9vw,54px)">${esc(n)}</div>
 <p style="font-size:20px">${can?`Buy it for <b>${p} 🪙</b>?`:`You need <b>${p-S.coins} more 🪙</b>. Do a mission to earn them!`}</p>
 <div class="row" style="justify-content:center">${can?`<button class="btn gold" id="yes">Buy it!</button>`:''}<button class="btn alt" id="no">${can?'Not yet':'OK'}</button></div></div></div>`;
 $('no').onclick=()=>modal.innerHTML='';
 if(can)$('yes').onclick=()=>{S.coins-=p;sWin();confetti(100);
  if(real){S.claimed.push({n,d:new Date().toLocaleDateString('en-AU')});save();
   modal.innerHTML=`<div class="modal"><div class="stage"><h1>Reward unlocked!</h1><div class="voucher"><div class="emo" style="font-size:70px">🎁</div><div class="big" style="font-size:36px">${esc(n)}</div><p>Show this to your helper!</p></div><button class="btn gold" id="ok">Done</button></div></div>`;
   speak(`Reward unlocked: ${n}! Show this to your helper.`);$('ok').onclick=()=>{modal.innerHTML='';base()}}
  else{S.own[n]=Date.now();save();modal.innerHTML='';speak(`You bought the ${n}!`);base()}}}

/* ---------- REQUESTS ---------- */
function request(){header();
 app.innerHTML=`<button class="btn alt sm" id="bk">← Home</button><h1>I want to learn about…</h1><p class="sub">Type it, say it, or pick one. Your helpers will add it as a new topic.</p>
 <div class="card"><input type="text" id="rq" placeholder="Sharks, submarines, snakes…" maxlength="60" autocomplete="off"><div id="rqMic" style="margin-top:10px"></div>
 <div class="chips">${IDEAS.map(x=>`<button data-x="${esc(x)}">${esc(x)}</button>`).join('')}</div><button class="btn gold" id="rqGo">Send my idea</button></div>
 ${S.reqs.length?`<h2>Your ideas so far</h2><div class="list">${S.reqs.map(r=>`<div class="item"><div class="emo" style="width:56px;height:56px;font-size:32px">${r.done?'✅':'🕒'}</div><div><b>${esc(r.t)}</b><small>${r.done?'Added!':'Waiting for your helpers'}</small></div></div>`).join('')}</div>`:''}`;
 $('bk').onclick=home;
 app.querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>{$('rq').value=b.dataset.x;speak(b.dataset.x)});
 if(S.mic&&MIC!=='self'){$('rqMic').innerHTML=`<button class="mic" id="rqB">🎤 Say it instead</button>`;const b=$('rqB');
  b.onclick=()=>listen(null,{start:()=>{b.classList.add('on');b.textContent='👂 Listening…'},heard:t=>{if(t)$('rq').value=t},ok:()=>{},
   done:t=>{b.classList.remove('on');b.textContent='🎤 Say it instead';if(t)$('rq').value=t.trim()},fail:()=>{},none:()=>{b.remove()}},6000)}
 $('rqGo').onclick=()=>{const t=$('rq').value.trim();if(!t){speak('Type or say what you want to learn about.');return}
  S.reqs.unshift({t,d:new Date().toLocaleDateString('en-AU'),done:false});const today=S.reqs.filter(r=>r.d===S.reqs[0].d).length;if(today<=3)addCoins(20,'+20 🪙 Great idea!');save();
  modal.innerHTML=`<div class="modal"><div class="stage"><div class="medal">💡</div><h1>Great idea!</h1><p style="font-size:20px">Saved: <b>${esc(t)}</b>. Send it to your helper now?</p>
  <div class="row" style="justify-content:center"><button class="btn gold" id="snd">📣 Send it</button><button class="btn alt" id="ok">Later</button></div></div></div>`;speak('Great idea!');
  $('snd').onclick=()=>{share(`🙋 ${S.name} wants to learn about: ${t}\n\n(Helper: ask Claude to make a Reading Missions topic pack about "${t}".)`)};$('ok').onclick=()=>{modal.innerHTML='';request()}};scrollTo(0,0)}

/* ---------- COLLECTION + WINGS ---------- */
function collection(){const all=allWords(),got=all.filter(collected).length;
 app.innerHTML=`<button class="btn alt sm" id="bk">← Home</button><h1>Words collected</h1><p class="sub">${got} of ${all.length}. Get a word right 3 times to collect it. Tap one to hear it.</p>
 ${TOP.map(t=>`<h2>${esc(t.name)}</h2><div class="grid">${t.words.flat().map(w=>{const ok=collected(w);
  return `<button class="cell${ok?'':' locked'}" data-w="${ok?esc(w):''}">${pic(w)}<b>${ok?esc(w):'?'}</b></button>`}).join('')}</div>`).join('')}`;
 $('bk').onclick=home;app.querySelectorAll('.cell').forEach(c=>c.onclick=()=>c.dataset.w&&speak(c.dataset.w));scrollTo(0,0)}
function wings(){const r=wingOf(S.xp);
 app.innerHTML=`<button class="btn alt sm" id="bk">← Home</button><h1>${esc(S.name)}’s wings</h1><p class="sub">You have ${S.xp} XP. Right answers earn XP, saying words out loud earns double, and every mission earns 5 more.</p>
 <div class="list">${WINGS.map((x,i)=>`<div class="item${i>r?' lock':''}" style="${i===r?'box-shadow:inset 0 0 0 3px var(--gold)':''}"><div class="emo" style="width:64px;height:48px;background:var(--olive);border-radius:10px">${wingsSvg(i)}</div><div><b>${esc(x[1])}</b><small>${x[0]} XP${i===r?' · you are here':''}</small></div></div>`).join('')}</div>`;
 $('bk').onclick=home;scrollTo(0,0)}

/* ---------- HELPERS (PIN) ---------- */
function helperGate(){
 if(!S.pin){modal.innerHTML=`<div class="modal"><div class="stage"><h2 style="margin-top:0">Helper area</h2><p>Set a 4-digit PIN so only helpers can change settings.</p>
  <input type="password" inputmode="numeric" maxlength="6" id="pn" placeholder="New PIN"><div class="row" style="justify-content:center"><button class="btn" id="pS">Set PIN</button><button class="btn alt" id="pK">Skip for now</button><button class="btn alt" id="pX">Cancel</button></div></div></div>`;
  $('pS').onclick=()=>{const v=$('pn').value.trim();if(v.length>=4){S.pin=v;save();modal.innerHTML='';helper()}};$('pK').onclick=()=>{modal.innerHTML='';helper()};$('pX').onclick=()=>modal.innerHTML='';return}
 modal.innerHTML=`<div class="modal"><div class="stage"><h2 style="margin-top:0">Helper PIN</h2><input type="password" inputmode="numeric" maxlength="6" id="pn" placeholder="PIN"><p class="note" id="pm"></p>
 <div class="row" style="justify-content:center"><button class="btn" id="pO">Open</button><button class="btn alt" id="pX">Cancel</button><button class="btn alt sm" id="pF">Forgot PIN</button></div></div></div>`;
 $('pn').focus();$('pO').onclick=()=>{if($('pn').value.trim()===S.pin){modal.innerHTML='';helper()}else $('pm').textContent='Wrong PIN.'};$('pX').onclick=()=>modal.innerHTML='';
 $('pF').onclick=()=>{$('pm').innerHTML='To clear the PIN, type the answer to 17 × 23 and tap Open.';$('pO').onclick=()=>{const v=$('pn').value.trim();if(v===S.pin||v==='391'){if(v==='391'){S.pin='';save()}modal.innerHTML='';helper()}else $('pm').textContent='Not right.'}}}
function weekStats(days=7){const d0=dayNo()-days+1,t={w:0,v:0,m:0,f:0,s:0,p:0,days:0};Object.entries(S.log).forEach(([d,x])=>{if(+d>=d0){t.days++;for(const k in t)if(k!=='days')t[k]+=x[k]||0}});return t}
function reportText(){const w=weekStats(),mast=allWords().filter(x=>(S.wc[x]?.box||0)>=3),tr=tricky(),r=wingOf(S.xp);
 const nf=S.facts.slice(-3).map(id=>{const[t,i]=[id.slice(0,id.lastIndexOf('-')),+id.slice(id.lastIndexOf('-')+1)];return TOP.find(x=>x.id===t)?.facts[i]?.t}).filter(Boolean);
 return `📚 ${S.name}'s reading report\nThis week: practised ${w.days} day${w.days===1?'':'s'} (streak ${S.streak||0} 🔥)\n✅ ${w.w} words and sentences read right (${w.v} said out loud)\n🎯 ${w.m} missions · 📖 ${w.s} stories · 🧩 ${w.p} puzzles\n⭐ Knows well: ${mast.length} words${mast.length?` (${mast.slice(-12).join(', ')})`:''}\n${tr.length?`🔁 Practising: ${tr.slice(0,8).join(', ')}\n`:''}${nf.length?`💡 Facts learned:\n${nf.map(f=>'• '+f).join('\n')}\n`:''}🎖️ Wings: ${WINGS[r][1]} · 🪙 ${S.coins} coins`}
const tricky=()=>allWords().filter(w=>{const c=S.wc[w];return c&&c.m>=2&&c.m>=c.r/2});
function helper(){header();const w=weekStats(),all=weekStats(9999),tr=tricky();
 app.innerHTML=`<button class="btn alt sm" id="bk">← Home</button><h1>Helper area</h1>${saveWarn?'<p class="card" style="color:var(--red)">The phone’s storage for this app is full. Remove some helper photos or topics.</p>':''}
 <details class="sec" open><summary>📊 Progress report</summary>
  <table><thead><tr><th></th><th class="n">This week</th><th class="n">All time</th></tr></thead><tbody>
  <tr><td>Days practised</td><td class="n">${w.days}</td><td class="n">${all.days}</td></tr><tr><td>Read right</td><td class="n">${w.w}</td><td class="n">${all.w}</td></tr>
  <tr><td>Said out loud</td><td class="n">${w.v}</td><td class="n">${all.v}</td></tr><tr><td>Missions</td><td class="n">${w.m}</td><td class="n">${all.m}</td></tr>
  <tr><td>Stories</td><td class="n">${w.s}</td><td class="n">${all.s}</td></tr><tr><td>Puzzles</td><td class="n">${w.p}</td><td class="n">${all.p}</td></tr>
  <tr><td>Facts learned</td><td class="n">${w.f}</td><td class="n">${S.facts.length}</td></tr></tbody></table>
  <p><b>Words he knows well:</b> ${allWords().filter(x=>(S.wc[x]?.box||0)>=3).length} · <b>Collected:</b> ${allWords().filter(collected).length} of ${allWords().length}</p>
  ${tr.length?`<p><b>Tricky words to practise together:</b> ${tr.map(esc).join(', ')}</p>`:''}
  <div class="row"><button class="btn gold" id="rep">📣 Send report to Mum & Dad</button><button class="btn alt" id="words">Every word</button></div></details>
 <details class="sec"${S.reqs.some(r=>!r.done)?' open':''}><summary>🙋 Topics he asked for (${S.reqs.filter(r=>!r.done).length})</summary>
  ${S.reqs.length?S.reqs.map((r,i)=>`<div class="row" style="align-items:center;margin-top:8px"><span style="flex:1"><b>${esc(r.t)}</b> <span class="note">${esc(r.d)}${r.done?' · done':''}</span></span><button class="btn alt sm" data-rd="${i}">${r.done?'Undo':'Mark done'}</button><button class="btn alt sm" data-rx="${i}">✕</button></div>`).join(''):'<p class="note">None yet.</p>'}
  <p class="note">To get a full topic (words, sentences, facts, real photos), send the idea to Claude and ask for a Reading Missions topic pack. You can also build a simple one yourself below.</p></details>
 <details class="sec"><summary>🎁 Real-life rewards</summary><p class="note">Things he can buy with coins in his base, like “Pick the fishing spot” for 1000 coins. One mission earns about 150–250 coins.</p>
  ${S.rewards.map((r,i)=>`<div class="row" style="align-items:center;margin-top:6px"><span style="flex:1">🎁 <b>${esc(r.n)}</b> — ${r.p} 🪙</span><button class="btn alt sm" data-wx="${i}">✕</button></div>`).join('')}
  <label class="f" for="rwN">New reward</label><input type="text" id="rwN" maxlength="50" placeholder="Choose dinner"><label class="f" for="rwP">Price in coins</label><input type="number" id="rwP" min="10" step="10" value="800">
  <div class="row"><button class="btn" id="rwAdd">Add reward</button></div>
  ${S.claimed.length?`<h3>Claimed</h3>${S.claimed.slice(-10).reverse().map(c=>`<p style="margin:4px 0">✅ ${esc(c.n)} <span class="note">${esc(c.d)}</span></p>`).join('')}`:''}</details>
 <details class="sec"><summary>🎚️ Difficulty</summary>
  <label class="f" for="df">Number of choices</label><select id="df">${[['auto','Automatic (adjusts to how he is going)'],['easy','Easy — 2 choices'],['normal','Normal — 3 choices'],['hard','Hard — 4 choices']].map(([v,t])=>`<option value="${v}"${S.diff===v?' selected':''}>${t}</option>`).join('')}</select>
  <label class="f" for="gl">Daily orders (activities per day)</label><select id="gl">${[2,3,4,5,6].map(v=>`<option${S.goal===v?' selected':''}>${v}</option>`).join('')}</select>
  <label class="tog"><input type="checkbox" id="ua"${S.unlockAll?' checked':''}> Unlock every mission and story</label>
  <label class="tog"><input type="checkbox" id="mc"${S.mic?' checked':''}> Use the microphone to check words he says</label>
  <p class="note" style="margin:4px 0 0 40px">${MIC==='claude'?'Listening through Claude.':MIC==='native'?'Listening through this phone.':'Listening is not available here — he taps “I said it” instead.'}</p>
  <div class="row"><button class="btn" id="dfS">Save</button></div></details>
 <details class="sec"><summary>➕ Make your own topic</summary><p class="note">Add words with photos from your phone. 4 or more words makes a mission; 7 or more adds a second; 3 sentences adds a sentence mission.</p>
  ${S.custom.map(c=>`<div class="row" style="align-items:center;margin-top:6px"><span style="flex:1"><b>${esc(c.name)}</b> <span class="note">${c.list.length} words · ${(c.sent||[]).length} sentences</span></span><button class="btn alt sm" data-ce="${esc(c.id)}">Edit</button></div>`).join('')}
  <label class="f" for="ctN">New topic name</label><input type="text" id="ctN" maxlength="30" placeholder="Snakes"><div class="row"><button class="btn" id="ctAdd">Create topic</button></div></details>
 <details class="sec"><summary>📥 Add a topic pack from Claude</summary><p class="note">Paste the code Claude gives you.</p><textarea id="pk" rows="3"></textarea><div class="row"><button class="btn" id="pkGo">Add pack</button><span class="note" id="pkM"></span></div></details>
 <details class="sec"><summary>🔊 Name and voice</summary>
  <label class="f" for="nm">Name on screen</label><input type="text" id="nm" value="${esc(S.name)}" maxlength="30">
  <label class="f" for="cl">Name used in sentences</label><input type="text" id="cl" value="${esc(S.call)}" maxlength="20">
  <label class="f" for="ac">Voice accent</label><select id="ac">${[['en-AU','Australian'],['en-GB','British'],['en-NZ','New Zealand'],['en-US','American']].map(([v,t])=>`<option value="${v}"${S.accent===v?' selected':''}>${t}</option>`).join('')}</select>
  <label class="f" for="rt">Voice speed</label><select id="rt">${[[.65,'Slow'],[.8,'A bit slow'],[1,'Normal']].map(([v,t])=>`<option value="${v}"${S.rate==v?' selected':''}>${t}</option>`).join('')}</select>
  <label class="tog"><input type="checkbox" id="sd"${S.sound?' checked':''}> Sound effects</label>
  <div class="row"><button class="btn" id="vS">Save</button><button class="btn alt" id="vT">🔊 Test voice</button></div></details>
 <details class="sec"><summary>💾 Backup, PIN and reset</summary><p class="note">Progress is saved on this phone. Copy the backup code to keep it safe or move it to a new phone.</p>
  <div class="row"><button class="btn alt" id="cp">Copy backup code</button><button class="btn alt" id="pinC">${S.pin?'Change PIN':'Set PIN'}</button></div>
  <label class="f" for="rs2">Restore from a backup code</label><textarea id="rs2" rows="2"></textarea><div class="row"><button class="btn alt" id="rsb">Restore</button><span id="rsm2" class="note"></span></div>
  <h3>Start again</h3><p class="note">Clears coins, wings, base and progress. Keeps settings, rewards and your topics.</p><button class="btn alt" id="rs">Reset progress</button> <span id="rsm" class="note"></span></details>
 <p><button class="btn alt sm" id="cred">📷 Photo credits</button></p>`;
 $('bk').onclick=home;$('rep').onclick=()=>share(reportText());$('words').onclick=wordTable;
 app.querySelectorAll('[data-rd]').forEach(b=>b.onclick=()=>{const r=S.reqs[+b.dataset.rd];r.done=!r.done;save();helper()});
 app.querySelectorAll('[data-rx]').forEach(b=>b.onclick=()=>{S.reqs.splice(+b.dataset.rx,1);save();helper()});
 app.querySelectorAll('[data-wx]').forEach(b=>b.onclick=()=>{S.rewards.splice(+b.dataset.wx,1);save();helper()});
 $('rwAdd').onclick=()=>{const n=$('rwN').value.trim(),p=Math.max(10,+$('rwP').value||0);if(!n)return;S.rewards.push({n,p});save();helper()};
 $('dfS').onclick=()=>{S.diff=$('df').value;S.goal=+$('gl').value;S.unlockAll=$('ua').checked;S.mic=$('mc').checked;save();popText('Saved ✔')};
 app.querySelectorAll('[data-ce]').forEach(b=>b.onclick=()=>editTopic(b.dataset.ce));
 $('ctAdd').onclick=()=>{const n=$('ctN').value.trim();if(!n)return;const c={id:'c'+Date.now(),name:n,color:pick(['#7a4f12','#a2266b','#2f7d6d','#3b3f4a','#1d5f8f']),list:[],sent:[],facts:[]};S.custom.push(c);save();buildTopics();editTopic(c.id)};
 $('pkGo').onclick=()=>importPack($('pk').value);
 $('vS').onclick=()=>{S.name=$('nm').value.trim()||'Captain Birdman';S.call=$('cl').value.trim()||'Birdman';S.accent=$('ac').value;S.rate=+$('rt').value;S.sound=$('sd').checked;save();header();popText('Saved ✔')};
 $('vT').onclick=()=>{const a=S.accent,r=S.rate;S.accent=$('ac').value;S.rate=+$('rt').value;speak(`G’day ${$('cl').value||'Birdman'}. Ready for a mission?`);S.accent=a;S.rate=r};
 $('cp').onclick=()=>{const code=btoa(unescape(encodeURIComponent(JSON.stringify(S))));$('rs2').value=code;
  try{navigator.clipboard.writeText(code).then(()=>$('rsm2').textContent='Copied!',()=>$('rsm2').textContent='Select the code in the box and copy it.')}catch(e){$('rsm2').textContent='Select the code in the box and copy it.'}};
 $('rsb').onclick=()=>{try{const o=JSON.parse(decodeURIComponent(escape(atob($('rs2').value.trim()))));if(typeof o.xp!=='number')throw 0;S=Object.assign(JSON.parse(JSON.stringify(FRESH)),o);save();buildTopics();home()}catch(e){$('rsm2').textContent='That code did not work.'}};
 $('pinC').onclick=()=>{S.pin='';save();helperGate()};
 let armed=false;$('rs').onclick=()=>{if(!armed){armed=true;$('rs').textContent='Tap again to reset';$('rsm').textContent='This cannot be undone.';return}
  const keep={};['name','call','accent','rate','sound','mic','diff','goal','pin','rewards','custom','reqs','welcomed'].forEach(k=>keep[k]=S[k]);S=Object.assign(JSON.parse(JSON.stringify(FRESH)),keep);save();home()};
 $('cred').onclick=credits;scrollTo(0,0)}
function wordTable(){const rows=allWords().map(w=>[w,S.wc[w]]).filter(x=>x[1]);
 app.innerHTML=`<button class="btn alt sm" id="bk">← Helper area</button><h1>Every word</h1>${rows.length?`<table><thead><tr><th>Word</th><th class="n">Right</th><th class="n">Missed</th><th class="n">Level</th></tr></thead><tbody>${rows.map(([w,c])=>`<tr><td>${esc(w)}</td><td class="n">${c.r}</td><td class="n">${c.m}</td><td class="n">${c.box||0}/6</td></tr>`).join('')}</tbody></table>`:'<p class="note">Nothing yet.</p>'}<p class="note">Level goes up each time he gets a word right first try, and the Daily mix brings words back just before he might forget them.</p>`;
 $('bk').onclick=helper;scrollTo(0,0)}
function fileToData(file,cb){const u=URL.createObjectURL(file),im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=480;c.height=360;const x=c.getContext('2d');
 const r=Math.max(480/im.width,360/im.height),w=im.width*r,h=im.height*r;x.drawImage(im,(480-w)/2,(360-h)/2,w,h);URL.revokeObjectURL(u);cb(c.toDataURL('image/jpeg',.7))};im.onerror=()=>cb('');im.src=u}
function editTopic(id){const c=S.custom.find(x=>x.id===id);if(!c)return helper();let photo='';
 app.innerHTML=`<button class="btn alt sm" id="bk">← Helper area</button><h1>${esc(c.name)}</h1>
 <div class="card"><h2 style="margin-top:0">Add a word</h2><label class="f" for="ew">Word (one simple word works best)</label><input type="text" id="ew" maxlength="20" autocomplete="off" autocapitalize="none">
 <label class="f" for="ep">Photo</label><input type="file" id="ep" accept="image/*"><div id="epv"></div>
 <label class="f" for="es">A short sentence with the word (optional)</label><input type="text" id="es" maxlength="60" placeholder="The snake is long.">
 <div class="row"><button class="btn" id="eAdd">Add word</button><span class="note" id="em"></span></div></div>
 <h2>Words (${c.list.length})</h2><div class="grid">${c.list.map((x,i)=>`<div class="cell">${pic(x.w)}<b>${esc(x.w)}</b><button class="btn alt sm" data-x="${i}">Remove</button></div>`).join('')}</div>
 ${(c.sent||[]).length?`<h2>Sentences</h2>${c.sent.map((s,i)=>`<div class="row" style="align-items:center;margin-top:6px"><span style="flex:1">${esc(s[0])}</span><button class="btn alt sm" data-sx="${i}">✕</button></div>`).join('')}`:''}
 <h2>Delete topic</h2><button class="btn alt" id="del">Delete “${esc(c.name)}”</button>`;
 $('bk').onclick=helper;
 $('ep').onchange=e=>{const f=e.target.files[0];if(f)fileToData(f,d=>{photo=d;$('epv').innerHTML=d?`<img class="photo" src="${d}" alt="" style="max-width:240px">`:'That photo did not load.'})};
 $('eAdd').onclick=()=>{const w=$('ew').value.trim().toLowerCase(),s=$('es').value.trim();if(!w){$('em').textContent='Type a word first.';return}
  if(WT[w]&&!c.list.some(x=>x.w===w)){$('em').textContent='That word is already in another topic.';return}
  c.list=c.list.filter(x=>x.w!==w);c.list.push({w,img:photo||'📷'});if(s)(c.sent=c.sent||[]).push([s,w]);save();buildTopics();editTopic(id)};
 app.querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>{c.list.splice(+b.dataset.x,1);save();buildTopics();editTopic(id)});
 app.querySelectorAll('[data-sx]').forEach(b=>b.onclick=()=>{c.sent.splice(+b.dataset.sx,1);save();editTopic(id)});
 let armed=false;$('del').onclick=()=>{if(!armed){armed=true;$('del').textContent='Tap again to delete';return}S.custom=S.custom.filter(x=>x.id!==id);save();buildTopics();helper()};scrollTo(0,0)}
function importPack(code){try{let t=code.trim();if(!t.startsWith('{'))t=decodeURIComponent(escape(atob(t)));const p=JSON.parse(t);
  if(!p.name||!Array.isArray(p.words))throw 0;
  const c={id:'c'+Date.now(),name:String(p.name).slice(0,30),color:/^#[0-9a-f]{6}$/i.test(p.color)?p.color:'#7a4f12',
   list:p.words.slice(0,14).map(x=>Array.isArray(x)?{w:String(x[0]).toLowerCase().slice(0,20),img:String(x[1]||'📷').slice(0,8)}:{w:String(x).toLowerCase(),img:'📷'}).filter(x=>!WT[x.w]),
   sent:(p.sentences||[]).slice(0,10).map(s=>[String(s[0]).slice(0,80),String(s[1]).toLowerCase()]),
   facts:(p.facts||[]).slice(0,8).map(f=>({t:String(f.t).slice(0,240),q:String(f.q).slice(0,120),a:(f.a||[]).slice(0,3).map(String),img:f.img?String(f.img):''})).filter(f=>f.a.length===3)};
  c.facts.forEach(f=>{if(!f.img)f.img=c.list[0]?.w||''});
  if(c.list.length<4)throw 0;S.custom.push(c);
  if(Array.isArray(p.stories))p.stories.slice(0,4).forEach((s,i)=>{if(s.title&&Array.isArray(s.pages)&&!STORIES.some(x=>x.title===s.title))STORIES.push({id:c.id+'s'+i,title:String(s.title),img:c.list[0].w,pages:s.pages.map(String),qs:(s.qs||[]).map(q=>q.map(String))})});
  c.stories=p.stories||[];save();buildTopics();$('pkM').textContent=`Added “${c.name}”!`;S.reqs.forEach(r=>{if(norm(r.t)===norm(c.name))r.done=true});save()}
 catch(e){$('pkM').textContent='That pack code did not work.'}}
/* stories that came with packs */
S.custom.forEach(c=>(c.stories||[]).slice(0,4).forEach((s,i)=>{if(s.title&&Array.isArray(s.pages)&&!STORIES.some(x=>x.title===s.title))STORIES.push({id:c.id+'s'+i,title:String(s.title),img:c.list[0]?.w,pages:s.pages.map(String),qs:(s.qs||[]).map(q=>q.map(String))})}));
function credits(){app.innerHTML=`<button class="btn alt sm" id="bk">← Helper area</button><h1>Photo credits</h1><p class="sub">Photos from Wikimedia Commons, used under their free licences.</p>
 <table class="stack"><tbody>${Object.entries(CREDITS).map(([k,c])=>`<tr><td>${esc(k.replace(/^[xs]_/,''))}</td><td>${esc(c.artist||'Unknown')} · ${esc(c.license)}${/^https:\/\//.test(c.page)?` · <a href="${esc(c.page)}" target="_blank" rel="noopener">source</a>`:''}</td></tr>`).join('')}</tbody></table>`;
 $('bk').onclick=helper;scrollTo(0,0)}

$('rankBtn').onclick=wings;
home();
}
