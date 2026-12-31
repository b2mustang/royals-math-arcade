import test from 'node:test';
import assert from 'node:assert/strict';
import {round as orders,execute} from '../../dist/conveyor-game.mjs';
import {round as flights,fly} from '../../dist/tunnel-game.mjs';
import {round as workshop,inspect} from '../../dist/automaton-game.mjs';

test('conveyor insertion, removal and replacement operate on the latest indices',()=>{
  const list=[1,2,0];
  assert.deepEqual(execute(list,['Insert',1,0]),[1,0,2,0]);
  assert.deepEqual(execute(list,['Insert',3,2]),[1,2,0,2]);
  assert.equal(execute(list,['Remove',3]),null);
  assert.equal(execute(list,['Replace',-1,0]),null);
  assert.deepEqual(list,[1,2,0]);
  assert.deepEqual(orders().map(l=>l.target),[[0,1,2],[1,0,2,0],[0,2,0],[1,2,1,2],[0,1,1,2]]);
  for(const l of orders()){
    assert.deepEqual(l.plan.reduce(execute,l.start),l.target);
    assert.notDeepEqual(l.start,l.target);
  }
});
test('wind trials stop at the first bad rule, both final gust patterns share a controller',()=>{
  for(const l of flights()){
    assert.equal(l.tracks.length,l.k===4?2:1);
    if(l.k===4){
      const untested=l.goal.map(r=>r.slice());untested[0]=[0,1];
      assert.equal(fly(l.tracks[0],untested).at(-1).error,'');
      assert.equal(fly(l.tracks[1],untested).at(-1).error,'short');
    }
    for(const track of l.tracks){
      const ok=fly(track,l.goal);
      assert.equal(ok.length,track.length+1);
      assert.equal(ok.at(-1).error,'');
      for(const g of new Set(track.map(t=>t.g))){
        const hit=track.findIndex(t=>t.g===g);
        for(const param of [0,1]){
          const other=l.goal.map(r=>r.slice());
          other[g+1][param]+=other[g+1][param]>0?-1:1;
          const miss=fly(track,other);
          assert.equal(miss.length,hit+2);
          assert.ok(miss.at(-1).error);
        }
      }
    }
  }
});
test('each workshop starts with a broken path and repairs preserve previous transitions',()=>{
  for(let c=0;c<5;c++)for(const l of workshop(c)){
    const wires=l.wires.slice();
    let state=0,repairs=0;
    assert.equal(l.track.filter(t=>t.to===5).length,Number(c>=2));
    assert.equal(l.track.filter(t=>t.event==='Empty').length,1);
    for(const [i,t] of l.track.entries()){
      assert.equal(t.from,state);
      if(inspect(l,wires,i)){
        if(c===3)assert.match(inspect(l,wires,i),/loops/);
        repairs++;
        wires[i]=t.to;
      }
      assert.equal(inspect(l,wires,i),null);
      state=wires[i];
    }
    assert.equal(state,0);
    assert.ok(repairs>0);
    if(c===4)assert.equal(repairs,l.track.length);
  }
});
