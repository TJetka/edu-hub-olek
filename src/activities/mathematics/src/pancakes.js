// One visit per station. The order changes how many pancakes get doubled.
export const flights = [
  { start: 3, guests: 2, each: 4, stops: ['×2', '+1'] },
  { start: 6, guests: 2, each: 5, stops: ['×2', '−2', '+1'] },
  { start: 5, guests: 5, each: 3, stops: ['−3', '×2', '+4'] },
  { start: 5, guests: 5, each: 4, stops: ['×2', '−1', '+3', '+4'] },
  { start: 5, guests: 10, each: 2, stops: ['×2', '−2', '×2', '+1'] }
];

export function newFlight(level=0){
  return {level, route:[], served:false};
}

export function validFlight(s){
  if(!Number.isInteger(s?.level) || !flights[s.level] || !Array.isArray(s.route) ||
     typeof s.served!=='boolean')return false;
  const count=flights[s.level].stops.length;
  return s.route.length<=count && (!s.served || s.route.length===count) &&
    s.route.every(i=>Number.isInteger(i) && i>=0 && i<count) && new Set(s.route).size===s.route.length;
}

// Recompute food and portions from the route. No stored totals or scores.
export function portions({level,route}){
  const {start,guests,each,stops}=flights[level];
  const totals=[start];
  for(const id of route){
    const op=stops[id],n=totals.at(-1),amount=Number(op.slice(1));
    totals.push(op[0]==='×'?n*amount:op[0]==='+'?n+amount:n-amount);
  }
  const total=totals.at(-1);
  return {totals,total,share:Math.floor(total/guests),left:total%guests,
    difference:total-guests*each,ready:route.length===stops.length};
}

// At most 4! routes. Prefer a solution retaining as much of the child's route as possible.
export function routeHint({level,route}){
  const {stops}=flights[level];
  function solve(prefix){
    if(prefix.length===stops.length)return portions({level,route:prefix}).difference===0?prefix:null;
    for(const i of stops.keys()){
      if(prefix.includes(i))continue;
      const result=solve([...prefix,i]);
      if(result)return result;
    }
    return null;
  }
  for(let keep=route.length;keep>=0;keep--){
    const solution=solve(route.slice(0,keep));
    if(solution)return {undo:route.length-keep,next:solution[keep]};
  }
  throw Error('Brak trasy dla lotu '+(level+1));
}

export function flightMove(s,action,id){
  const {ready,difference}=portions(s);
  const win=s.served && difference===0;
  if(win && action==='another')return newFlight((s.level+1)%flights.length);
  if(win)return s;
  if(action==='undo' && s.route.length)return {...s,route:s.route.slice(0,-1),served:false};
  if(action==='serve' && ready && !s.served)return {...s,served:true};
  if(action==='visit' && !ready){
    const move={...s,route:[...s.route,id]};
    if(validFlight(move))return move;
  }
  return s;
}
