import {orders, pancakes} from './pancakes.js';

const cafeArt=(id,box)=>'<svg aria-hidden="true" viewBox="'+box+'"><use href="#'+id+'"/></svg>';
export const breakfast=cafeArt('breakfast','-4 -4 88 71');
const alienColors=['#78f3b2','#c09aff','#74dcff','#ffd26e','#ff97c5'];
const cakePicture=cafeArt('pancake','0 0 100 90');
const cakeWord=n=>n===1?'naleśnik':n===5?'naleśników':'naleśniki';

function cafeCue({guest,plate,served},checked){
  const missing=orders[guest]-plate.length;
  if(served)return guest===orders.length-1?'Wszyscy najedzeni!':'Dziękuję!';
  if(!missing)return 'Teraz podaj!';
  if(missing<0 || checked){
    const n=Math.abs(missing);
    return (missing<0?'Zdejmij ':'Dołóż ')+n+' '+cakeWord(n)+'.';
  }
  return plate.length?'Dołóż jeszcze.':'Dotknij naleśnika.';
}

/** Keep the order, the plate and the tray together, even when correcting a serving. */
export function cafeScreen(state,checked,{btn,circle,num}){
  const {guest,plate,served}=state, wanted=orders[guest];
  const cue=cafeCue(state,checked);
  const request='Poproszę '+num(wanted)+' '+cakeWord(wanted)+'!';
  const read=served?'Mniam! '+cue:request+' '+cue;
  const speech=served?'Mniam!':'Poproszę<br><strong>'+wanted+'</strong> '+cakeWord(wanted)+'!';
  const face='<div class="customer" style="color:'+alienColors[guest]+'">'+
    cafeArt(served?'happyDiner':'diner','0 0 82 75')+'<h2>'+speech+'</h2></div>';
  const cake=(id,onPlate)=>btn('cake',cakePicture,'cake','data-k="'+id+'" aria-label="'+
    (onPlate?'Zdejmij naleśnik z talerza':'Połóż naleśnik na talerzu')+'"');
  const extra=plate.length>wanted;
  const places=plate.map(id=>served?'<span class="cake">'+cakePicture+'</span>':cake(id,true));
  const tray=pancakes.map(id=>plate.includes(id)?'<span class="tray-space"></span>':cake(id,false));
  const gaps='<span class="cake-outline"></span>'.repeat(Math.max(0,wanted-plate.length));
  const dish='<div class="dish" role="group" aria-label="Na talerzu '+plate.length+'">'+places.join('')+gaps+'</div>';
  const prompt='<div class="cafe-cue" role="status">'+cue+'</div>';
  const shelf=served?'':'<div class="tray" role="group" aria-label="Taca z naleśnikami">'+tray.join('')+'</div>';
  const action=served?btn('another',guest===orders.length-1?'Jeszcze raz':'Dalej'):
    btn('serve','Podaj!','btn',plate.length?'':'disabled');
  const controls='<div class="row">'+circle('listen','sound','Posłuchaj jeszcze raz')+action+'</div>';
  const mode=served?' feast':extra?' too-many':plate.length===wanted?' ready':checked?' add-more':'';
  const html='<section class="cafe'+mode+'" aria-label="Kosmiczne naleśniki">'+face+dish+
    '<div class="countertop">'+prompt+shelf+controls+'</div></section>';
  return {html,read,cue};
}
