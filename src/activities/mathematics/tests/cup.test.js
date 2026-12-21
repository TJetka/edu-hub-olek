import test from 'node:test';
import assert from 'node:assert/strict';
import {arenas,cupPuzzle,cupAction,cupDone,newCup,tryMove,validCup} from '../src/cup.js';

test('cup puzzles have reachable goals and each first pass can lead to a goal',()=>{
  for(let seed=0;seed<24;seed++){
    const goal=cupPuzzle('goal',seed);
    assert.equal(new Set(goal.shirts).size,4);
    for(const n of goal.shirts)assert.ok(goal.shirts.some(m=>m!==n && m+n===goal.target));
    const {length,pieces}=cupPuzzle('bridge',seed);
    assert.equal(pieces.includes(length),false);
    const counts=[1];
    for(let i=1;i<=length;i++)counts[i]=pieces.reduce((n,x)=>n+(counts[i-x]||0),0);
    assert.ok(counts[length]>=2);
    const {path,dice}=cupPuzzle('orbit',seed);
    for(const [i,options] of dice.entries()){
      assert.equal(new Set(options).size,3);
      assert.ok(options.every(n=>n>=1 && n<=6));
      assert.ok(options.includes(Math.abs(path[i]-path[i+1])));
      for(const roll of options){
        const tile=path[i]+Math.sign(path[i+1]-path[i])*roll;
        assert.ok(tile>=1&&tile<=12);
      }
    }
    for(const kind of ['robot','shield']){
      const {sums,values,sockets}=cupPuzzle(kind,seed);
      assert.equal(new Set(values).size,3);
      assert.deepEqual([...values].sort(),[...sockets].sort());
      sums.forEach((s,i)=>{
        const [,a,op,b]=s.match(/^(\d+)([+−×])(\d+)$/);
        assert.equal(values[i],op==='+'?Number(a)+Number(b):op==='×'?a*b:a-b);
        assert.ok(values[i]>0 && values[i]<20);
      });
    }
  }
});

test('wrong choices give a reason and preserve useful work, including a bridge that needs undo',()=>{
  for(const [kind,moves,id,detail] of [
    ['goal',[0],1,'4 + 7 = 11'], ['bridge',[4,3],2,''], ['orbit',[],3,'2 + 3 = 5'],
    ['robot',[0],3,'3+4 ≠ 5'], ['shield',[],2,'2×2 = 4']
  ]){
    const step=tryMove(kind,cupPuzzle(kind,0),moves,id);
    assert.deepEqual(step.moves,moves);
    assert.ok(step.error.text);
    assert.equal(step.error.detail,detail);
  }
  const p=cupPuzzle('bridge',0);
  assert.deepEqual(tryMove('bridge',p,[4,3],-1).moves,[4]);
  assert.ok(cupDone('bridge',p,tryMove('bridge',p,[4],4).moves));
});

test('switch between arenas, resume a partial wire, earn each medal and change the puzzles on replay',()=>{
  let cup=newCup();
  function act(action,id){
    cup=cupAction(cup,action,id).cup;
    assert.ok(validCup(JSON.parse(JSON.stringify(cup))),action+' '+id);
  }
  function play(...moves){for(const id of moves)act('move',id)}
  act('board',3);play(5);
  act('board',0);play(0,2);
  assert.equal(cup.stages[0].medal,false);
  play(4);act('advance');
  assert.equal(cup.at,1);
  play(3,3,2);act('advance');
  play(4,5);act('advance');
  assert.equal(cup.at,3);assert.deepEqual(cup.stages[3].moves,[5]);
  play(0,1,3,2,4);act('advance');
  play(0,1,2);
  assert.ok(cup.stages.every(s=>s.medal));
  act('rematch');assert.ok(cup.stages[4].medal);
  assert.notDeepEqual(cupPuzzle('shield',cup.stages[4].seed),cupPuzzle('shield',0));
  act('board',0);act('advance');
  assert.equal(cup.at,5);
  act('newCup');assert.deepEqual(cup,newCup(2));
});

test('damaged saves cannot create moves, inject markup, or skip the trophy requirements',()=>{
  for(const raw of [null,{},[],{...newCup(),at:5},{...newCup(),round:1.5}])assert.equal(validCup(raw),false);
  for(const [i,moves] of [[0,[0,1,4]],[1,[4,4,4]],[2,[6]],[3,[0,1]],[4,['<img>']]]){
    const cup=newCup();
    cup.stages[i].moves=moves;
    assert.equal(validCup(cup),false);
  }
});
