import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSet, signature, SETS, MAIN, BONUS, SIZE, LIMIT} from '../src/questions.js';

test('1000 complete sets with bounded values and unambiguous answers',()=>{
  assert.equal(SETS,1000);
  assert.equal(LIMIT,1000);
  assert.equal(SIZE,8);
  assert.equal(MAIN,40);
  assert.equal(BONUS,6);
  const knownSets=new Set();
  let previousFirst=signature(makeSet(SETS)[0]);
  for(let id=1;id<=SETS;id++){
    const tasks=makeSet(id);
    assert.deepEqual(tasks,makeSet(id));
    assert.equal(tasks.length,46);
    const keys=tasks.map(signature);
    assert.notEqual(keys[0],previousFirst,'same opening task in consecutive sets');
    previousFirst=keys[0];
    assert.equal(new Set(keys).size,46,'duplicate in set '+id);
    knownSets.add(keys.slice(0,40).join(';'));
    for(const [i,p] of tasks.entries()){
      const where='Set '+id+', task '+(i+1);
      assert.equal(p.round,Math.floor(i/8),where);
      assert.equal(p.choices.length,4,where);
      assert.equal(new Set(p.choices).size,4,where);
      assert(p.hint && p.spoken,where);
      for(const value of [...(p.abc||[]),...p.correct,...p.choices]){
        assert(Number.isInteger(value)&&value>=1&&value<=1000,where);
      }
      for(const v of (p.hint+' '+p.spoken).match(/\d+/g)||[]) assert(Number(v)<=1000,where);
      const answers=p.choices.filter(n=>{
        if(p.d) return n%p.d===0;
        const values=[...p.abc];values[p.blank]=n;
        const [x,y,z]=values;
        return p.op==='+'?z-y===x:p.op==='−'?z+y===x:z/y===x;
      });
      assert.deepEqual(answers,p.correct,where);
      if(p.d){
        assert([2,5,10].includes(p.d),where);
        const count=[24,25,27,30].includes(i)?1:2;
        assert.equal(answers.length,count,where);
      }else{
        assert.equal(answers.length,1,where);
        assert.equal(p.correct[0],p.abc[p.blank],where);
        if(p.op==='×'){
          const [a,b,z]=p.abc;
          assert(z<=100&&p.choices.every(n=>n<=100),where);
          assert(a<=3&&b<=9||b===5&&a<=9||b===10&&a<=10||b===2&&
            ((a>=11&&a<=14)||a%10===0&&a<=50),where);
          if(p.blank===1)assert(z<=15&&p.choices.every(n=>n<=10),where);
          if(i>=16&&i<=18)assert(a===2&&b<=9,where);
        }
        if(p.op==='−'&&p.abc[0]>=100){
          const [x,y]=p.abc;
          assert.equal(x%10+y%10,0,where);
          if(x===1000)assert.equal(y%100,0,where);
          else assert(Math.floor(x/10)%10>=Math.floor(y/10)%10,where);
        }
      }
      if(i===0||i===8||i===16||i===32)assert(Math.max(...p.abc)<=10,where);
      if(i===24)assert(Math.max(...p.choices)<=9,where);
    }
    assert.equal(tasks[39].abc[2],1000);
    assert.deepEqual(tasks.slice(24,32).map(p=>p.d),[2,2,2,5,5,5,10,10]);
  }
  assert.equal(knownSets.size,SETS);
});
test('only valid set numbers',()=>{
  for(const n of [0,1001,-1,1.9,Infinity,NaN,null,'12'])assert.throws(()=>makeSet(n),RangeError);
});
