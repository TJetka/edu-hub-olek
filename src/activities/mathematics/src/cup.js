// The Cup has its own small puzzles. Their numbers never change the numbered test series.
export const arenas=['goal','bridge','orbit','robot','shield'];
const kits=[
  [4,7,6,3],[2,5,7,4],[5,3,6,8],[7,4,5,8],
  [2,1,6,7],[9,5,4,8],[8,6,5,7],[3,8,7,2]
];
const crossings=[8,9,7,10,11,9,8,10];
const flights=[
  [2,6,11],[1,5,10],[3,8,12],[2,5,11],
  [1,6,9],[3,6,10],[2,8,11],[1,7,12]
];
// Each column represents one distinct value. Keep the arithmetic small enough to do mentally.
const formulas=[
  ['3+4','10−5','2×4'],['6+3','12−4','2×3'],['5+6','14−5','2×5'],['4+4','11−4','2×2'],
  ['7+5','13−6','2×5'],['5+4','15−4','2×4'],['4+3','12−3','2×6'],['6+5','10−4','2×5']
];
const cupLimit=100000;
const rotate=(list,step)=>list.map((_,i)=>list[(i+step)%list.length]);
const equationValue=expression=>{
  const [a,b]=expression.split(/[+−×]/).map(Number);
  return expression.includes('+')?a+b:expression.includes('−')?a-b:a*b;
};

export function cupPuzzle(kind,seed){
  const k=seed%kits.length;
  if(kind==='goal'){
    const [a,b,c,d]=kits[k];
    const layout=[[a,b,c,d],[a,c,b,d],[a,b,d,c]][seed%3];
    return {shirts:rotate(layout,Math.floor(seed/kits.length)),target:a+c};
  }
  if(kind==='bridge')return {length:crossings[k],pieces:[2,3,4]};
  if(kind==='orbit'){
    const [start,mid,end]=flights[k];
    const path=seed%2===0?[start,mid,end]:[end,mid,start];
    const dice=path.slice(1).map((tile,i)=>{
      const jump=Math.abs(tile-path[i]);
      // Even a missed landing should be a square the child can point to.
      const beyond=tile+Math.sign(tile-path[i]);
      const shorter=jump===6||beyond<1||beyond>12;
      const sides=[jump,shorter?jump-2:jump+1,jump-1];
      return rotate(sides,seed+i+1);
    });
    return {path,dice};
  }
  const sums=rotate(formulas[(k+(kind==='shield'?3:0))%formulas.length],seed%3);
  const values=sums.map(equationValue);
  const sockets=rotate(values,1+seed%2);
  if(seed%3===2)sockets.reverse();
  return {sums,values,sockets};
}

const cupStage=seed=>({seed,moves:[],medal:false});
export function newCup(round=0){
  return {round,at:0,stages:arenas.map(()=>cupStage(round))};
}

export const builtLength=moves=>moves.reduce((sum,n)=>sum+n,0);
export function cupDone(kind,puzzle,moves){
  if(kind==='bridge')return builtLength(moves)===puzzle.length;
  return moves.length===({goal:3,orbit:2,robot:6,shield:3})[kind];
}

// Wrong moves only give feedback. The picture, previous moves and current goal stay in place.
export function tryMove(kind,p,moves,id){
  const bad=(text,detail='')=>({moves,error:{id,text,detail}});
  const add=()=>({moves:[...moves,id]});
  const keep={moves};
  if(!Number.isInteger(id)||cupDone(kind,p,moves))return keep;
  switch(kind){
    case 'goal': {
      if(moves.length===2)return id===4||id===5?add():keep;
      if(id<0||id>=p.shirts.length)return keep;
      if(!moves.length)return add();
      if(id===moves[0])return {moves:[]};
      const a=p.shirts[moves[0]],b=p.shirts[id],delta=p.target-a-b;
      if(!delta)return add();
      return bad(delta>0?'Brakuje '+delta+'.':'O '+(-delta)+' za dużo.',a+' + '+b+' = '+(a+b));
    }
    case 'bridge': {
      if(id===-1)return {moves:moves.slice(0,-1)};
      if(!p.pieces.includes(id))return keep;
      const left=p.length-builtLength(moves);
      if(left===1)return bad('Zostało 1 pole. Cofnij ruch.');
      if(id>left)return bad('Za długi! Zostały '+left+' pola.');
      return add();
    }
    case 'orbit': {
      const i=moves.length,from=p.path[i],to=p.path[i+1];
      if(!p.dice[i].includes(id))return keep;
      const tile=from+Math.sign(to-from)*id;
      if(tile===to)return add();
      return bad('Cel to pole '+to+'.',from+(to>from?' + ':' − ')+id+' = '+tile);
    }
    case 'robot': {
      if(id<0||id>5)return keep;
      const first=moves.length%2?moves.at(-1):null;
      if(first===id)return {moves:moves.slice(0,-1)};
      if(moves.includes(id))return keep;
      if(first===null)return add();
      if((id<3)===(first<3))return {moves:[...moves.slice(0,-1),id]};
      const left=Math.min(first,id),right=Math.max(first,id)-3;
      if(p.values[left]!==p.sockets[right])return bad('Sprawdź wynik.',p.sums[left]+' ≠ '+p.sockets[right]);
      return add();
    }
    case 'shield': {
      if(id<0||id>=3||moves.includes(id))return keep;
      const largest=Math.max(...p.values.filter((_,i)=>!moves.includes(i)));
      return p.values[id]===largest?add():bad('Szukaj większego wyniku.',p.sums[id]+' = '+p.values[id]);
    }
  }
  return keep;
}

const validCupNumber=n=>Number.isInteger(n)&&n>=0&&n<cupLimit;
// Replay at most six taps per board before using anything from browser storage.
export function validCup(cup){
  if(!validCupNumber(cup?.round)||!Number.isInteger(cup.at)||cup.at<0||cup.at>arenas.length||
    !Array.isArray(cup.stages)||cup.stages.length!==arenas.length)return false;
  return cup.stages.every((s,i)=>{
    if(!validCupNumber(s?.seed)||!Array.isArray(s.moves)||s.moves.length>6||typeof s.medal!=='boolean')return false;
    const kind=arenas[i],p=cupPuzzle(kind,s.seed);
    let moves=[];
    for(const id of s.moves){
      const step=tryMove(kind,p,moves,id);
      if(step.moves.length!==moves.length+1)return false;
      moves=step.moves;
    }
    return s.medal===(s.seed!==cup.round||cupDone(kind,p,moves)) && (cup.at!==arenas.length||s.medal);
  });
}

export function cupAction(cup,action,id){
  const {at,stages}=cup;
  if(action==='board' && Number.isInteger(id) && arenas[id])return {cup:{...cup,at:id}};
  if(at===arenas.length){
    if(action!=='newCup')return {cup};
    // Five boards and eight variants leave room to skip any just played in a rematch.
    let round=(cup.round+1)%cupLimit;
    while(stages.some(s=>s.seed%kits.length===round%kits.length))round=(round+1)%cupLimit;
    return {cup:newCup(round)};
  }
  const s=stages[at],kind=arenas[at],p=cupPuzzle(kind,s.seed);
  const done=cupDone(kind,p,s.moves);
  if(done&&action==='advance'){
    const next=rotate(arenas.map((_,i)=>i),at+1).find(i=>!stages[i].medal);
    return {cup:{...cup,at:next??arenas.length}};
  }
  let stage;
  if(done&&action==='rematch'){
    let seed=(s.seed+1)%cupLimit;
    if(seed===cup.round)seed=(seed+1)%cupLimit;
    stage={...cupStage(seed),medal:true};
  }else if(!done&&action==='move'){
    const {moves,error}=tryMove(kind,p,s.moves,id);
    if(moves===s.moves)return {cup,error};
    stage={...s,moves,medal:s.medal||cupDone(kind,p,moves)};
  }else return {cup};
  return {cup:{...cup,stages:stages.map((old,i)=>i===at?stage:old)}};
}
