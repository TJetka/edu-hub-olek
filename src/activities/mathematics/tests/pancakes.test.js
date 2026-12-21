import test from 'node:test';
import assert from 'node:assert/strict';
import {orders, pancakes, newServing, validServing, cafeMove} from '../src/pancakes.js';

test('one tap moves one pancake and tapping it again returns it to the tray',()=>{
  const start=newServing();
  const first=cafeMove(start,'cake',3);
  assert.deepEqual(first.plate,[3]);
  assert.deepEqual(start.plate,[]);
  assert.deepEqual(cafeMove(first,'cake',3),start);
  assert.equal(cafeMove(first,'serve'),first);
  const two=cafeMove(first,'cake',0);
  const three=cafeMove(two,'cake',1);
  assert.equal(cafeMove(three,'serve'),three);
  assert.deepEqual(cafeMove(three,'cake',1),two);
  assert.deepEqual(cafeMove(three,'cake',0).plate,[3,1]);
});

test('each guest accepts exactly the requested number, regardless of which pancakes were picked',()=>{
  assert.equal(orders[0],2);
  assert.deepEqual([...orders].sort(),[1,2,3,4,5]);
  for(const [guest,wanted] of orders.entries()){
    for(let mask=0;mask<2**pancakes.length;mask++){
      const plate=pancakes.filter(id=>mask & (1<<id));
      const order={...newServing(guest),plate};
      assert.ok(validServing(order));
      const result=cafeMove(order,'serve');
      assert.ok(validServing(result));
      assert.equal(result.served,plate.length===wanted);
      if(!result.served){
        assert.equal(cafeMove(result,'another'),order);
        continue;
      }
      assert.equal(cafeMove(result,'cake',2),result);
      assert.deepEqual(cafeMove(result,'another'),newServing((guest+1)%orders.length));
    }
  }
});

test('unexpected save data and invalid taps cannot create extra food or skip a turn',()=>{
  const start=newServing();
  for(const id of [null,5,-1,'1',2.5,undefined])assert.equal(cafeMove(start,'cake',id),start);
  for(const value of [null,{}, {level:1,route:[0],served:false}])assert.equal(validServing(value),false);
  for(const fields of [{guest:-1},{guest:5},{guest:'1'},{plate:null},{plate:[-1]},{plate:[5]},
    {plate:[1,1]},{plate:['1']},{plate:[1.5]},{served:true},{served:'yes'}]){
    assert.equal(validServing({...start,...fields}),false);
  }
});
