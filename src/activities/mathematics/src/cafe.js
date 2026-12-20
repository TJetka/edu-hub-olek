import {flights, portions, routeHint} from './pancakes.js';

const cafeArt=(id,box='0 0 110 110')=>'<svg aria-hidden="true" viewBox="'+box+'"><use href="#'+id+'"/></svg>';
export const breakfast=cafeArt('breakfast','-4 -4 88 71');
const alienColors=['#78f3b2','#c09aff','#74dcff','#ffd26e','#ff97c5'];
const diner=i=>'<span class="diner" style="color:'+alienColors[i%alienColors.length]+'">'+cafeArt('diner','0 0 82 75')+'</span>';
const guests=(n,plate='')=>Array.from({length:n},(_,i)=>'<div class="guest" style="--i:'+i+'">'+diner(i)+plate+'</div>').join('');
const stationArt={'+':'pan','−':'muncher','×':'cloner'};
const stationName=op=>op==='×2'?'Podwój liczbę naleśników':op[0]==='+'?'Usmaż '+op.slice(1):'Łakomczuch zjada '+op.slice(1);
const wanted=n=>n+(n>=2&&n<=4?' naleśniki':' naleśników');
const guestCount=n=>n+(n===2?' ufoludki':' ufoludków');

function plateOf(count){
  const gap=Math.min(8,44/Math.max(1,count-1));
  const stack=Array.from({length:count},(_,i)=>'<use href="#oneCake" y="'+(44-i*gap)+'"/>').join('');
  return '<svg class="plate" aria-hidden="true" viewBox="-4 -4 88 83"><use href="#plate" y="46"/>'+stack+'</svg>';
}

const positions={
  2:[[17,49],[83,49]],
  3:[[17,28],[83,28],[50,77]],
  4:[[17,24],[83,24],[83,76],[17,76]]
};
function flightMap({level,route},total,from,next){
  const {stops}=flights[level],points=positions[stops.length];
  const origin=[50,stops.length===3?27:49];
  const at=i=>points[i]||origin;
  const [x,y]=at(route.at(-1)),[oldX,oldY]=at(from);
  const trail=[origin,...route.map(at)].map(point=>point.join(',')).join(' ');
  const paths='<svg class="flight-path" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">'+
    '<ellipse cx="50" cy="50" rx="40" ry="36"/><polyline points="'+trail+'"/></svg>';
  const buttons=stops.map((op,i)=>{
    const step=route.indexOf(i),visited=step!==-1;
    const label=stationName(op)+(visited?', odwiedzona stacja '+(step+1):'');
    const style='left:'+points[i][0]+'%;top:'+points[i][1]+'%';
    return '<button type="button" class="stop '+stationArt[op[0]]+(i===next?' suggested':'')+'" style="'+style+
      '" data-a="visit" data-k="'+i+'" aria-label="'+label+'"'+(visited?' disabled':'')+'>'+
      cafeArt(stationArt[op[0]])+'<b>'+op+'</b>'+(visited?'<small>'+ (step+1)+'</small>':'')+'</button>';
  }).join('');
  const milo='<div class="pilot" style="--from-x:'+oldX+'%;--from-y:'+oldY+'%;left:'+x+'%;top:'+y+'%">'+cafeArt('milo','0 0 495 485')+'</div>';
  const load='<div class="cargo" style="top:'+origin[1]+'%">'+breakfast+'<b>'+total+'</b></div>';
  return '<div class="flight-map">'+paths+buttons+load+milo+'</div>';
}

function dinner({level},food){
  const {guests:n}=flights[level];
  const {share,left,difference}=food;
  const caption='Każdy dostaje po '+share+'. '+(left?'Reszta to '+left+'.':'Nic nie zostaje.');
  const leftovers=left?'<div class="leftovers">'+plateOf(left)+'<span>+'+left+'</span></div>':'';
  return '<div class="dinner '+(difference?'':'feast')+'">'+
    '<div class="diners" aria-hidden="true" style="--guests:'+Math.min(5,n)+'">'+guests(n,plateOf(share))+'</div>'+
    '<div class="serving"><p>'+caption+'</p>'+leftovers+'</div></div>';
}

function flightClue(state,food){
  const {stops,guests,each}=flights[state.level];
  const target=guests*each;
  const {undo,next}=routeHint(state);
  if(undo)return {text:'Cel to '+target+'. Cofnij '+undo+(undo===1?' ruch.':' ruchy.')};
  if(food.ready)return {text:'Masz dokładnie '+target+'. Podaj naleśniki!'};
  return {next,text:guests+' razy '+each+' to '+target+'. '+stationName(stops[next])+'.'};
}

/** Render a flight from validated indices and game constants only. */
export function cafeScreen(state,help,from,{btn,icon,circle}){
  const {level,route,served}=state,{stops,guests:n,each}=flights[level];
  const food=portions(state),{ready,totals,total,difference}=food;
  const win=served && !difference,last=level===flights.length-1;
  const clue=help?flightClue(state,food):null;
  const title='<div class="flight-title"><h2>Kosmiczne naleśniki</h2><span>Lot '+(level+1)+' / '+flights.length+'</span></div>';
  const goal=guestCount(n)+' · po '+wanted(each);
  const order='<div class="order">'+(!served?'<div class="faces" aria-hidden="true">'+guests(n)+'</div>':'')+
    '<p>'+goal+'</p></div>';
  let text,read,controls='';
  if(served){
    text=win?(last?'Uczta gotowa!':'Mniam! W sam raz!'):difference<0?'Brakuje '+(-difference)+'.':'O '+difference+' za dużo!';
    read='Każdy dostaje po '+food.share+'. '+(food.left?'Reszta to '+food.left+'. ':'Nic nie zostaje. ')+
      text+(win?(last?' Wszystkie ufoludki najedzone!':''):' Cofnij ruch i zmień kolejność stacji.');
  }else{
    const op=stops[route.at(-1)];
    text='Odwiedź każdą stację raz.';
    read='Milo ma '+wanted(total)+'. '+guestCount(n)+'. Każdy chce '+wanted(each)+'. '+
      (ready?'Podaj naleśniki!':'Odwiedź każdą stację raz. Ty wybierasz kolejność.');
    if(route.length){
      const effect={'+':'Hop!', '−':'Chaps!', '×':'Pstryk!'}[op[0]];
      text=effect+' '+totals.at(-2)+' '+op[0]+' '+op.slice(1)+' = '+total;
      const what=op==='×2'?'Podwajamy!':op[0]==='+'?'Milo dodaje '+op.slice(1)+'.':'Łakomczuch zjada '+op.slice(1)+'.';
      read=effect+' '+what+' Teraz masz '+total+'. '+(ready?'Podaj naleśniki!':'Dokąd teraz?');
    }
  }
  if(clue){text=clue.text;read=text}
  if(win){
    controls=btn('another',last?'Zagraj jeszcze raz':'Następny lot','btn');
  }else{
    controls=btn('undo',icon('retry')+'Cofnij','soft',route.length?'':'disabled')+
      (ready&&!served?btn('serve','Podaj!'):'')+
      btn('clue',icon('bulb'),'soft circle','aria-label="Podpowiedź" aria-pressed="'+help+'"');
  }
  const stage=served?dinner(state,food):flightMap(state,total,from,clue?.next);
  const note='<div class="flight-note" role="status"><span>'+text+'</span>'+circle('listen','sound','Posłuchaj jeszcze raz')+'</div>';
  const html='<section class="cafe">'+title+order+stage+note+'<div class="flight-controls">'+controls+'</div></section>';
  return {html,read,win};
}
