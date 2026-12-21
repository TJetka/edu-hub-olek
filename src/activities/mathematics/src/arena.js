import {arenas, cupPuzzle, cupDone, builtLength} from './cup.js';

const arenaNames=['Gol','Most','Rakieta','Robot','Tarcza'];
const arenaMark=(name,box='0 0 100 100')=>`<svg aria-hidden="true" viewBox="${box}"><use href="#cup-${name}"/></svg>`;
export const trophy=arenaMark('prize','0 0 120 120');
const sceneArt=name=>`<div class="backdrop">${arenaMark(name,'0 0 600 490')}</div>`;
const targetAt=(x,y)=>`left:${x}%;top:${y}%`;
const choice=(id,label,picture,style='',off=false,position='')=>
  `<button type="button" class="cup-choice ${style}" data-a="move" data-k="${id}" aria-label="${label}" style="${position}"${off?' disabled':''}>${picture}</button>`;
const mathWords=s=>s.replaceAll('+',' plus ').replaceAll('−',' minus ').replaceAll('×',' razy ')
  .replaceAll('=',' to ').replaceAll('≠',' to nie ').replace(/ +/g,' ');
const sumText=(a,b,c,op='+')=>`<b>${a}</b> ${op} <b>${b}</b> = <strong>${c}</strong>`;
const displayLine=content=>`<div class="cup-display">${content}</div>`;

function football(p,m,done){
  const [first,second,corner]=m,aim=m.length===2;
  const colors=['#7354dc','#fa4a5c','#1174ee','#ed6c18'];
  const players=p.shirts.map((n,i)=>choice(i,'Koszulka numer '+n,
    arenaMark('kit','0 0 116 122')+'<b>'+n+'</b>','jersey'+(m.includes(i)?' picked':''),aim||done,
    '--shirt:'+colors[i])).join('');
  const rings=aim?[4,5].map(id=>choice(id,id===4?'Strzel w lewy róg':'Strzel w prawy róg',
    '<span></span>','aim',false,targetAt(id===4?29:71,30))).join(''):'';
  const position=done?targetAt(corner===4?29:71,30):m.length?targetAt(14+24*m.at(-1),90):targetAt(50,55);
  const score=sumText(p.shirts[first]??'?',p.shirts[second]??'?',p.target);
  const board=sceneArt('pitch')+displayLine(score)+
    `<div class="keeper ${done?(corner===4?'dive-right':'dive-left'):''}">${arenaMark('keeper','0 0 160 132')}</div>`+
    `<div class="squad">${players}</div>${rings}<div class="match-ball" style="${position}">${arenaMark('goal')}</div>`;
  const title=aim?'Strzel w róg bramki!':m.length?'Wybierz drugą koszulkę':'Wybierz dwie koszulki';
  const tip=m.length?'Do '+p.target+' brakuje '+(p.target-p.shirts[first])+'.':'Spróbuj z numerem '+p.shirts[0]+'.';
  return {board,title,tip,read:aim?'Teraz strzel! Dotknij kółka w bramce.':title+'. Numery mają razem dać '+p.target+'.',
    win:'Gooool!',detail:p.shirts[first]+' + '+p.shirts[second]+' = '+p.target};
}

const blocks=(n,style)=>`<span class="blocks material-${style}" aria-hidden="true">${'<i></i>'.repeat(n)}</span>`;
function bridge(p,m,done){
  const built=builtLength(m),left=p.length-built;
  const gap=`<div class="span-gap" style="--cells:${p.length}">${m.map(n=>blocks(n,n)).join('')}${blocks(left,'empty')}</div>`;
  const walker=`<div class="walker" style="left:${done?91:8+67*built/p.length}%"><svg aria-hidden="true" viewBox="0 0 495 485"><use href="#milo"/></svg></div>`;
  const pieces=p.pieces.map(n=>choice(n,'Dołóż '+n+' klocki',blocks(n,n)+'<b>'+n+'</b>','beam',done)).join('');
  const board=sceneArt('canyon')+displayLine(sumText(p.length,built,left,'−'))+
    gap+walker+'<div class="supplies">'+pieces+'</div>';
  const stuck=left===1;
  const remaining=left<=4?'Zostały '+left+' pola':'Zostało '+left+' pól';
  const title=stuck?'Cofnij ostatni ruch':built?remaining:'Zbuduj most';
  const fitting=p.pieces.find(n=>left===n||left-n>=2);
  const tip=stuck?'Zostało 1 pole. Cofnij ruch.':'Spróbuj dołożyć '+fitting+' klocki.';
  return {board,title,tip,undo:m.length>0,read:stuck?tip:(built?'':'Zbuduj most. ')+remaining+'. Wybierz kawałek mostu.',
    win:'Most gotowy!',detail:m.join(' + ')+' = '+p.length};
}

const dots={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};
function die(n,off){
  const face=dots[n].map(i=>`<i style="grid-area:${1+Math.floor(i/3)}/${i%3+1}"></i>`).join('');
  return choice(n,'Kostka, '+n,face,'space-die',off);
}
function orbit(p,m,done){
  const step=m.length,from=p.path[step],to=p.path[step+1],forward=p.path[0]<p.path[1];
  const op=forward?'+':'−';
  const point=tile=>[10+(tile<=6?tile-1:12-tile)*16,tile<=6?57:29];
  const tiles=Array.from({length:12},(_,i)=>{
    const n=i+1,mode=n===to?' destination':n===from?' current':'';
    return `<span class="square${mode}" style="${targetAt(...point(n))}">${n}</span>`;
  }).join('');
  const dice=p.dice[Math.min(step,1)].map(n=>die(n,done)).join('');
  const target=done?sumText(p.path[1],m[1],from,op):sumText(from,'?',to,op);
  const board=`<div class="space-track"><svg viewBox="0 0 600 490" aria-hidden="true"><path d="M60 279H540V142H60"/></svg></div>`+
    tiles+`<div class="ship" style="${targetAt(...point(from))}">${arenaMark('orbit')}</div>`+
    displayLine(target)+'<div class="dice-rack">'+dice+'</div>';
  const title='Doleć na pole '+to;
  return {board,title,read:title+'. Wybierz kostkę. Policz, o ile pól trzeba '+(forward?'polecieć do przodu.':'się cofnąć.'),
    tip:'Od pola '+from+' do '+to+' masz '+Math.abs(to-from)+' '+(Math.abs(to-from)<=4?'pola.':'pól.'),
    win:'Lądowanie!',detail:p.path.join(' → ')};
}

function robot(p,m,done){
  const wires=[],connected=new Set();
  const colors=['#ffcf51','#66ffd9','#ff85d9'];
  const row=i=>34+24*(i%3);
  for(let i=0;i+1<m.length;i+=2){
    const l=Math.min(m[i],m[i+1]),r=Math.max(m[i],m[i+1]);
    connected.add(l);connected.add(r);
    const y=row(l)*4.9,z=row(r)*4.9;
    wires.push(`<path d="M160 ${y} C300 ${y},300 ${z},440 ${z}" style="color:${colors[l]}"/>`);
  }
  const picked=m.length%2?m.at(-1):null;
  const buttons=[...p.sums,...p.sockets].map((n,i)=>{
    const locked=connected.has(i);
    const style='terminal'+(i===picked?' picked':'')+(locked?' wired':'');
    const color=i<3?colors[i]:colors[p.values.indexOf(n)];
    return choice(i,mathWords(String(n)),n+(locked?'<small>✓</small>':''),style,locked,
      targetAt(i<3?17:83,row(i))+(locked?';--cable:'+color:''));
  }).join('');
  const board=`<div class="android">${arenaMark('robot')}</div>
    <svg class="wires" viewBox="0 0 600 490" aria-hidden="true">${wires.join('')}</svg>${buttons}`;
  const a=picked===null?p.values.findIndex((v,i)=>!connected.has(i)):picked<3?picked:p.values.indexOf(p.sockets[picked-3]);
  const title=picked===null?'Połącz pary':picked<3?'Dotknij wyniku':'Dotknij działania';
  return {board,title,read:picked===null?'Obudź robota. Dotknij działania i jego wyniku.':title+'.',
    tip:p.sums[a]+' = '+p.values[a],win:'Robot ożył!',detail:'Bip, bip! Dzięki!'};
}

function shield(p,m,done){
  const meteors=p.sums.map((s,i)=>choice(i,mathWords(s),arenaMark('rock','0 0 158 158')+'<b>'+s+'</b>',
    'meteor'+(m.includes(i)?' shattered':''),m.includes(i),targetAt(18+i*32,i===1?22:38))).join('');
  const board=sceneArt('city')+`<div class="force-field" style="--power:${m.length}"></div>`+
    `<div class="hero-cat">${arenaMark('hero','0 0 210 184')}</div>`+meteors;
  const title=m.length===2?'Rozbij ostatni meteor!':'Wybierz największy wynik';
  const tip=p.values.map((n,i)=>m.includes(i)?'':p.sums[i]+' = '+n).filter(Boolean).join(' · ');
  const results=m.map(i=>p.values[i]);
  return {board,title,read:m.length===2?title:title+'. Dotknij meteoru, żeby ochronić miasto.',tip,
    win:'Miasto uratowane!',detail:results.join(' > '),spokenDetail:'Od największego do najmniejszego. '+results.join(', ')+'.'};
}


const games={goal:football,bridge,orbit,robot,shield};
function cupNav(cup,btn){
  const stops=arenas.map((kind,i)=>{
    const medal=cup.stages[i].medal;
    const label=arenaNames[i]+(medal?', gwiazdka zdobyta':'');
    const badge=medal?'<svg class="earned" aria-hidden="true" viewBox="0 0 64 64"><use href="#star"/></svg>':'';
    return btn('board',arenaMark(kind)+badge,'cup-stop',
      `data-k="${i}" aria-label="${label}" aria-pressed="${cup.at===i}"`);
  });
  return '<nav class="cup-nav" aria-label="Puchar Galaktyki">'+stops.join('')+'</nav>';
}

/** Each game has one prompt, one scene and shared help and replay controls. */
export function cupScreen(cup,error,help,{btn,circle,icon}){
  const nav=cupNav(cup,btn);
  const kind=arenas[cup.at];
  if(!kind){
    const read='Puchar Galaktyki jest twój! Pięć gier, pięć gwiazdek!';
    const html='<section class="cup podium">'+nav+'<h2>Puchar Galaktyki!</h2><div class="prize">'+trophy+
      '</div><p>Pięć gier, pięć gwiazdek!</p>'+btn('newCup','Nowy turniej','btn gold')+'</section>';
    return {html,read,done:true,focus:'[data-a="newCup"]'};
  }
  const {moves,seed}=cup.stages[cup.at],p=cupPuzzle(kind,seed);
  const done=cupDone(kind,p,moves);
  const view=games[kind](p,moves,done);
  const all=cup.stages.every(s=>s.medal);
  const heading=done?view.win:view.title;
  let message='',controls='',read=view.read;
  if(done){
    message=view.detail;
    read=view.win+' '+(view.spokenDetail??view.detail)+(all?' Odbierz puchar!':'');
    controls=btn('rematch',icon('retry'),'round circle','aria-label="Zagraj jeszcze raz"')+
      btn('advance',all?'Odbierz puchar!':'Dalej','btn'+(all?' gold':''));
  }else{
    if(error){
      message=[error.detail,error.text].filter(Boolean).join(' · ');
      read=message;
    }else if(help){
      message=view.tip;read=message;
    }
    controls=circle('listen','sound','Posłuchaj jeszcze raz')+
      (view.undo?btn('move',icon('retry')+'Cofnij','soft','data-k="-1"'):'')+
      btn('cupHelp',icon('bulb')+'Pomoc','soft','aria-pressed="'+help+'"');
  }
  const html=`<section class="cup ${kind}${done?' victory':''}">
    ${nav}<h2>${heading}</h2><div class="arena">${view.board}</div>
    <div class="cup-footer"><div class="cup-message" role="status">${message}</div>
    <div class="cup-controls">${controls}</div></div></section>`;
  let focus='.cup-choice:enabled:not(.picked)';
  if(kind==='robot' && moves.length%2)focus='.terminal:enabled:nth-of-type('+(moves.at(-1)<3?'n+4':'-n+3')+')';
  if(kind==='bridge' && builtLength(moves)===p.length-1)focus='[data-k="-1"]';
  if(done)focus='[data-a="advance"]';
  return {html,read:mathWords(read).replaceAll(' · ','. ').replaceAll(' → ',', '),done,focus};
}


// The moving piece starts on the previous square or shirt and ends on the new one.
// Recomputing positions from the scene keeps the paths aligned at any screen size.
export function animateCup(root,cup,origin,id,error,done){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const scene=root.querySelector('.arena');
  if(!scene?.animate)return;
  if(error){
    scene.querySelector('[data-k="'+id+'"]')?.animate([{marginLeft:'0'},{marginLeft:'-6px'},{marginLeft:'5px'},{marginLeft:'0'}],{duration:280});
    return;
  }
  const kind=arenas[cup.at];
  const {moves,seed}=cup.stages[cup.at];
  const piece=scene.querySelector('.match-ball,.walker,.ship');
  if(piece&&origin){
    const end=piece.getBoundingClientRect();
    const dx=origin.left-end.left,dy=origin.top-end.top;
    const positions=[{translate:dx+'px '+dy+'px'}];
    if(kind==='orbit'){
      const path=cupPuzzle(kind,seed).path;
      const start=path[moves.length-1],finish=path[moves.length];
      if((start<=6)!==(finish<=6)){
        const rect=scene.getBoundingClientRect();
        const x=rect.width*(.90-(finish<=6?.10+(finish-1)*.16:.10+(12-finish)*.16));
        positions.push({translate:x+'px '+dy+'px'},{translate:x+'px 0'});
      }
    }else{
      positions.push({translate:dx/2+'px '+(dy/2-end.height*.85)+'px'});
    }
    positions.push({translate:'0 0'});
    piece.animate(positions,{duration:done?670:450,easing:'ease-in-out'});
    if(kind==='goal')piece.querySelector('svg').animate({rotate:['0deg','350deg']},{duration:550});
  }
  if(kind==='shield'){
    const rock=scene.querySelector('[data-k="'+id+'"]');
    rock.animate([{scale:1,opacity:1},{scale:1.16,filter:'brightness(3)'},{scale:0,opacity:0,rotate:'40deg'}],{duration:350});
  }
  if(kind==='robot' && moves.length%2===0){
    scene.querySelector('.wires path:last-child')?.animate({strokeDashoffset:[400,0],strokeDasharray:['400','400']},{duration:350});
  }
}
