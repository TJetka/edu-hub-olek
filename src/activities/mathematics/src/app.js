
import {SERIES, SETS, MAIN, BONUS, SIZE, makeSet, rules, endingRule} from './questions.js';
import {newServing, validServing, cafeMove, orders} from './pancakes.js';
import {breakfast, cafeScreen} from './cafe.js';
import {newCup, validCup, cupAction, arenas} from './cup.js';
import {trophy, cupScreen, animateCup} from './arena.js';


const levels=['Dodawanie','Odejmowanie','Mnożenie','Podzielność','Wielki finał','Dogrywka'];
const $=id=>document.getElementById(id);
const app=$('app'), head=$('head'),dialog=$('overlay'),pane=$('pane');
// The standalone download has no parent page or shared settings.
const hub = location.protocol === 'file:' ? null : $('hub-navigation');
const hubLink = hub?.innerHTML || '';
const iconPaths={
 chevron:'<path d="M5 9l7 7 7-7" stroke-width="2.8"/>',
 dice:'<g transform="rotate(12 12 12)"><rect x="3" y="3" width="18" height="18" rx="4" fill="currentColor" stroke="none"/><path d="M8 8h.1M16 8h.1M12 12h.1M8 16h.1M16 16h.1" stroke="#38275b" stroke-width="2.8"/></g>',
 play:'<path d="M5 4Q5 1 8 3L21 10Q24 12 21 14L8 21Q5 23 5 20Z" fill="currentColor" stroke="none"/>',
 sound:'<path d="M3 9h4l5 -5v16l-5 -5H3zM16 8Q20 12 16 16M19 5Q26 12 19 19"/>',
 mute:'<path d="M3 9h4l5 -5v16l-5 -5H3zM16 9l6 6m-6 0 6 -6"/>',
 full:'<path d="M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5"/>',
 mini:'<path d="M9 4v5H4m11 -5v5h5M9 20v-5H4m11 5v-5h5"/>',
 users:'<circle cx="9" cy="8" r="3.5"/><path d="M2 20a7 6 0 0 1 14 0M16 6a3 3 0 0 1 0 6m2 3a5 5 0 0 1 4 5"/>',
 pause:'<rect x="5" y="4" width="5" height="16" rx="1" fill="currentColor" stroke="none"/><rect x="14" y="4" width="5" height="16" rx="1" fill="currentColor" stroke="none"/>',
 close:'<path d="M5 5l14 14m0 -14L5 19"/>',
 bulb:'<path d="M9 17c0 -5 -4 -4 -4 -9a7 7 0 0 1 14 0c0 5 -4 4 -4 9zM10 21h4"/>',
 tick:'<path d="M4 12l5 5L20 6" stroke-width="3"/>',
 time:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
 down:'<path d="M12 3v11m-5 -4 5 5 5 -5M4 17v3h16v-3"/>',
 retry:'<path d="M3 10a9 9 0 1 1 2 8M3 4v6h6"/>',
 home:'<path d="M2 11l10 -8 10 8M5 9v11h5v-6h4v6h5V9"/>',
};
const icon=k=>'<svg class="ico '+k+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.15" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+iconPaths[k]+'</svg>';
const star='<svg aria-hidden="true" viewBox="0 0 64 64"><use href="#star"/></svg>';
const cat='<div class="hero"><svg aria-hidden="true" viewBox="0 0 495 485"><use href="#milo"/></svg></div>';
const pal=[['#a2ffe4','#28d2bd','#138aab'],['#ffb8a7','#ff726c','#c23c81'],['#ffe889','#ffb42c','#f07337'],['#bde6ff','#679bff','#4948de'],['#f5c2ff','#ba76ff','#6b40da'],['#fbefa8','#e69b33','#d0374b']];
let serial=0;
function planet(n){
 const id='p'+(++serial),c=pal[n],signs=['M32 50H68M50 32V68','M32 50H68','M36 36L64 64M64 36L36 64','M32 50H68M50 32v.3M50 68v.3'];
 return '<svg class="planet" viewBox="0 0 100 100" aria-hidden="true"><defs><radialGradient id="'+id+'" cx=".3" cy=".2" r=".8"><stop stop-color="'+c[0]+'"/><stop offset=".54" stop-color="'+c[1]+'"/><stop offset="1" stop-color="'+c[2]+'"/></radialGradient><clipPath id="c'+id+'"><circle cx="50" cy="50" r="45"/></clipPath></defs>'+
 '<circle cx="50" cy="50" r="45" fill="url(#'+id+')" stroke="'+c[0]+'" stroke-width="2.3"/><g clip-path="url(#c'+id+')" transform="rotate('+(n%2?24:-25)+' 50 50)">'+
 (n%2?'<path d="M-5 25Q40 52 115 18M-5 61Q60 90 105 53M0 80Q40 105 110 75" stroke="#fff" opacity=".19" stroke-width="9" fill="none"/>':'<g fill="'+c[2]+'" opacity=".43"><circle cx="30" cy="19" r="6"/><ellipse cx="70" cy="75" rx="10" ry="7"/><circle cx="17" cy="54" r="6"/><circle cx="81" cy="48" r="4"/><circle cx="50" cy="81" r="4"/></g>')+
 '<path d="M24 18Q38 7 57 11" stroke="white" opacity=".52" stroke-width="5" fill="none" stroke-linecap="round"/></g>'+
 (n<4?'<g stroke-linecap="round" stroke-width="10" fill="none"><path d="'+signs[n]+'" transform="translate(0 3)" stroke="#341957" opacity=".35"/><path d="'+signs[n]+'" stroke="white"/></g>':'<use href="#star" x="23" y="22" width="54" height="54"/>')+'</svg>'
}
function course(active=-1,practice=false){
 return '<div class="course"><svg class="track" viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true"><path d="M100 50Q200 8 300 24T500 50Q600 58 700 24T900 50" fill="none" stroke="#b6bcff" stroke-width="3" stroke-linecap="round" stroke-dasharray="6 12"/></svg><div class="destinations">'+levels.slice(0,5).map((l,i)=>{
   const label=planet(i)+'<span>'+l+'</span>';
   if(!practice)return '<div class="place '+(active===i?'here':active>=0&&i>active?'dim':'')+'">'+label+'</div>';
   const savedPlanet=readSlot(selectedId,i);
   const done=complete(savedPlanet);
   const status=!savedPlanet?'':done?'Ukończono':'Wznów od zadania '+(savedPlanet.index+1);
   const badge=!savedPlanet?'':'<b class="badge '+(done?'done':'')+'">'+(done?icon('tick'):(savedPlanet.index+1)+'/'+savedPlanet.order.length)+'</b>';
   return btn('planet',label+badge,'place','data-k="'+i+'" aria-label="'+l+' · '+SIZE+' zadań'+(status?', '+status:'')+'"');
 }).join('')+'</div></div>'
}
function stars(){
 let s=3297;const rnd=()=>((s=Math.imul(s,16807)>>>0)/4294967296);
 let html='';
 for(let i=0;i<210;i++){
   let x=rnd()*100,y=rnd()*100,lit=i%8===0,size=lit?7+rnd()*14:1+rnd()*2.9;
   if(lit&&x>24&&x<76&&y>20&&y<75)continue;
   html+='<i class="'+(lit?'spark':'')+'" style="left:'+x+'%;top:'+y+'%;width:'+size+'px;height:'+size+'px;opacity:'+(rnd()*.7+.22)+';animation-delay:-'+rnd()*5+'s;'+(lit?'background:'+['#fff2bf','#a9b5ff','#b3f4ff'][i%3]:'')+'"></i>'
 }$('stars').innerHTML=html
}
const btn=(a,t,c='btn',attr='')=>'<button type="button" class="'+c+'" data-a="'+a+'" '+attr+'>'+t+'</button>';
const circle=(action,ico,label)=>btn(action,icon(ico),'round circle','aria-label="'+label+'" title="'+label+'"');
const fmt=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,'\u202f');
const wordOp={'+':'plus','−':'minus','×':'razy'};
const num=n=>{if(n===0)return 'zero';const tens=['','','dwadzieścia','trzydzieści','czterdzieści','pięćdziesiąt','sześćdziesiąt','siedemdziesiąt','osiemdziesiąt','dziewięćdziesiąt'],units=['','jeden','dwa','trzy','cztery','pięć','sześć','siedem','osiem','dziewięć','dziesięć','jedenaście','dwanaście','trzynaście','czternaście','piętnaście','szesnaście','siedemnaście','osiemnaście','dziewiętnaście'],hundreds=['','sto','dwieście','trzysta','czterysta','pięćset','sześćset','siedemset','osiemset','dziewięćset'];
 const group=n=>[hundreds[Math.floor(n/100)],n%100>=20?tens[Math.floor(n/10)%10]:'',units[n%100<20?n%100:n%10]].filter(Boolean).join(' ');
 return n===1000 ? 'tysiąc' : group(n)
}

const key='kosmiczne.'+SERIES;
const validId=n=>Number.isInteger(n)&&n>=1&&n<=SETS;
const previousKey='kosmiczne.milo-1000-v1';
const temporary=new Map();
function get(k){
  if(temporary.has(k))return JSON.parse(temporary.get(k));
  try{return JSON.parse(localStorage.getItem(k))}catch{return null}
}
function put(k,v){
  const value=JSON.stringify(v);
  try{localStorage.setItem(k,value);temporary.delete(k);return true}
  catch{temporary.set(k,value);return false}
}
const complete=s=>!!s&&s.index>=s.order.length;
const scope=s=>(s?.main||s)?.planet??-1;
const slot=(id,n)=>key+'.set.'+id+(n===-1?'.full':'.planet.'+n);
const restoreTasks=s=>makeSet(s.setId,s.legacy||[]);
// Keep v2 question IDs for reports and saved picks. Only change the order of play.
const divisionStart=3*SIZE;
const divisionOrder=[30,31,27,28,29,24,25,26]; // 10, 5, 2, easiest first within each group
function playOrder(planet){
  const first=planet===-1?0:planet*SIZE;
  return Array.from({length:planet===-1?MAIN:SIZE},(_,k)=>{
    const id=first+k;
    return divisionOrder[id-divisionStart]??id;
  });
}
function validOrder(order,planet){
  const first=planet===-1?0:planet*SIZE;
  const expected=playOrder(planet);
  return order.length===expected.length && (order.every((id,k)=>id===expected[k]) ||
    order.every((id,k)=>id===first+k));
}
let S=null, audioOn=(get(key+'.sound')??get(previousKey+'.sound'))!==false, screen='home',returnFocus=null,toastTimer,handle,narration='',soundCtx,activeVoice,voiceIssue=false;
let warned=false;
function validSession(s) {
  if(!s || !validId(s.setId) || !['main','planet','extra','review'].includes(s.mode) ||
     !Array.isArray(s.order) || !s.order.length || s.order.length>MAIN ||
     !s.order.every(i=>Number.isInteger(i)&&i>=0&&i<MAIN+BONUS) ||
     !Array.isArray(s.records) || s.index!==s.records.length || s.index>s.order.length ||
     !Array.isArray(s.lessons) || ![0,1,2,3].includes(s.part))return false;
  if(s.mode==='main'){
    if(!validOrder(s.order,-1) || s.main || scope(s)!==-1)return false;
  }else if(s.mode==='planet'){
    if(!Number.isInteger(s.planet)||s.planet<0||s.planet>=5||
      !validOrder(s.order,s.planet)||s.main||s.rest)return false;
  }else if(!['main','planet'].includes(s.main?.mode) || s.main.setId!==s.setId ||
      !validSession(s.main)||!complete(s.main))return false;
  if(s.legacy!==undefined&&(!Array.isArray(s.legacy)||s.legacy.length>MAIN||
    !s.legacy.every(i=>s.order.slice(0,s.index+(s.current?.outcome?1:0)).includes(i))))return false;
  const tasks=restoreTasks(s);
  const validPick=(v,p)=>Array.isArray(v)?v.length<=2&&v.every(n=>p.choices.includes(n)):p.choices.includes(v);
  if(!s.records.every((v,k)=>v?.i===s.order[k]&&(v.miss===undefined||validPick(v.miss,tasks[v.i]))))return false;
  const c=s.current,p=tasks[s.order[s.index]];
  if(c===null)return true;
  return !!(c&&p&&Array.isArray(c.choices)&&c.choices.length===4&&p.choices.every(n=>c.choices.includes(n))&&
      Array.isArray(c.chosen)&&validPick(c.chosen,p)&&Array.isArray(c.errors)&&c.errors.every(v=>validPick(v,p))&&
      ['','yes','no'].includes(c.outcome));
}
function readSlot(id,n=-1){
  const s=get(slot(id,n));
  if(s?.setId!==id || scope(s)!==n || !validSession(s))return null;
  // Upgrade an untouched planet, but never move a question under an existing attempt.
  if(s.mode==='main' && (s.index<divisionStart || (s.index===divisionStart && s.rest)))s.order=playOrder(-1);
  return s;
}
function migrate(){
  if(validId(get(key+'.selected')))return;
  const old=get(previousKey);
  let id=1;
  if(validId(old?.setId)){
    for(const s of [old,old.main]){
      if(!s||!Array.isArray(s.order))continue;
      s.legacy=s.order.slice(0,s.index+(s.current?.outcome?1:0));
      // The next unanswered multiplication now has easier choices.
      if(s.current&&!s.current.outcome&&makeSet(old.setId)[s.order[s.index]]?.op==='×')s.current=null;
    }
    if(validSession(old)){
      put(slot(old.setId,-1),old);
      id=complete(old)?old.setId%SETS+1:old.setId;
      if(complete(old))put(key+'.last',old.setId);
      put(key+'.recent',[old.setId]);
    }
  }
  put(key+'.selected',id);
}
migrate();
const selectedSet=()=>{const id=get(key+'.selected');return validId(id)?id:1};
let selectedId=selectedSet();
let pool=makeSet(selectedId);
const saved=()=>{
 if(!put(slot(S.setId,scope(S)),S)&&!warned){warned=true;toast('Po zamknięciu gry wynik może zniknąć. Brakuje miejsca na zapis.')}
};
const finished=()=>complete(S);
const index=()=>S.order[S.index];
const problem=()=>pool[index()];
const level=i=>pool[i].round;
const score=()=>S.records.filter(r=>r.first).length;
const marked=r=>!r.first||r.hint;
const review=()=>S.records.filter(marked).map(r=>r.i);
const nextSet=()=>S?S.setId%SETS+1:1;
function pastTests(){
 const a=get(key+'.history')??get(previousKey+'.history');
 return Array.isArray(a)?a.filter(t=>validId(t?.id)&&Number.isFinite(t.date)&&
     Array.isArray(t.results)&&t.results.length===5&&t.results.every(n=>Number.isInteger(n)&&n>=0&&n<=SIZE)
     &&Number.isInteger(t.solo)&&t.solo>=0&&t.solo<=MAIN).slice(0,20):[];
}
function rememberScore(){
 const record={id:S.setId,date:Date.now(),solo:S.records.filter(r=>r.first&&!r.hint).length,
   results:levels.slice(0,5).map((_,i)=>S.records.filter(r=>r.first&&level(r.i)===i).length)};
 put(key+'.history',[record,...pastTests()].slice(0,20));
}

function toast(t){clearTimeout(toastTimer);$('toast').hidden=false;$('toast').textContent=t;toastTimer=setTimeout(()=>$('toast').hidden=true,3600)}
function hush(){activeVoice=null;try{speechSynthesis.cancel()}catch{}}
function speak(txt,manual=false){
 hush();
 if(!txt||(!manual&&!audioOn))return;
 const issue=()=>{if(!voiceIssue||manual)toast('Lektor niedostępny. Sprawdź polski głos w ustawieniach urządzenia.');voiceIssue=true};
 try{
  const offline=location.protocol==='file:';
  const voices=speechSynthesis.getVoices(),pl=voices.filter(v=>/^pl([-_]|$)/i.test(v.lang)&&(!offline||v.localService));
  if((offline||voices.length)&&!pl.length){issue();return}
  let u=new SpeechSynthesisUtterance(txt);u.lang='pl-PL';u.rate=.91;u.pitch=1.04;
  if(pl.length)u.voice=pl.find(v=>v.localService)||pl[0];
  u.onerror=e=>{if(activeVoice===u&&!['interrupted','canceled'].includes(e.error))issue()};
  activeVoice=u;speechSynthesis.speak(u)
 }catch{issue()}
}
function music(notes){
 if(!audioOn)return;
 try{
  soundCtx??=new (window.AudioContext||window.webkitAudioContext)();
  const ac=soundCtx;if(ac.state==='suspended')ac.resume();
  notes.forEach((f,i)=>{
   let a=ac.createOscillator(),v=ac.createGain(),t=ac.currentTime+.092*i;
   a.type='sine';a.frequency.value=f;v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(.077,t+.015);v.gain.exponentialRampToValueAtTime(.0001,t+.3);a.connect(v);v.connect(ac.destination);a.start(t);a.stop(t+.32)
  })
 }catch{}
}
function celebrate(big=false){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const box=$('confetti');box.innerHTML='';
 for(let i=0;i<(big?62:20);i++){let el=document.createElement('i'),a=i*2.39,r=(.5+Math.random()*.55)*(big?70:36);el.style.cssText='--x:'+Math.cos(a)*r+'vmin;--y:'+Math.sin(a)*r+'vmin;background:'+['#fbea74','#ff97a8','#80ffe3','#c1a8ff'][i%4]+';border-radius:'+(i%2?'50%':'3px');box.append(el);el.onanimationend=()=>el.remove()}
}
function toolbar(){
 let home=screen==='home';
 head.innerHTML=(screen==='cafe'||screen==='cup'?btn('home',icon('home')+'Menu','round'):home?'<div class="tools">'+hubLink+btn('info',icon('users')+'Dla rodzica','round')+'</div>':('<div class="tools">'+circle('pause','pause','Pauza')+'<div class="points" aria-label="Poprawne za pierwszym razem">'+star+(score()+(screen==='game'&&S.current?.outcome==='yes'&&!S.current.errors.length?1:0))+'</div></div>'))+
 '<div class="tools">'+circle('sound',audioOn?'sound':'mute',audioOn?'Wyłącz dźwięk':'Włącz dźwięk')+(document.fullscreenEnabled?circle('full',document.fullscreenElement?'mini':'full',document.fullscreenElement?'Zamknij pełny ekran':'Pełny ekran'):'')+'</div>'
}
function mount(next,html,read='',say=true){
 clearTimeout(handle);hush();screen=next;narration=read;toolbar();document.body.classList.toggle('playing',next!=='home');app.innerHTML=html;
 window.scrollTo(0,0);if(say)speak(read);
 requestAnimationFrame(resize)
}
function recentSets(){
 const a=get(key+'.recent');
 return Array.isArray(a)?a.filter(validId).slice(0,6):[];
}
function rememberSet(id){
 selectedId=id;
 put(key+'.selected',id);
 put(key+'.recent',[id,...recentSets().filter(n=>n!==id)].slice(0,6));
}
function pickSet(id){
 if(!validId(id))return;
 const prev=screen==='home'&&dialog.hidden?document.activeElement?.dataset?.a:'sets';
 if(!dialog.hidden)closeModal(false);
 rememberSet(id);
 home();
 app.querySelector(prev==='random'?'[data-a="random"]':'[data-a="sets"]')?.focus({preventScroll:true});
 speak('Zestaw '+num(id)+'. Wybierz planetę albo naciśnij '+(S&&!finished()?'gram dalej.':'start.'));
}
function drawSet(){
 const n=1+Math.floor(Math.random()*(SETS-1));
 pickSet(n>=selectedId?n+1:n);
}
function home(){
 if(screen==='cafe'||screen==='cup')$('toast').hidden=true;
 if(screen==='cup')$('confetti').innerHTML='';
 selectedId=selectedSet();
 S=readSlot(selectedId);
 pool=S?restoreTasks(S):makeSet(selectedId);
 const ongoing=S&&!finished();
 const last=get(key+'.last');
 const alt=validId(last)&&complete(readSlot(last))?btn('last','Ostatni wynik','smallLink'):'';
 const picker='<div class="picker">'+
   btn('sets','<span aria-live="polite">Zestaw '+selectedId+'</span>'+icon('chevron'),'round numberPick','aria-haspopup="dialog" title="Wybierz zestaw"')+
   btn('random',icon('dice')+'Losuj','round draw','aria-label="Losuj zestaw"')+'</div>';
 const summary=ongoing?(S.mode==='extra'?'Dogrywka':S.mode==='review'?'Powtórka':'Cały test')+'<em></em>Zadanie '+(S.index+1)+' z '+S.order.length:
   'Cały test<em></em>'+MAIN+' zadań<em></em>'+icon('time')+'20–25 min';
 const launch=btn(ongoing?'go':'start',icon('play')+(ongoing?'GRAM DALEJ':'START'),'btn start');
 const planets='<div class="routes"><h2>Wybierz planetę <span>· 8 zadań</span></h2>'+course(-1,true)+'</div>';
 mount('home','<section class="lobby"><div class="cover"><div class="title"><h1>Kosmiczne<span>liczby</span></h1>'+picker+
   '<div class="launch">'+launch+'<p class="fun">'+summary+'</p>'+alt+'</div></div>'+cat+'</div>'+planets+
   '<div class="side-games">'+btn('cup',trophy+'Puchar Galaktyki'+icon('play'),'bonus-game cup-entry')+
   btn('pancakes',breakfast+'<span>Naleśniki</span>','bonus-game cafe-entry','aria-label="Kosmiczne naleśniki"')+'</div></section>');
}

const cupKey='kosmiczne.puchar-v1';
const moveSounds={goal:[494,659],bridge:[330,392],orbit:[392,523,784],robot:[880,660],shield:[523,262,131]};
let tournament,showCupHelp=false;
function openCup(){
 const previous=get(cupKey);
 tournament=validCup(previous)?previous:newCup();
 showCupHelp=false;
 drawCup();
}
function drawCup(action='',id,error){
 const moved=action==='move';
 $('confetti').innerHTML='';
 const origin=moved && app.querySelector('.match-ball,.walker,.ship')?.getBoundingClientRect?.();
 const {html,read,done,focus}=cupScreen(tournament,error,showCupHelp,{btn,circle,icon});
 mount('cup',html,read);
 if(moved){
   animateCup(app,tournament,origin,id,error,done);
   if(!error)music(done?[523,659,784,1047]:moveSounds[arenas[tournament.at]]);
 }
 if(action==='advance'&&tournament.at===arenas.length)music([523,659,784,1047,784,1047]);
 if((moved&&done)||(action==='advance'&&tournament.at===arenas.length))celebrate(true);
 app.querySelector(focus)?.focus({preventScroll:true});
}
function playCup(action,id){
 if(screen!=='cup')return;
 if(action==='cupHelp'){
   showCupHelp=!showCupHelp;
   drawCup();return;
 }
 const result=cupAction(tournament,action,id);
 if(result.cup===tournament&&!result.error)return;
 showCupHelp=false;
 tournament=result.cup;
 if(!result.error&&!put(cupKey,tournament)&&!warned){warned=true;toast('Po zamknięciu gry postęp może zniknąć.')}
 drawCup(action,id,result.error);
}

// A former flight route cannot be interpreted as a plate. Leave the v1 save untouched.
const cafeKey='kosmiczne.nalesniki-v2';
let serving;
function openCafe(){
 const previous=get(cafeKey);
 serving=validServing(previous)?previous:newServing();
 drawCafe();
}
function drawCafe(action='',id){
 const {plate,served,guest}=serving;
 const checked=action==='serve';
 const {html,read,cue}=cafeScreen(serving,checked,{btn,circle,num});
 const moved=action==='cake'?'[data-a="cake"][data-k="'+id+'"]':null;
 const before=moved && app.querySelector(moved)?.getBoundingClientRect?.();
 mount('cafe',html,read,!moved);
 if(moved){
   const cake=app.querySelector(moved);
   if(before && cake && !matchMedia('(prefers-reduced-motion: reduce)').matches){
     const after=cake.getBoundingClientRect();
     cake.querySelector('svg').animate([{translate:(before.left-after.left)+'px '+(before.top-after.top)+'px'},{translate:'0 0'}],
       {duration:230,easing:'ease-out'});
   }
   speak(num(plate.length)+'.'+(plate.length>=orders[guest]?' '+cue:''));
 }else if(checked && served){
   celebrate(guest===orders.length-1);music([523,659,784,1047]);
 }
 const target=served?'[data-a="another"]':plate.length===orders[guest]?'[data-a="serve"]':
   plate.length>orders[guest]?'.dish button':'.tray button';
 app.querySelector(target)?.focus({preventScroll:true});
}
function playCafe(action,id){
 if(screen!=='cafe')return;
 const next=cafeMove(serving,action,id);
 if(next===serving && action!=='serve')return;
 serving=next;
 if(!put(cafeKey,serving)&&!warned){warned=true;toast('Po zamknięciu gry postęp może zniknąć.')}
 drawCafe(action,id);
}
function playPlanet(n){
 if(!Number.isInteger(n)||n<0||n>=5)return;
 const existing=readSlot(selectedId,n);
 if(existing&&!complete(existing)){
   S=existing;pool=restoreTasks(S);go();
 }else start('planet',selectedId,n);
}

function shuffled(a){
 let b=a.slice();for(let i=b.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b
}
function start(mode='main',setId=selectedId,planet=-1){
 const fresh=mode==='main'||mode==='planet';
 if(!fresh)setId=S.setId;
 const order=fresh?playOrder(planet):mode==='extra'?Array.from({length:BONUS},(_,i)=>MAIN+i):review();
 const main=fresh?null:S.main||S;
 S={setId,mode,planet,order,main,index:0,records:[],current:null,rest:false,lessons:fresh?[]:[10,5,2],part:0};
 pool=makeSet(setId);
 rememberSet(setId);
 music([523,659,784]);saved();go()
}
function go(say=true){
 if(finished()){end(say);return}
 if(S.rest){rest(say);return}
 const p=problem();
 if(p.d&&!S.lessons.includes(p.d)){lesson(say);return}
 if(!S.current){S.current={choices:shuffled(p.choices),chosen:[],errors:[],hint:false,outcome:''};saved()}
 question(say)
}


const packBase={10:20,5:15,2:8};
const packSize=d=>d===2?'dwie gwiazdki':num(d)+' gwiazdek';
function starPacks(n,d){
 const pack=(count,slots,type)=>'<div class="pod '+type+'" style="--cols:'+Math.min(5,slots)+'">'+
   star.repeat(count)+'<span class="empty"></span>'.repeat(slots-count)+'</div>';
 if(!d)return pack(n,n,'loose');
 return pack(d,d,'full').repeat(Math.floor(n/d))+(n%d?pack(n%d,d,'single'):'');
}
function lessonScreen(d,body,action,read,say){
 const intro='<div class="intro">'+planet(3)+'Podzielność przez '+d+'</div>';
 const controls='<div class="row">'+circle('listen','sound','Posłuchaj jeszcze raz')+
   btn('teach',action)+'</div>'+(S.part?btn('back','Wstecz','smallLink'):'');
 mount('lesson','<section class="lesson '+['packing','packed','packed','trick'][S.part]+'">'+intro+body+controls+'</section>',read,say);
}
function trick(d,say){
 const groups={10:'1 paczka po 10',5:'2 paczki po 5',2:'5 par'}[d];
 const tens={10:'jedna pełna paczka',5:'dwie pełne paczki po pięć',2:'pięć par'}[d];
 const base=d===2?18:packBase[d];
 const visual=[base,base+1].map((n,i)=>'<div class="example '+(i?'bad':'')+'">'+icon(i?'close':'tick')+
   '<span aria-label="'+n+(i?' nie dzieli się':' dzieli się')+' przez '+d+' bez reszty">'+
   Math.floor(n/10)+'<strong>'+n%10+'</strong></span></div>').join('');
 const example={
   10:'Dwadzieścia to dwie pełne paczki. Przy dwudziestu jeden jedna gwiazdka zostaje.',
   5:'W piętnastu jest dziesięć i jeszcze pięć. To jeszcze jedna pełna paczka! Przy szesnastu jedna gwiazdka zostaje.',
   2:'Osiemnaście to dziesięć i jeszcze osiem. Z ośmiu zrobisz cztery pary. Przy dziewiętnastu jedna gwiazdka zostaje.'
 };
 const read='Dziesięć gwiazdek to '+tens+'. Z pełnych dziesiątek nic nie zostaje. '+
   'Wystarczy sprawdzić ostatnią cyfrę. '+endingRule[d]+' '+example[d];
 lessonScreen(d,'<h2>Sprawdź ostatnią cyfrę</h2><p>10 gwiazdek to '+groups+'.</p>'+
   '<div class="pods ten" aria-hidden="true">'+starPacks(10,d)+'</div><p>Z pełnych dziesiątek nic nie zostaje.</p>'+
   '<div class="rule">Szukaj na końcu<br><span class="ending">'+rules[d]+'</span></div>'+
   '<div class="examples">'+visual+'</div>','Gram!',read,say);
}
function lesson(say){
 const d=problem().d,base=packBase[d];
 if(S.part===3){trick(d,say);return}
 if(S.part===0){
   const read='Milo ma '+num(base)+' gwiazdek. Do każdej paczki wkłada dokładnie '+packSize(d)+
     '. Czy uda się spakować wszystkie gwiazdki tak, żeby żadna nie została? Spróbuj!';
   lessonScreen(d,'<h2>Milo ma '+base+' gwiazdek.</h2><div class="pods" aria-hidden="true">'+starPacks(base)+
     '</div><p>Do każdej paczki włóż '+d+(d===2?' gwiazdki.':' gwiazdek.')+'<br>Czy coś zostanie?</p>','Pakuj po '+d,read,say);
   return;
 }
 const explore=S.part===2;
 const extra=explore&&Number.isInteger(S.extraStars)&&S.extraStars>=0&&S.extraStars<=d?S.extraStars:explore?1:0;
 const n=base+extra,left=n%d,full=Math.floor(n/d);
 const count=full+(full===5?' pełnych paczek':' pełne paczki')+' po '+d+'.';
 const result='Liczba '+n+(left?' nie jest':' jest')+' podzielna przez '+d+'.';
 const remaining=left===0?'Nic nie zostało!':left===1?'Została 1 gwiazdka.':
   left<=4?'Zostały '+left+' gwiazdki.':'Zostało '+left+' gwiazdek.';
 const adjust=(change,label,disabled)=>btn('adjust',change<0?'−':'+','round circle',
   'data-k="'+change+'" aria-label="'+label+'"'+(disabled?' disabled':''));
 const counter='<span class="count">'+n+star+'</span>';
 const controls=explore?adjust(-1,'Zabierz gwiazdkę',extra===0)+counter+adjust(1,'Dodaj gwiazdkę',extra===d):counter;
 const read=explore?remaining+' '+result+(say?' Możesz dodawać i zabierać gwiazdki.':''):
   'Zobacz! '+count+' Nic nie zostało. Mówimy, że liczba '+num(n)+' jest podzielna przez '+num(d)+
   '. To znaczy, że da się ułożyć wszystkie gwiazdki w pełne paczki po '+num(d)+', bez reszty. A jeśli dodasz jedną gwiazdkę?';
 lessonScreen(d,'<h2>'+remaining+'</h2><div class="row counter">'+controls+'</div>'+
   '<div class="pods packs" aria-hidden="true">'+starPacks(n,d)+'</div><p>'+count+(left?' Reszta to '+left+'.':' Bez reszty.')+'</p>'+
   '<div class="rule verdict '+(left?'incomplete':'')+'" role="status">'+icon(left?'close':'tick')+result+'</div>'+
   (explore?'<p class="try">Dodaj lub zabierz gwiazdkę.</p>':''),explore?'Jak to poznać?':'Dodaj 1 '+star,read,say);
}
function adjustStars(change){
 if(screen!=='lesson'||S.part!==2||![-1,1].includes(change))return;
 const d=problem().d;
 const value=(S.extraStars??1)+change;
 if(!Number.isInteger(value)||value<0||value>d)return;
 S.extraStars=value;saved();lesson(false);
 const direction=value===0?1:value===d?-1:change;
 app.querySelector('[data-a="adjust"][data-k="'+direction+'"]')?.focus({preventScroll:true});
 speak(narration);
}
const helpText=(p,reveal=false)=>{
 if(p.d)return reveal?(p.correct.length===1?'Poprawna liczba to ':'Pasują liczby ')+p.correct.map(num).join(' oraz ')+'.':(p.correct.length===1?'Wskaż liczbę, która dzieli się przez ':'Zaznacz obie liczby, które dzielą się przez ')+num(p.d)+' bez reszty.'+(p.correct.length>1?' Potem kliknij sprawdź.':'');
 let a=p.abc.map(num);
 if(!reveal)a[p.blank]=p.blank===2?'ile':'jaka liczba';
 return ((!reveal&&p.blank!==2)?'Jakiej liczby brakuje? ':'')+a[0]+' '+wordOp[p.op]+' '+a[1]+' to '+a[2]+(reveal?'.':'?')
};
function equation(p,reveal=false){
 if(p.d)return '<span class="op">÷</span><span>'+p.d+'</span><span>=</span><span class="'+(reveal?'solved':'unknown')+'">'+(reveal?'✓':'?')+'</span>';
 let part=i=>'<span class="'+(i===p.blank?(reveal?'solved':'unknown'):'')+'">'+(i===p.blank&&!reveal?'?':fmt(p.abc[i]))+'</span>';
 return part(0)+'<span class="op">'+p.op+'</span>'+part(1)+'<span>=</span>'+part(2)
}
function resize(){
 let eq=app.querySelector('.eq');
 if(eq){
  let holder=eq.parentElement;
  eq.style.fontSize='';eq.style.width='max-content';eq.style.maxWidth='none';
  let ratio=(holder.clientWidth-4)/eq.getBoundingClientRect().width;
  if(ratio<1)eq.style.fontSize=(parseFloat(getComputedStyle(eq).fontSize)*ratio)+'px';
  eq.style.maxWidth='100%'
 }
 const cells=[...app.querySelectorAll('.answer')];if(!cells.length)return;
 for(let a of cells)a.style.fontSize='';
 let ratio=Math.min(...cells.map(a=>(a.getBoundingClientRect().width-20)/a.querySelector('.number').getBoundingClientRect().width));
 if(ratio<1){const sz=ratio*parseFloat(getComputedStyle(cells[0]).fontSize);cells.forEach(a=>a.style.fontSize=sz+'px')}
}
function question(say){
 const p=problem(),c=S.current,l=level(index()),multi=p.correct.length>1,solved=!!c.outcome,good=c.outcome==='yes',hasMissed=c.errors.length>0;
 const chapter=S.mode==='main'||S.mode==='planet'?levels[l]:S.mode==='extra'?'Dogrywka':'Powtórka';
 const jj=S.mode==='main'?S.index%SIZE:S.index,amount=S.mode==='main'?SIZE:S.order.length;
 const step='<div class="stage">'+planet(l)+'<div><p>'+(S.mode==='main'?'Planeta '+(l+1)+' z 5 · ':'Zestaw '+S.setId+' · ')+'Zadanie '+(jj+1)+' z '+amount+'</p><h2>'+chapter+'</h2></div></div>';
 const progress='<div class="progress" aria-hidden="true">'+Array.from({length:amount},(_,i)=>'<span class="'+(i<jj||i===jj&&solved?'done':i===jj?'now':'')+'"></span>').join('')+'</div>';
 const prompt=p.d?(multi?'Wybierz <strong>2 liczby</strong>':'Wybierz <strong>1 liczbę</strong>')+'<br>podzieln'+(multi?'e':'ą')+' przez '+p.d:p.blank!==2?'Jakiej liczby brakuje?':'Ile to jest?';
 const choices=c.choices.map((n,k)=>{
  let state=solved?(p.correct.includes(n)?'yes':c.chosen.includes(n)?'no':''):c.chosen.includes(n)?'selected':!multi&&c.errors.includes(n)?'no':'';
  const digits=fmt(n);
  const number=p.d&&(c.tip||solved&&!good)?digits.slice(0,-1)+'<u>'+digits.slice(-1)+'</u>':digits;
  return btn('pick','<span class="number">'+number+'</span>'+(state?'<span class="tag">'+icon(state==='no'?'close':'tick')+'</span>':''),'answer '+state,'data-k="'+k+'" '+(solved||state==='no'?'disabled ':'')+(multi?'aria-pressed="'+c.chosen.includes(n)+'" ':'')+'aria-label="'+num(n)+(state==='yes'?', poprawna':state==='no'?', spróbuj innej':'')+'"')
 }).join('');
 const hintButton=btn('hint',icon('bulb')+(c.tip?'Ukryj':'Podpowiedź'),'soft');
 let controls='',tip='',msg='';
 if(solved){
  msg=good?(hasMissed?'Teraz dobrze!':c.hint?'Brawo!':'Brawo! +1 '+star.replace('<svg','<svg style="display:inline-block;width:1em;vertical-align:-.13em"')):'Spójrz na zieloną odpowiedź.';
  if(!good&&multi)msg='Spójrz na obie zielone liczby.';
  controls='<span role="status" class="flash '+(good?'good':'')+'">'+msg+'</span>';
  if(!good||hasMissed||c.hint)controls+=btn('next','Dalej');
  if(!good)tip=p.d?p.hint:'';
 }else{
  if(hasMissed)controls+='<span class="flash" role="status">Spróbuj jeszcze raz</span>';
  controls+=hintButton;
  if(multi)controls+=btn('check','Sprawdź'+(c.chosen.length<2?' ('+c.chosen.length+'/2)':''),'btn',c.chosen.length===2?'':'disabled');
  if(c.tip)tip=p.hint
 }
 let task=p.d?'<div style="height:clamp(20px,4svh,48px)"></div>':'<div class="eq">'+equation(p,solved)+'</div>';
 let read=helpText(p,solved)+(c.tip&&!solved?' '+p.spoken:'');
 mount('game','<section class="game">'+step+progress+'<div class="problem"><div class="prompt"><span>'+prompt+'</span>'+circle('listen','sound','Przeczytaj zadanie')+'</div>'+task+'</div><div class="grid">'+choices+'</div><div class="row act">'+controls+'</div>'+(tip?'<div class="tip">'+tip+'</div>':'')+'</section>',read,say);
 if(solved&&good&&!hasMissed&&!c.hint)handle=setTimeout(next,1360)
}
function choose(k){
 let p=problem(),c=S.current;
 if(c.outcome)return;
 const n=c.choices[k];
 if(p.correct.length===1){if(c.errors.includes(n))return;c.chosen=[n];check();return}
 if(c.chosen.includes(n))c.chosen=c.chosen.filter(x=>x!==n);
 else if(c.chosen.length<2)c.chosen.push(n);
 else{toast('Dotknij wybranej liczby, żeby ją zmienić.');speak('Dotknij wybranej liczby, żeby ją zmienić.');return}
 saved();question(false);if(c.chosen.length===2)speak('Teraz naciśnij sprawdź.')
}
function check(){
 let p=problem(),c=S.current;if(c.outcome||c.chosen.length!==p.correct.length)return;
 let correct=c.chosen.every(n=>p.correct.includes(n));
 if(!correct){
  c.errors.push(p.d&&p.correct.length>1?c.chosen.slice():c.chosen[0]);
  if(c.errors.length===1){c.chosen=[];c.tip=true;saved();question(false);speak('Spróbuj jeszcze raz. '+p.spoken);return}
 }
 c.outcome=correct?'yes':'no';saved();question(false);
 if(correct){music([587,784,988]);celebrate();if(c.errors.length||c.hint)speak('Brawo! '+helpText(p,true))}
 else speak('Zobacz. '+helpText(p,true)+(p.d?' '+p.spoken:''))
}
function next(){
 if(screen!=='game'||!S.current?.outcome)return;
 let c=S.current;
 S.records.push({i:index(),first:!c.errors.length,hint:c.hint,correct:c.outcome==='yes',miss:c.errors[0]});
 S.index++;S.current=null;
 if(finished()&&scope(S)===-1){
   if(S.mode==='main')rememberScore();
   put(key+'.last',S.setId);
   put(key+'.selected',nextSet());
 }
 S.rest=S.mode==='main'&&S.index%SIZE===0&&!finished();saved();go()
}
function rest(say){
 let n=S.index/SIZE;
 mount('rest','<section class="pause">'+cat+'<h2>Planeta zdobyta!</h2><p>'+n+' z 5 &nbsp; · &nbsp; Teraz '+levels[n].toLowerCase()+'</p>'+course(n)+btn('fly',icon('play')+'Lecimy!')+'</section>','Brawo! Kolejna planeta to '+levels[n].toLowerCase()+'. Kiedy będziesz gotowy, naciśnij, lecimy!',say);
 celebrate(true);music([523,659,784,1047])
}
function end(say=true){
 const main=S.mode==='main',single=S.mode==='planet',count=score(),m=review().length;
 const headline=single?'Planeta zdobyta!':S.mode==='extra'?'Brawo, mistrzu!':main?'Misja zakończona!':'Powtórka gotowa!';
 const caption='Zestaw '+S.setId+(scope(S)>=0?' · '+levels[scope(S)]:'')+' · Za pierwszym razem';
 let actions=m?btn('review',icon('retry')+'Powtórz ('+m+')'):'';
 if(main)actions+=btn('extra','Dogrywka +6',m?'btn gold':'btn');
 else if(single)actions+=btn('home',icon('home')+'Wybierz planetę',m?'btn gold':'btn');
 else actions+=btn('summary',scope(S)>=0?'Wynik planety':'Wynik misji');
 const links=btn('report',icon('users')+'Wyniki','soft')+
   (single?btn('replay',icon('retry')+'Jeszcze raz','soft'):btn('home',icon('home')+'Menu','soft'));
 mount('end','<section class="pause">'+cat+'<h2>'+headline+'</h2><div class="score">'+star+count+' / '+S.order.length+
   '</div><p>'+caption+'</p><div class="row">'+actions+'</div><div class="row">'+links+hubLink+'</div></section>',
   headline+' '+(main?'Wszystkie pięć planet zdobyte! ':'')+'Twój wynik to '+num(count)+'. '+
   (m?'Możesz jeszcze raz poćwiczyć trudniejsze zadania. ':'')+(main?'Chcesz więcej? Wybierz dogrywkę!':''),say);
 if(say){celebrate(true);music([523,659,784,1047,1319])}
}
function lastResult(){
 const previous=readSlot(get(key+'.last'));
 if(!complete(previous))return historyPanel();
 S=previous.main||previous;pool=restoreTasks(S);end(false);
}

function report(){
 const rec=S.records,hints=rec.filter(r=>r.hint).length,independent=rec.filter(r=>r.first&&!r.hint).length;
 let rows=levels.map((name,i)=>{
  const items=rec.filter(r=>level(r.i)===i);
  if(!items.length)return '';
  return '<div class="stat">'+planet(i)+'<span>'+name+'</span><b>'+items.filter(r=>r.first).length+' / '+items.length+'</b></div>'
 }).join('');
 const notes=rec.filter(marked).map(r=>{
  let p=pool[r.i];
  let task=p.d?'Podzielne przez '+p.d+' spośród '+p.choices.map(fmt).join(', '):p.abc.map((n,i)=>i===p.blank?'?':fmt(n)).map((n,i)=>i===0?n:i===1?' '+p.op+' '+n:' = '+n).join('');
  return '<div class="detail">'+task+'<br>'+(r.miss!==undefined?'Pierwszy wybór '+[].concat(r.miss).map(fmt).join(', ')+(r.correct?' (potem poprawiony)':''):'Z podpowiedzią')+'<br><b>Poprawnie '+p.correct.map(fmt).join(', ')+'</b></div>'
 }).join('');
 return '<p>Za pierwszym razem <b>'+score()+' z '+rec.length+'</b>, w tym bez podpowiedzi <b>'+independent+'</b>.</p>'+rows+'<p>Udane poprawki <b>'+rec.filter(r=>r.correct&&!r.first).length+'</b><br>Zadania z wybraną podpowiedzią <b>'+hints+' z '+rec.length+'</b></p>'+(notes?'<h3>Do powtórki</h3>'+notes:'')
}
const parentInfo='<p>Pięć planet po 8 zadań. Wszystkie liczby mieszczą się w zakresie do 1000. Cała misja zajmie około 20–25 minut. Nie ma odliczania. Dla chętnych jest jeszcze 6 dodatkowych zagadek.</p><h3>Jak grać?</h3><p>Na ekranie startowym dotknij numeru zestawu lub wylosuj inny. START uruchamia cały test. Każda planeta otwiera 8 zadań z tego samego zestawu i ma osobny zapis. Dotknij jej ponownie, żeby dokończyć trening.</p><p>Dotknij odpowiedzi. Jeśli Milo prosi o dwie liczby, zaznacz obie i wybierz „Sprawdź”. Ponowne dotknięcie cofa wybór.</p><p>Głośnik u góry włącza lub wyłącza automatyczne czytanie i dźwięki. Głośnik przy zadaniu powtarza polecenie. Do czytania potrzebny jest polski głos w przeglądarce. W pliku offline używamy wyłącznie głosu z urządzenia.</p><h3>Gry pod planetami</h3><p>W Pucharze Galaktyki można zmieniać gry, dotykając obrazków u góry. Gwiazdka oznacza ukończenie gry, także z pomocą. Pięć gwiazdek daje puchar. Turniej i naleśniki mają osobne zapisy i nie wpływają na wynik testu.</p><h3>Wynik testu</h3><p>Gwiazdka oznacza poprawną pierwszą odpowiedź, także po podpowiedzi. W wynikach osobno widać trafienia bez pomocy. Po pomyłce Milo daje wskazówkę i drugą szansę, a potem pokazuje wynik.</p><p>Postęp i 20 ostatnich ukończonych testów zapisuje ta przeglądarka, jeśli dostępna jest pamięć lokalna. Wyniki nie przechodzą na inne urządzenia. Pojedyncze planety, powtórki i dogrywki nie zmieniają wyniku pełnego testu.</p>';
function parentPanel(){
 const ongoing=S&&!finished(),isPractice=scope(S)>=0;
 const buttons=btn('sets','Wybierz zestaw','btn')+btn('history','Historia wyników','soft')+
    (S?.records.length?btn('report','Bieżący wynik','soft'):'');
 const text=ongoing?'Zestaw '+S.setId+' · '+(isPractice?levels[scope(S)]:'Test')+' · Zadanie '+(S.index+1)+' z '+S.order.length+'.':
    'Wybrany zestaw '+selectedId+'.';
 popup('Dla rodzica','<p>'+text+'</p><p>Każdy z 1000 zestawów ma stałe zadania. Kliknij START, żeby przejść cały test. Wybierz planetę, żeby poćwiczyć 8 zadań osobno.</p>'+
    '<div class="actions parent-actions">'+buttons+'</div><details><summary>Jak działa test?</summary>'+parentInfo+'</details>'+
    '<details><summary>Puchar Galaktyki</summary><p>Pięć krótkich gier. U góry można wybrać dowolną z nich. Za ukończenie każdej Milo dostaje gwiazdkę. Pięć gwiazdek daje puchar. Strzałka w kółko pozwala zagrać ponownie z innymi liczbami. Postęp jest zapisywany osobno i nie wpływa na wyniki testu.</p></details>'+
    '<details><summary>Kosmiczne naleśniki</summary><p>Ufoludek prosi o naleśniki. Dotknij naleśnika na tacy, żeby przenieść go na talerz. Dotknij go ponownie, żeby go zdjąć. Gdy porcja jest gotowa, wybierz „Podaj!”. Gra jest bez punktów i zapamiętuje talerz w tej przeglądarce.</p></details>',
    (location.protocol==='file:'?'':btn('download',icon('down')+'Zapisz grę offline','soft'))+btn('close','Wróć','soft'))
}
function setPanel(){
 const controls='<div class="stepper">'+btn('decrease','−','round circle','aria-label="Poprzedni numer"')+
   '<input id="setNumber" type="number" inputmode="numeric" min="1" max="'+SETS+'" value="'+selectedId+'" aria-label="Numer zestawu">'+
   btn('increase','+','round circle','aria-label="Następny numer"')+'</div>';
 const ids=recentSets().filter(n=>n!==selectedId).slice(0,4);
 const recent=ids.length?'<h3>Ostatnie zestawy</h3><div class="recent">'+ids.map(n=>
   btn('recent',n,'round','data-k="'+n+'" aria-label="Wybierz zestaw '+n+'"')).join('')+'</div>':'';
 popup('Wybierz zestaw','<p>Wybierz numer od 1 do 1000. Potem dotknij planety lub zagraj w cały test.</p>'+controls+
   '<p id="setError" role="alert"></p>'+recent,
   btn('selectedSet',icon('tick')+'Wybierz')+btn('random',icon('dice')+'Losuj zestaw','soft draw'))
}
function selectTest(){
 const n=Number($('setNumber').value);
 if(!validId(n)){$('setError').textContent='Wpisz liczbę całkowitą od 1 do 1000.';return}
 pickSet(n);
}
function historyPanel(){
 const records=pastTests();
 const items=records.map(t=>{
   const date=new Date(t.date).toLocaleDateString('pl-PL',{day:'2-digit',month:'2-digit',year:'numeric'});
   const total=t.results.reduce((sum,n)=>sum+n,0);
   return '<details><summary><span>Zestaw '+t.id+' · '+date+'</span><b>'+total+' / '+MAIN+'</b></summary>'+
    '<p>Bez podpowiedzi za pierwszym razem <b>'+t.solo+' / '+MAIN+'</b></p>'+
    t.results.map((n,i)=>'<div class="stat">'+planet(i)+'<span>'+levels[i]+'</span><b>'+n+' / '+SIZE+'</b></div>').join('')+'</details>'
 }).join('');
 popup('Historia wyników',records.length?'<p>Poprawne odpowiedzi za pierwszym razem. Dotknij wyniku, aby zobaczyć każdą planetę.</p>'+items:
   '<p>Tutaj zobaczysz wyniki po ukończeniu wszystkich pięciu planet. Zapisujemy do 20 testów w tej przeglądarce.</p>',btn('info','Wróć','soft'))
}
function popup(title,body,actions){
 hush();clearTimeout(handle);
 if(dialog.hidden)returnFocus=document.activeElement;
 head.inert=app.inert=true;dialog.hidden=false;
 pane.innerHTML=btn('close',icon('close'),'round circle close','aria-label="Zamknij"')+'<h2 id="modalName">'+title+'</h2>'+body+'<div class="actions">'+actions+'</div>';
 pane.scrollTop=0;pane.querySelector('button').focus({preventScroll:true})
}
function closeModal(continueGame=true){
 head.inert=app.inert=false;dialog.hidden=true;
 if(returnFocus?.isConnected)returnFocus.focus({preventScroll:true});
 if(continueGame&&screen==='game'&&S.current?.outcome==='yes'&&!S.current.hint&&!S.current.errors.length)handle=setTimeout(next,900);
 if(continueGame&&screen==='lesson')speak(narration)
}
function download(){
 const copy=document.documentElement.cloneNode(true);
 for(let id of ['app','head','pane','toast','stars','confetti'])copy.querySelector('#'+id).innerHTML='';
 for(let id of ['app','head'])copy.querySelector('#'+id).removeAttribute('inert');
 for(let id of ['toast','overlay'])copy.querySelector('#'+id).hidden=true;
 copy.querySelector('body').className='';
 copy.querySelector('#hub-navigation')?.remove();
 copy.querySelector('link[rel="icon"]')?.remove();
 copy.querySelectorAll('script[src]').forEach(x=>x.remove());
 let file=URL.createObjectURL(new Blob(['<!doctype html>\n',copy.outerHTML],{type:'text/html;charset=utf-8'}));
 const a=document.createElement('a');a.href=file;a.download='Kosmiczne_liczby.html';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(file),4000)
}
document.addEventListener('click',event=>{
 let b=event.target.closest('button');
 if(!b||b.disabled)return;
 let a=b.dataset.a;
 switch(a){
  case 'start':closeModal(false);start();break;
  case 'go':go();break;
  case 'last':lastResult();break;
  case 'planet':playPlanet(Number(b.dataset.k));break;
  case 'cup':openCup();break;
  case 'move':case 'board':case 'advance':case 'rematch':case 'newCup':case 'cupHelp':playCup(a,Number(b.dataset.k));break;
  case 'pancakes':openCafe();break;
  case 'cake':case 'serve':case 'another':playCafe(a,Number(b.dataset.k));break;
  case 'replay':start('planet',S.setId,scope(S));break;
  case 'random':drawSet();break;
  case 'recent':pickSet(Number(b.dataset.k));break;
  case 'fly':S.rest=false;saved();go();break;
  case 'home':closeModal(false);home();break;
  case 'adjust':adjustStars(Number(b.dataset.k));break;
  case 'teach':music([784]);if(S.part===3){S.lessons.push(problem().d);S.part=0;delete S.extraStars}else S.part++;saved();go();break;
  case 'back':S.part=Math.max(0,S.part-1);if(S.part<2)delete S.extraStars;saved();go();break;
  case 'hint':{
   let c=S.current;c.hint=true;c.tip=!c.tip;saved();question(false);
   if(c.tip)speak(problem().spoken);break
  }
  case 'pick':choose(Number(b.dataset.k));break;
  case 'check':check();break;
  case 'next':next();break;
  case 'extra':start('extra');break;
  case 'review':start('review');break;
  case 'summary':S=S.main;pool=restoreTasks(S);saved();end(false);break;
  case 'sound':audioOn=!audioOn;put(key+'.sound',audioOn);toolbar();if(audioOn)speak(narration||'Cześć! Tu kot Milo. Lecimy razem?');else hush();break;
  case 'listen':clearTimeout(handle);speak(narration,true);if(screen==='game'&&S.current.outcome==='yes'&&!S.current.hint&&!S.current.errors.length){let action=app.querySelector('.act');if(!action.querySelector('button'))action.insertAdjacentHTML('beforeend',btn('next','Dalej'))}break;
  case 'full':(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>toast('Pełny ekran jest niedostępny.'));break;
  case 'pause':popup('Pauza','<p>Możesz wrócić do tej samej zagadki.</p>',btn('close',icon('play')+'Graj dalej')+btn('home',icon('home')+'Ekran startowy','soft')+btn('info',icon('users')+'Dla rodzica','soft')+hubLink);break;
  case 'info':parentPanel();break;
  case 'report':popup('Zestaw '+S.setId+' · Wyniki',report(),btn('close','Wróć'));break;
  case 'history':historyPanel();break;
  case 'sets':setPanel();break;
  case 'decrease':case 'increase':{
    const input=$('setNumber'),n=Number(input.value);
    input.value=validId(n)?Math.min(SETS,Math.max(1,n+(a==='increase'?1:-1))):selectedId;
    $('setError').textContent='';break
  }
  case 'selectedSet':selectTest();break;
  case 'close':closeModal();break;
  case 'download':download();break
 }
});
dialog.addEventListener('click',e=>{if(e.target===dialog)closeModal()});
document.addEventListener('keydown',e=>{
 if(e.key==='Enter'&&e.target?.id==='setNumber'&&!dialog.hidden){e.preventDefault();selectTest();return}
 if(e.key==='Escape'){if(!dialog.hidden)closeModal();else if(screen==='cafe'||screen==='cup')home();else if(screen!=='home')head.querySelector('[data-a="pause"]').click()}
 if(e.key==='Tab'&&!dialog.hidden){
  let buttons=pane.querySelectorAll('button,input,summary,a[href]'),first=buttons[0],last=buttons[buttons.length-1];
  if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}
  if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}
 }
});
document.addEventListener('visibilitychange',()=>{if(document.hidden)hush()});
document.addEventListener('fullscreenchange',toolbar);
window.addEventListener('resize',resize);
document.fonts.ready.then(resize);
try{speechSynthesis.getVoices()}catch{}
stars();home();
function openShortcut(){
 const shortcut=location.hash.slice(1);
 const planetIndex=hub.dataset.planets.split(',').indexOf(shortcut);
 if(shortcut!=='rodzic'&&shortcut!=='nalesniki'&&shortcut!=='puchar'&&planetIndex<0)return;
 if(!dialog.hidden)closeModal(false);
 if(shortcut==='rodzic')parentPanel();
 else if(shortcut==='nalesniki')openCafe();
 else if(shortcut==='puchar')openCup();
 else playPlanet(planetIndex);
 history.replaceState(null,'',location.pathname);
}
if(hubLink){
 openShortcut();
 window.addEventListener('hashchange',openShortcut);
}
window.addEventListener('pagehide',hush);
