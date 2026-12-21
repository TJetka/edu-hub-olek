// One guest at a time. The plate holds the IDs of pancakes moved from the tray.
export const orders=[2,3,1,4,5];
export const pancakes=[0,1,2,3,4];

export function newServing(guest=0){
  return {guest,plate:[],served:false};
}

export function validServing(s){
  return Number.isInteger(s?.guest) && s.guest>=0 && s.guest<orders.length &&
    Array.isArray(s.plate) && s.plate.length<=pancakes.length &&
    s.plate.every(id=>pancakes.includes(id)) && new Set(s.plate).size===s.plate.length &&
    typeof s.served==='boolean' && (!s.served || s.plate.length===orders[s.guest]);
}

export function cafeMove(s,action,id){
  if(s.served)return action==='another'?newServing((s.guest+1)%orders.length):s;
  if(action==='serve' && s.plate.length===orders[s.guest])return {...s,served:true};
  if(action!=='cake' || !pancakes.includes(id))return s;
  const plate=s.plate.includes(id)?s.plate.filter(i=>i!==id):[...s.plate,id];
  return {...s,plate};
}
