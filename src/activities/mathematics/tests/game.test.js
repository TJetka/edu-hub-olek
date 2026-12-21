import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import test from 'node:test';

const html=readFileSync(new URL('../docs/index.html',import.meta.url),'utf8');
const js=html.split('<script>')[1].split('</script>')[0];

function game(storage=new Map()){
  const listeners={},nodes={};
  const document={
    addEventListener:(name,fn)=>{listeners[name]=fn},
    getElementById:id=>nodes[id]??={addEventListener(){},innerHTML:'',hidden:true,querySelector:()=>({focus(){}})},
    body:{classList:{toggle(){}}},fonts:{ready:{then(){}}}
  };
  const ctx=vm.createContext({document,location:{protocol:'https:'},window:{addEventListener(){},scrollTo(){}},
    localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},
    matchMedia:()=>({matches:true}),requestAnimationFrame(){},setTimeout(){},clearTimeout(){}});
  const run=code=>vm.runInContext(code,ctx);
  run(js);
  run('audioOn=false');
  function click(a,k){listeners.click({target:{closest:()=>({dataset:{a,k}})}})}
  function finish(mistakes){
    let lessons=0,steps=0;
    while(!run('finished()')){
      assert(++steps<100);
      if(run('screen')==='rest'){click('fly');continue}
      if(run('screen')==='lesson'){click('teach');lessons++;continue}
      assert.equal(run('screen'),'game');
      assert(!nodes.app.innerHTML.includes('undefined'));
      for(let n=0;n<Math.min(2,mistakes+1);n++){
        const good=n>=mistakes;
        run('var p=problem(),c=S.current');
        const options=good?run('p.correct'):run('c.choices.filter(x=>!p.correct.includes(x)&&!c.errors.includes(x)).slice(0,p.correct.length)');
        for(const v of options)run('choose(c.choices.indexOf('+v+'))');
        if(options.length===2)click('check');
      }
      assert.equal(run('S.current.outcome'),mistakes===2?'no':'yes');
      click('next');
    }
    assert.equal(run('screen'),'end');
    assert.equal(run('score()'),mistakes===0?run('S.order.length'):0);
    assert(!run('report()').includes('undefined'));
    return lessons;
  }
  return {run,finish,click,nodes};
}

test('standalone document loads and offers numbered sets',()=>{
  assert(!html.match(/<script[^>]+src=|<link[^>]+stylesheet|<iframe/i));
  const g=game();
  assert(g.nodes.app.innerHTML.includes('Zestaw 1'));
  g.click('info');g.click('sets');
  g.run("$('setNumber').value='1001'");g.click('selectedSet');
  assert(g.run("$('setError').textContent").includes('1000'));
  g.run("$('setNumber').value='84'");g.click('selectedSet');
  assert.equal(g.run('selectedId'),84);
  assert.equal(g.run('screen'),'home');
  assert(g.nodes.app.innerHTML.includes('Zestaw 84'));
  g.click('start');
  assert.equal(g.run('S.setId'),84);
  assert.equal(g.run('screen'),'game');
  g.click('hint');g.click('pause');g.click('info');g.click('sets');
  g.run("$('setNumber').value='85'");g.click('selectedSet');
  assert.equal(g.run('selectedId'),85);
  g.click('start');
  assert.equal(g.run('S.setId'),85);
  g.click('home');g.click('sets');g.click('recent',84);
  assert(g.nodes.app.innerHTML.includes('GRAM DALEJ'));
  g.click('go');assert(g.run('S.current.hint'));
});

test('scoring, lessons, saved session, bonus, retry and next test',()=>{
  for(let misses=0;misses<=2;misses++){
    const storage=new Map();
    const g=game(storage);
    g.click('start');
    const before=g.run('JSON.stringify(S.current.choices)');
    const h=game(storage);
    h.click('go');
    assert.equal(h.run('JSON.stringify(S.current.choices)'),before);
    assert.equal(h.finish(misses),12);
    assert.equal(h.run('pastTests().length'),1);
    assert.equal(h.run('pastTests()[0].solo'),misses?0:40);
    if(misses){h.click('review');assert.equal(h.finish(0),0);h.click('summary')}
    h.click('extra');assert.equal(h.finish(misses),0);h.click('summary');
    assert.equal(h.run('pastTests().length'),1);
    h.click('home');assert(h.nodes.app.innerHTML.includes('Zestaw 2'));
    h.click('start');assert.equal(h.run('S.setId'),2);
    assert.equal(h.run('S.records.length'),0);
  }
});
test('last set wraps to 1, history capped at 20, no legacy questions',()=>{
  const g=game(new Map([['kosmiczne.milo.4',JSON.stringify({order:[1,2],index:0})]]));
  assert.equal(g.run('S'),null);
  g.run("start('main',1000)");
  g.finish(0);
  g.run('for(let n=0;n<22;n++)rememberScore()');
  assert.equal(g.run('pastTests().length'),20);
  g.click('home');g.click('start');
  assert.equal(g.run('S.setId'),1);
});

test('resume in bonus mode, reject a damaged local save without losing history',()=>{
  const storage=new Map();
  const g=game(storage);
  g.click('start');g.finish(0);g.click('extra');
  const h=game(storage);
  h.click('go');
  assert.equal(h.run('S.mode'),'extra');
  h.run('S.current.choices[0]=1001;saved()');
  const reset=game(storage);
  assert.equal(reset.run('S'),null);
  assert.equal(reset.run('pastTests().length'),1);
});

test('pick a random or exact set without starting it or losing another session',()=>{
  const storage=new Map(),g=game(storage);
  g.run('pickSet(1000)');
  assert.equal(g.run('selectedId'),1000);
  for(let i=0;i<50;i++){
    const prev=g.run('selectedId');
    g.click('random');
    assert(g.run('validId(selectedId)'));
    assert.notEqual(g.run('selectedId'),prev);
    assert.equal(g.run('screen'),'home');
  }
  g.run('Math.random=()=>0');g.click('random');
  assert.equal(g.run('selectedId'),1);
  g.run('Math.random=()=>0.999999');g.click('random');
  assert.equal(g.run('selectedId'),1000);
  const h=game(storage);
  assert.equal(h.run('selectedId'),1000);
  h.click('sets');h.run("$('setNumber').value=0");h.click('selectedSet');
  assert.equal(h.run('selectedId'),1000);
  h.click('close');h.click('start');
  assert.equal(h.run('S.setId'),1000);
});
test('all planets use exactly the matching eight tasks including divisor lessons and have separate results',()=>{
  const storage=new Map();
  let g=game(storage);
  g.run('pickSet(417)');g.click('start');
  const tasks=g.run('JSON.stringify(pool)');
  g.run('choose(S.current.choices.indexOf(problem().correct[0]))');g.click('next');
  const snapshot=g.run('JSON.stringify(S)');
  g.click('pause');g.click('home');
  for(let i=0;i<5;i++){
    g.click('planet',i);
    assert.equal(g.run('S.mode'),'planet');
    assert.equal(g.run('S.setId'),417);
    assert.deepEqual(JSON.parse(g.run('JSON.stringify(S.order)')),JSON.parse(snapshot).order.slice(8*i,8*i+8));
    assert.equal(g.run('JSON.stringify(pool)'),tasks);
    const lessons=g.finish(i===2?1:0);
    assert.equal(lessons,i===3?12:0);
    assert(!g.nodes.app.innerHTML.includes('Dogrywka'));
    assert.equal(g.run('pastTests().length'),0);
    if(i===2){
      g.click('review');g.finish(0);g.click('summary');
      assert.equal(g.run('S.mode'),'planet');
      assert.equal(g.run('score()'),0);
    }
    g.click('home');
    assert.equal(g.run('JSON.stringify(S)'),snapshot);
    assert.equal(g.run('selectedId'),417);
  }
  g=game(storage);
  assert.equal(g.run('JSON.stringify(S)'),snapshot);
  g.click('go');g.finish(0);
  assert.equal(g.run('pastTests()[0].solo'),40);
  g.click('home');assert.equal(g.run('selectedId'),418);
  g.run('pickSet(417)');g.click('planet',2);
  assert.equal(g.run('S.index'),0);
  g.finish(2);g.click('replay');assert.equal(g.run('S.index'),0);
  assert.equal(g.run('pastTests().length'),1);
  g.click('home');g.click('last');
  assert.equal(g.run('score()'),40);
});
test('independent practice sessions resume after switching sets and reloading',()=>{
  const storage=new Map(),g=game(storage);
  g.click('planet',2);
  g.run('choose(S.current.choices.indexOf(problem().correct[0]))');
  g.click('next');g.click('hint');g.click('home');
  g.click('planet',3);g.click('teach');g.click('home');
  g.run('pickSet(80)');g.click('planet',2);
  assert.equal(g.run('S.index'),0);
  const h=game(storage);
  h.run('pickSet(1)');h.click('planet',3);
  assert.equal(h.run('S.part'),1);h.click('home');
  h.click('planet',2);
  assert.equal(h.run('S.index'),1);assert(h.run('S.current.hint'));
  assert.equal(h.run('S.order[1]'),17);
});
test('play 10, 5, 2 without changing question IDs, including full-mission saves before the lesson',()=>{
  const storage=new Map(),g=game(storage);
  g.click('start');
  const expected=[30,31,27,28,29,24,25,26];
  assert.deepEqual(JSON.parse(g.run('JSON.stringify(S.order.slice(24,32))')),expected);
  g.run('S.order=Array.from({length:40},(_,i)=>i);saved()');
  const h=game(storage);
  assert.deepEqual(JSON.parse(h.run('JSON.stringify(S.order.slice(24,32))')),expected);
  h.click('planet',3);
  assert.equal(h.run('S.order.map(i=>pool[i].d).join()'),'10,10,5,5,5,2,2,2');
  h.finish(0);
  assert.equal(h.run('S.lessons.join()'),'10,5,2');
  assert.deepEqual(JSON.parse(h.run('JSON.stringify(S.records.map(r=>r.i))')),expected);
});
test('resume an older divisibility attempt without reassigning answers or selected options',()=>{
  const storage=new Map(),g=game(storage);
  g.click('planet',3);
  g.run('S.order=Array.from({length:8},(_,i)=>24+i);S.lessons=[2];go()');
  for(let i=0;i<2;i++){
    g.run('choose(S.current.choices.indexOf(problem().correct[0]))');g.click('next');
  }
  g.click('pick',1);
  const before=g.run('JSON.stringify(S)');
  const h=game(storage);
  h.click('planet',3);
  assert.equal(h.run('JSON.stringify(S)'),before);
  h.run('S.order[3]=30;saved()');
  assert.equal(h.run('readSlot(1,3)'),null);
});
test('pack full groups, explore every remainder, resume and return to an unscored example',()=>{
  for(const [d,base] of [[10,20],[5,15],[2,8]]){
    const storage=new Map(),g=game(storage);
    g.click('planet',3);
    g.run('S.index=S.order.findIndex(i=>pool[i].d==='+d+');S.records=S.order.slice(0,S.index).map(i=>({i,first:true}));go()');
    assert.match(g.nodes.app.innerHTML,new RegExp('Pakuj po '+d));
    g.click('teach');
    assert.match(g.run('narration'),/pełne paczki po .*bez reszty/);
    g.click('teach');g.click('adjust',-1);
    const h=game(storage);
    h.click('planet',3);
    for(let i=0;i<=d;i++){
      const body=h.nodes.app.innerHTML;
      assert.equal((body.match(/class="pod full"/g)||[]).length,Math.floor((base+i)/d));
      assert.equal((body.match(/class="empty"/g)||[]).length,(d-i)%d);
      assert(body.includes('Liczba '+(base+i)+(i%d?' nie jest':' jest')+' podzielna przez '+d+'.'));
      assert.equal(h.run('score()'),h.run('S.index'));
      h.click('adjust',1);
    }
    h.click('teach');
    assert.match(h.run('narration'),/ostatnią cyfrę/);
    assert.equal((h.nodes.app.innerHTML.match(/class="pod full"/g)||[]).length,10/d);
    h.click('back');assert.equal(h.run('S.extraStars'),d);
    h.click('teach');h.click('teach');
    assert.equal(h.run('S.extraStars'),undefined);
    assert.match(h.nodes.app.innerHTML,/1 liczbę/);
    h.run('choose(S.current.choices.findIndex(n=>!problem().correct.includes(n)))');
    assert.match(h.nodes.app.innerHTML,/bez reszty/);
    assert.equal((h.nodes.app.innerHTML.match(/<u>/g)||[]).length,4);
  }
});
test('the café resumes one plate without altering the old route, mission, planet or history',()=>{
  const storage=new Map(),g=game(storage);
  g.click('start');g.click('hint');g.click('home');
  g.click('planet',3);g.click('teach');g.click('home');
  storage.set('kosmiczne.nalesniki-v1',JSON.stringify({level:3,route:[1,2],served:false}));
  const before=[...storage];
  g.click('pancakes');
  assert.match(g.run('narration'),/Poproszę dwa naleśniki/);
  assert.equal((g.nodes.app.innerHTML.match(/class="cake-outline"/g)||[]).length,2);
  g.click('cake',4);g.click('home');
  const h=game(storage);
  h.click('pancakes');
  assert.equal(h.run('serving.plate.join()'),'4');
  h.click('serve');
  assert.match(h.nodes.app.innerHTML,/Dołóż 1 naleśnik/);
  h.click('cake',1);h.click('cake',2);h.click('serve');
  assert.match(h.nodes.app.innerHTML,/Zdejmij 1 naleśnik/);
  h.click('cake',2);h.click('serve');
  assert.match(h.nodes.app.innerHTML,/Mniam!/);
  h.click('another');assert.equal(h.run('serving.guest'),1);
  const cafeKey=h.run('cafeKey');
  assert.deepEqual([...storage].filter(([key])=>key!==cafeKey),before);
  storage.set(cafeKey,JSON.stringify({guest:0,plate:['<img>'],served:false}));
  h.click('home');h.click('pancakes');
  assert.equal(h.run('serving.plate.length'),0);
  assert.doesNotMatch(h.nodes.app.innerHTML,/<img>/);
  h.click('home');h.click('go');assert.equal(h.run('S.current.hint'),true);
});
test('the cup resumes a pass, preserves the café and main test and ignores a corrupted board',()=>{
  const storage=new Map(),g=game(storage);
  g.click('start');g.click('hint');g.click('home');
  g.click('pancakes');g.click('cake',2);g.click('home');
  const before=[...storage];
  g.click('cup');g.click('move',0);g.click('cupHelp');
  assert.match(g.run('narration'),/Do 10 brakuje 6/);
  const h=game(storage);
  h.click('cup');
  assert.equal(h.run('tournament.stages[0].moves.join()'),'0');
  h.click('move',1);
  assert.match(h.run('narration'),/4 plus 7.*11/);
  h.click('move',2);h.click('move',5);
  assert.match(h.nodes.app.innerHTML,/Gooool!/);
  const cupKey=h.run('cupKey');
  assert.deepEqual([...storage].filter(([key])=>key!==cupKey),before);
  const broken=JSON.parse(storage.get(cupKey));
  broken.stages[0].moves=['<img>'];
  storage.set(cupKey,JSON.stringify(broken));
  h.click('home');h.click('cup');
  assert.equal(h.run('tournament.stages[0].moves.length'),0);
  assert.doesNotMatch(h.nodes.app.innerHTML,/<img>|undefined|NaN/);
  h.click('home');h.click('go');assert.equal(h.run('S.current.hint'),true);
});
test('v1 results and attempts are retained, upcoming multiplications are updated',()=>{
  const storage=new Map(),g=game(storage);
  const prior='kosmiczne.milo-1000-v1';
  const original=g.run('originalSet(42)');
  const old={setId:42,mode:'main',index:21,order:Array.from({length:40},(_,i)=>i),main:null,lessons:[],part:0,
    rest:false,records:Array.from({length:21},(_,i)=>({i,first:false,correct:false,hint:false,miss:original[i].choices[1]})),
    current:{choices:original[21].choices,hint:false,chosen:[],errors:[],outcome:''}};
  storage.set(prior,JSON.stringify(old));
  storage.set(prior+'.history',JSON.stringify([{id:29,solo:37,results:[8,8,7,8,6],date:12345678}]));
  storage.delete(g.run("key+'.selected'"));
  const h=game(storage);
  assert.equal(h.run('S.index'),21);assert.equal(h.run('pastTests()[0].id'),29);
  assert.equal(h.run('JSON.stringify(pool[20])'),JSON.stringify(original[20]));
  h.click('go');assert(h.run('problem().abc[2]<=100'));
  assert(h.run('S.current.choices.every(n=>n<=100)'));
});
