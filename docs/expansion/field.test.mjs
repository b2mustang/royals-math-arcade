import test from 'node:test';
import assert from 'node:assert/strict';
import {rng} from '../../dist/quest-shell.mjs';
import {round as market,inspect} from '../../dist/market-game.mjs';
import {round as archive,misplaced} from '../../dist/archive-game.mjs';
import {recordings} from '../../dist/narration-lines.mjs';

function check(id,round,verify){
  for(let seed=1;seed<=80;seed++){
    const tasks=round(0,rng(seed));
    assert.equal(tasks.length,5);
    for(const [index,l] of tasks.entries()){
      assert.ok(recordings[id][l.cue],id+' '+l.cue);
      verify(l,index);
    }
  }
}
test('market accepts permutations, returns only extras and leaves wanted goods on the cart',()=>{
  check('salve-market',market,l=>{
    for(const requested of l.orders){
      assert.ok(requested.length<=4);
      assert.ok(requested.every(i=>l.stalls.includes(i)));
      assert.ok(inspect(requested,requested.slice().reverse()).ok);
      assert.deepEqual(inspect(requested,requested.slice(1)).missing,[requested[0]]);
      const extra=inspect(requested,[...requested,0]);
      assert.deepEqual(extra.keep,requested);
      assert.deepEqual(extra.extra,[requested.length]);
    }
  });
});
test('archive accepts exactly the supported years, including a three-year window',()=>{
  check('archive-midnight',archive,(l,i)=>{
    assert.notEqual(misplaced(l,l.start),-1);
    const years=l.ranges.map(r=>r[0]);
    assert.equal(misplaced(l,years),-1);
    for(const [j,[a,b]] of l.ranges.entries()){
      assert.ok(l.start[j]>=l.first&&l.start[j]<=l.first+9);
      assert.ok(l.first<=a&&b<=l.first+9);
      for(let y=l.first;y<l.first+10;y++){
        const attempt=years.slice();attempt[j]=y;
        assert.equal(misplaced(l,attempt),y>=a&&y<=b?-1:j);
      }
    }
    if(i===3)assert.equal(l.ranges[1][1]-l.ranges[1][0],2);
    if(i===4)assert.deepEqual(years,[1883,1885,1886]);
  });
});

import {round as laps,matches} from '../../dist/chase-latin-game.mjs';
import {round as seals,fits} from '../../dist/museum-game.mjs';
test('case determines the chaser even after moving a word',()=>{
  check('who-chased-whom',laps,l=>{
    let count=0;
    for(const a of [0,1])for(const b of [0,1])for(const first of [0,1]){
      if(matches(l,[a,b],first)){
        assert.notEqual(a,b);assert.equal([a,b][l.follower],0);count++;
      }
    }
    assert.equal(count,l.first==null?2:1);
  });
});
test('every worn seal retains enough evidence to align the replica',()=>{
  check('museum-mystery',seals,l=>{
    const solutions=[];
    for(let i=0;i<8;i++)for(let j=0;j<3;j++)if(fits(l,i,j))solutions.push([i,j]);
    assert.deepEqual(solutions,[[l.turn,l.row]]);
  });
});

import {round as deliveries,inspect as lanes} from '../../dist/gate-game.mjs';
import {round as builds,problem,model} from '../../dist/invention-game.mjs';

test('the gate requires the right split and the right number on every label',()=>{
  check('one-and-many',deliveries,l=>{
    const two=l.order.length===2;
    if(two)assert.notEqual(l.start,l.order[0]);
    assert.ok(l.order.some((count,i)=>l.labels[i] !== (count>1)));
    if(two)assert.ok(l.order.some((count,i)=>l.labels[i] === (count>1)));
    const solutions=[];
    for(let left=two?1:l.total;left<=(two?l.total-1:l.total);left++){
      for(let mask=0;mask<2**l.order.length;mask++){
        const labels=l.order.map((_,i)=>Boolean(mask&(1<<i)));
        if(lanes(l,left,labels).every(x=>x.number&&x.route))solutions.push([left,labels]);
      }
    }
    assert.deepEqual(solutions,[[l.order[0],l.order.map(n=>n>1)]]);
  });
});
test('each clock can be built with the parts available and a gap stops downstream gears',()=>{
  check('invention-relay',builds,(l,i)=>{
    assert.ok(problem(l,{middle:l.middle,small:false,pendulum:false,gaps:l.start}));
    const solutions=[];
    for(const middle of i===1||i===4?[true,false]:[l.middle])
    for(const small of i===2||i===4?[true,false]:[false])
    for(const pendulum of i>=3?[true,false]:[false])
    for(const a of [0,1,2,3,4])for(const b of middle?[0,1,2,3,4]:[0]){
      const s={middle,small,pendulum,gaps:[a,b]};
      const {teeth,turns}=model(s);
      if(a)assert.ok(turns.slice(1).every(n=>n===0));
      if(b)assert.equal(turns.at(-1),0);
      for(let j=1;j<teeth.length;j++)if(turns[j])assert.equal(turns[j]*teeth[j],-turns[j-1]*teeth[j-1]);
      if(!problem(l,s))solutions.push(s);
    }
    assert.deepEqual(solutions,[{middle:l.target>0,small:Math.abs(l.target)===2,pendulum:i>=3,gaps:[0,0]}]);
  });
});

import {readFileSync,existsSync} from 'node:fs';

test('each field activity has a launch module, cover, welcome and local audio',async()=>{
  const dist=new URL('../../dist/',import.meta.url);
  const arcade=readFileSync(new URL('arcade.mjs',dist),'utf8');
  for(const [id,file] of Object.entries({
    'salve-market':'market','archive-midnight':'archive','who-chased-whom':'chase-latin',
    'museum-mystery':'museum','one-and-many':'gate','invention-relay':'invention'
  })){
    const path='./'+file+'-game.mjs';
    assert.ok(arcade.includes("id:'"+id+"'"));
    assert.ok(arcade.includes("'"+id+"':()=>import('"+path+"')"));
    assert.equal(typeof (await import(new URL(path,dist))).launchQuest,'function');
    assert.ok(existsSync(new URL('assets/covers/'+id+'.webp',dist)));
    assert.ok(existsSync(new URL('assets/audio/voices/'+id+'.mp3',dist)));
    assert.ok(recordings[id][id]);
  }
});
