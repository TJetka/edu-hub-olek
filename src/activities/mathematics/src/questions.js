// This version defines a reproducible numbered series. Bump SERIES if the recipes change.
export const SERIES = 'milo-1000-v2';
export const LIMIT = 1000;
export const rules = {2:'0, 2, 4, 6, 8',5:'0 lub 5',10:'0'};
export const endingRule = {
  10:'Liczba podzielna przez dziesięć kończy się zerem.',
  5:'Liczba podzielna przez pięć kończy się zerem albo piątką.',
  2:'Liczba podzielna przez dwa ma na końcu zero, dwa, cztery, sześć lub osiem.'
};
export const SETS = 1000;
export const SIZE = 8;
export const MAIN = 5 * SIZE;
export const BONUS = 6;

function randomIntegers(seed) {
  let state = seed >>> 0;
  return (lo, hi) => {
    state = (state + 0x6d2b79f5) >>> 0;
    let v = Math.imul(state ^ (state >>> 15), state | 1);
    v ^= v + Math.imul(v ^ (v >>> 7), v | 61);
    v = (v ^ (v >>> 14)) >>> 0;
    return lo + Math.floor(v / 4294967296 * (hi - lo + 1));
  };
}

function clue(x, op, y, z, blank) {
  if (blank === 1) {
    if (op === '+') return [z+' − '+x+' = ?', 'Zacznij od '+x+'. Ile brakuje do '+z+'?'];
    if (op === '−') return [z+' + ? = '+x, 'Sprawdź, ile trzeba dodać do '+z+', żeby otrzymać '+x+'.'];
    return [x+' + '+x+' + … = '+z, 'Dodawaj po '+x+', aż dojdziesz do '+z+'. Policz, ile razy dodajesz.'];
  }
  if (op === '×') {
    if (y === 10) return [x+' i jedno zero','Dopisz jedno zero na końcu liczby '+x+'.'];
    if (x === 2 || y === 2) {
      const n = x === 2 ? y : x;
      return [n+' + '+n,'Dodaj do siebie dwa razy tę samą liczbę. '+n+' plus '+n+'.'];
    }
    const a = Math.min(x,y), b = Math.max(x,y);
    if (a <= 4) return [Array(a).fill(b).join(' + '),'Dodaj te liczby. '+Array(a).fill(b).join(' plus ')+'.'];
    const k = a === 5 ? 4 : 5;
    return [k+' × '+b+' = '+(k*b)+'. Dodaj '+(a-k)+' × '+b+'.',
      k+' razy '+b+' to '+(k*b)+'. Dodaj do tego wynik mnożenia '+(a-k)+' razy '+b+'.'];
  }
  const add = op === '+', action = add ? 'Dodaj' : 'Odejmij';
  if (x % 10 === 0 && y % 10 === 0) {
    const unit = x % 100 === 0 && y % 100 === 0 ? 100 : 10;
    const ending = unit === 100 ? 'dwa zera' : 'zero';
    return [x/unit+' '+op+' '+y/unit+' = ? Dopisz '+ending+'.',
      'Policz '+x/unit+(add?' plus ':' minus ')+y/unit+'. Potem dopisz '+ending+'.'];
  }
  if (y <= 9 && x < 20 && (add ? x+y<=10 || x>=10 && x+y<20 : x-y>=10 || x<=10)) {
    return [x+' '+op+' 1 '+op+' '+(y-1),action+' najpierw jeden. Potem jeszcze '+(y-1)+'.'];
  }
  let first = y >= 100 ? Math.floor(y / 100) * 100 : Math.floor(y / 10) * 10;
  if (!first && x%10) first=add ? 10-x%10 : x%10;
  if (first >= y || first < 1) first=y >= 10 ? 10 : 1;
  if (first===y) first=y/2;
  const mid = add ? x+first : x-first;
  return [x+' '+op+' '+first+' = '+mid+'. Teraz '+op+' '+(y-first)+'.',
    action+' najpierw '+first+'. Masz '+mid+'. '+action+' jeszcze '+(y-first)+'.'];
}

function arithmetic(x, op, y, blank, roll, ceiling=LIMIT) {
  const z = op==='+' ? x+y : op==='−' ? x-y : x*y;
  const abc = [x,y,z], answer = abc[blank];
  const nearby = x%100===0 && y%100===0 ? 100 :
    x%10===0 && y%10===0 || op==='×' && y===10 ? 10 : 1;
  const stride = answer < 20 ? 2 : op==='×' && x<=10 ? x : nearby===1 ? 10 : 2*nearby;
  const choices = new Set([answer]);
  const sign = roll(0,1) ? 1 : -1;
  for (const diff of [sign*nearby,-sign*nearby,sign*stride,-sign*stride,2*nearby,-2*nearby,3*nearby,-3*nearby,1,-1,2,-2,3,-3]) {
    const n=answer+diff;
    if (n>0 && n<=ceiling) choices.add(n);
    if (choices.size===4) break;
  }
  const [hint,spoken] = clue(x,op,y,z,blank);
  return {abc,op,blank,choices:[...choices],correct:[answer],hint,spoken};
}

function divisible(d, count, min, max, roll) {
  const choices = new Set();
  while (choices.size < count) choices.add(roll(Math.ceil(min/d), Math.floor(max/d))*d);
  while (choices.size < 4) {
    const n=roll(min,max);
    if (n%d!==0) choices.add(n);
  }

  return {d, choices:[...choices], correct:[...choices].filter(n=>n%d===0),
    hint:'Pełne paczki po '+d+', bez reszty. Szukaj na końcu '+rules[d]+'.',
    spoken:'Pakuj po '+d+'. Nic nie może zostać. '+endingRule[d]};
}

export function signature(p) {
  if (p.d) return ['group',p.d,...p.choices.slice().sort((a,b)=>a-b)].join('|');
  const [x,y]=p.abc;
  return [p.op,...(p.op==='−' ? [x,y] : [Math.min(x,y),Math.max(x,y)])].join('|');
}

// Reproduce the original sequence so switching multiplication recipes leaves
// every other question, hint and distractor at its previous index.
function originalSet(id) {
  if (!Number.isInteger(id) || id<1 || id>SETS) throw new RangeError('Nieprawidłowy numer zestawu');
  const r=randomIntegers(id), pool=[], seen=new Set();
  const pick=list=>list[r(0,list.length-1)];
  const equation=(x,op,y,blank=2)=>arithmetic(x,op,y,blank,r);
  const add=(a,b)=>equation(a,'+',b);
  const sub=(a,b)=>equation(a,'−',b);
  const mul=(a,b)=>equation(a,'×',b);
  const groups=(...args)=>divisible(...args,r);
  function put(recipe) {
    for(let n=0;n<100;n++) {
      const p=recipe(), key=signature(p);
      if (seen.has(key)) continue;
      seen.add(key);
      p.round=Math.floor(pool.length/SIZE);
      pool.push(p);
      return;
    }
    throw new Error('Zbyt mało różnych zadań w rundzie');
  }

  // The first three questions on each planet are warm-ups.
  const warmups = [[5,2],[4,4],[6,3],[3,2],[6,4],[4,3],[3,3],[6,2]];
  put(()=>add(...warmups[(id-1)%warmups.length]));
  put(()=>add(r(11,14),r(2,5)));
  put(()=>add(r(16,19),r(5,9)));
  put(()=>add(r(2,5)*10+r(1,4),r(1,2)*10+r(2,5)));
  put(()=>add(r(3,6)*10+r(6,9),r(1,2)*10+r(5,9)));
  put(()=>add(r(1,5)*100,r(1,4)*100));
  put(()=>add(r(11,45)*10,r(11,33)*10));
  put(()=>{const a=r(51,85)*10;return add(a,pick([900,1000])-a)});

  put(()=>sub(r(7,9),r(2,5)));
  put(()=>sub(r(16,19),r(2,6)));
  put(()=>sub(r(21,24),r(5,9)));
  put(()=>sub(r(4,8)*10+r(5,9),r(1,3)*10+r(1,4)));
  put(()=>sub(r(4,7)*100,r(1,3)*100));
  put(()=>sub(r(36,59)*10,r(1,2)*100));
  put(()=>sub(r(5,8)*100+r(5,9)*10,r(1,4)*100+r(1,4)*10));
  put(()=>sub(pick([900,1000]),r(2,7)*100));

  put(()=>mul(2,r(3,5)));
  put(()=>mul(3,r(3,6)));
  put(()=>mul(5,r(4,8)));
  put(()=>mul(4,r(6,9)));
  put(()=>mul(r(6,9),r(6,9)));
  put(()=>mul(id===1?33:r(11,55),10));
  put(()=>mul(id===1?155:r(10,18)*10+5,2));
  put(()=>mul(r(21,49)*10,2));

  put(()=>groups(2,1,1,9));
  put(()=>groups(2,1,11,29));
  put(()=>groups(2,2,20,90));
  put(()=>groups(5,1,6,24));
  put(()=>groups(5,2,21,99));
  put(()=>groups(5,2,100,390));
  put(()=>groups(10,1,11,49));
  put(()=>groups(10,2,101,990));

  put(()=>{const x=r(5,8);return equation(x,'+',10-x,1)});
  put(()=>equation(pick([2,5]),'×',r(3,9),1));
  put(()=>equation(3,'×',r(4,9),1));
  put(()=>{const x=r(32,85);return equation(x,'+',100-x,1)});
  put(()=>equation(r(5,9)*100,'−',r(1,4)*100,1));
  put(()=>add(r(11,39)*10,r(40,59)*10));
  put(()=>sub(r(7,9)*100+r(4,9)*10,r(2,5)*100+r(1,4)*10));
  put(()=>{const x=r(61,89)*10;return add(x,1000-x)});

  // Six optional tasks. Keep the same ceiling and multiplication rules.
  put(()=>equation(r(10,24),'+',r(7,19),1));
  put(()=>mul(r(6,9),r(5,9)));
  put(()=>sub(r(7,9)*100,r(1,5)*100));
  put(()=>groups(5,2,130,995));
  put(()=>mul(r(60,99),10));
  put(()=>add(r(41,59)*10,r(22,39)*10));
  return pool;
}

// Only already answered items from a v1 save may use their old equations.
export function makeSet(id, archived=[]) {
  const tasks=originalSet(id), roll=randomIntegers(id+SETS);
  const doubles=[20,30,40,50];
  const recipes=[
    ()=>[2,id%2?2:3], ()=>[2,roll(4,5)], ()=>[2,roll(6,9)],
    ()=>[3,roll(3,5)], ()=>[roll(4,6),5], ()=>[roll(3,8),10],
    ()=>[roll(11,14),2], ()=>[doubles[roll(0,3)],2],
    ()=>[2,roll(2,6)], ()=>[3,roll(3,5)],
    ()=>[roll(7,9),5], ()=>[roll(9,10),10]
  ];
  const seen=new Set();
  let k=0;
  for(const [i,p] of tasks.entries()){
    if(p.op!=='×')continue;
    const recipe=recipes[k++];
    for(let n=0;n<100;n++){
      const [x,y]=recipe(), q=arithmetic(x,'×',y,p.blank,roll,p.blank===1?10:100);
      if(y===5 && p.blank===2 && x>=4){
        const fives=Array.from({length:x-1},(_,j)=>(j+1)*5);
        q.hint=fives.join(' → ')+' → ?';
        q.spoken='Licz po pięć. '+fives.join(', ')+'. Dodaj jeszcze pięć.';
      }
      const key=signature(q);
      if(seen.has(key))continue;
      seen.add(key);
      if(!archived.includes(i))tasks[i]={...q,round:p.round};
      break;
    }
    if(seen.size!==k)throw Error('Brakuje różnych przykładów mnożenia.');
  }
  if(k!==recipes.length)throw Error('Sprawdź liczbę mnożeń w zestawie.');
  return tasks;
}
