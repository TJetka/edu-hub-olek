import test from 'node:test';
import assert from 'node:assert/strict';
import {flights, newFlight, portions, validFlight, routeHint, flightMove} from '../src/pancakes.js';

test('same stations, different order: leftovers, undo, share and advance',()=>{
  const start=newFlight();
  const visit=(s,i)=>flightMove(s,'visit',i);
  assert.equal(flightMove(start,'serve'),start);
  const first=visit(start,0);
  assert.equal(visit(first,0),first);
  const wrong=flightMove(visit(first,1),'serve');
  assert.deepEqual(portions(wrong),{totals:[3,6,7],total:7,share:3,left:1,difference:-1,ready:true});
  assert.equal(flightMove(wrong,'another'),wrong);
  assert.deepEqual(routeHint(wrong),{undo:2,next:1});
  assert.deepEqual(flightMove(wrong,'undo'),first);
  const win=flightMove(visit(visit(start,1),0),'serve');
  assert.deepEqual(portions(win).totals,[3,4,8]);
  assert.equal(flightMove(win,'undo'),win);
  assert.deepEqual(flightMove(win,'another'),newFlight(1));
});

test('every path is safe and the hints recover from every prefix on all five flights',()=>{
  assert.equal(flights.length,5);
  for(const [level,{stops,guests,each}] of flights.entries()){
    let wins=0,misses=0;
    function walk(s){
      assert.ok(validFlight(s));
      const {totals,total,share,left,difference,ready}=portions(s);
      if(stops[s.route.at(-1)]==='×2')assert.ok(totals.at(-2)<=14);
      assert.ok(total>0 && total<=100);
      assert.equal(share*guests+left,total);
      assert.ok(left>=0 && left<guests);
      if(ready){
        if(!difference){
          wins++;
          assert.equal(share,each);assert.equal(left,0);
          const served=flightMove(s,'serve');
          assert.deepEqual(flightMove(served,'another'),newFlight((level+1)%flights.length));
        }else misses++;
      }else{
        for(const i of stops.keys())if(!s.route.includes(i))walk(flightMove(s,'visit',i));
      }
      let state=s;
      for(let k=0;k<=stops.length;k++){
        if(portions(state).ready && !portions(state).difference)break;
        const {undo,next}=routeHint(state);
        for(let i=0;i<undo;i++)state=flightMove(state,'undo');
        state=flightMove(state,'visit',next);
      }
      assert.equal(portions(state).difference,0);
      assert.ok(portions(state).ready);
    }
    walk(newFlight(level));
    assert(wins>0 && misses>0);
  }
});

test('ignore malformed bonus saves and out-of-range or duplicate stops',()=>{
  assert.equal(validFlight(null),false);
  assert.equal(validFlight({}),false);
  for(const value of [{level:-1}, {level:5}, {level:'0'}, {route:[1,1]},
    {route:[0,1,2]}, {route:[-1]}, {route:['1']}, {route:[1.5]}, {served:true}, {served:'yes'}]){
    assert.equal(validFlight({...newFlight(),...value}),false);
  }
});
