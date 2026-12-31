import test from 'node:test';
import assert from 'node:assert/strict';
import {rng} from '../../dist/quest-shell.mjs';
import {round as cases,solve} from '../../dist/clues-game.mjs';
import {round as scripts,checkPerformance} from '../../dist/applause-game.mjs';
import {round as maps,sailRoute,point} from '../../dist/atlas-game.mjs';
import {makeRound} from '../../dist/questions.mjs';
import {fraction,scaleFor,height,anchored} from '../../dist/math-trips-game.mjs';

test('precisely four evidence threads connect the two relevant notes to all consistent senders',()=>{
  for(let n=0;n<40;n++)for(const l of cases(0,rng(n))){
    const links=l.notes.map(t=>new Set(t.ids.length===2?t.ids:[]));
    assert.equal(solve(l,links).winner.id,0);
    for(const line of links)for(let id=0;id<3;id++){
      const had=line.delete(id);
      if(!had)line.add(id);
      assert.ok(solve(l,links).msg);
      if(had)line.add(id);else line.delete(id);
    }
  }
});
test('word order, voice and beat are all required for a performance',()=>{
  for(const l of scripts(0,rng(31))){
    const words=l.line.split(' ');
    for(let a=0;a<3;a++)for(let b=0;b<3;b++){
      assert.equal(checkPerformance(l,words,a,b)==='',a===b&&a===l.answer[0]);
      assert.ok(checkPerformance(l,words.slice().reverse(),a,b));
    }
  }
});
test('physical routes include both orders, rotated maps and no row wrapping',()=>{
  for(let n=0;n<100;n++)for(const l of maps(0,rng(n)).slice(2)){
    for(const order of [l.answer,l.answer.slice().reverse()]){
      const path=[4];
      for(const d of order)path.push(path.at(-1)+[-3,1,3,-1][(d+l.turn)%4]);
      assert.deepEqual(sailRoute(path,l.turn),order);
      assert.deepEqual(point(order,l.turn),point(l.answer,l.turn));
    }
  }
  for(const pair of [[2,3],[3,2],[6,5],[4,8]])assert.deepEqual(sailRoute(pair,0),[-1]);
});
test('all three math scenes preserve the original generator answers within playable ranges',()=>{
  for(let run=0;run<100;run++){
    for(const q of makeRound('treasure-trail')){
      const {need,total}=fraction(q.model);
      assert.ok(need>0&&need<=total&&total<=24);
      assert.equal(q.model.op==='split'?String(need):need+'/'+total,q.answer);
    }
    for(const q of makeRound('ratio-rush')){
      const {need,max}=scaleFor(q.model);
      assert.equal(String(need),q.answer);
      assert.ok(need>=1&&need<=max);
    }
    for(const q of makeRound('function-summit')){
      const m=q.model,y=height(m,m.x);
      assert.equal(String(m.op==='vertex'?m.x:y),q.answer);
      assert.ok(y>=-10&&y<=60);
      assert.ok(anchored(m,m.x,y));
      assert.ok(!anchored(m,m.x,y-1));
      assert.ok(!anchored(m,m.x+1,height(m,m.x+1)));
    }
  }
  assert.ok(anchored({op:'square',x:2,b:9},2,-5));
});

import {insert} from '../../dist/piece-rack.mjs';
import {round as crates} from '../../dist/crates-game.mjs';
import {round as night,observation,strips} from '../../dist/bell-game.mjs';
import {round as train,cargoPlan} from '../../dist/lantern-game.mjs';
import {round as stage,buildSet,findCue} from '../../dist/stage-game.mjs';
test('slot moves keep each physical piece unique, even with repeated species',()=>{
  const slots=[null,null,null];
  for(const [id,to] of [[1,0],[2,1],[1,1],[0,2]])insert(slots,id,to);
  assert.deepEqual(slots,[2,1,0]);
  for(let seed=1;seed<=40;seed++)for(const l of crates(0,rng(seed))){
    const bin=Array(l.answer.length).fill(null);
    l.answer.forEach((id,i)=>insert(bin,id,i));
    assert.ok(bin.every(i=>l.options[i]===l.target));
  }
});
test('25 rebuilt labels and orders, all valid stage arrangements and every witness pin',()=>{
  for(let c=0;c<5;c++)for(let seed=0;seed<20;seed++){
    for(const l of train(c,rng(seed))){
      const {items,answer}=cargoPlan(l);
      assert.equal(new Set(answer).size,answer.length);
      assert.equal(answer.map(i=>items[i]).join(''),l.sequence?l.answer.map(i=>l.options[i]).join(''):l.word);
    }
    if(c!==3)for(const l of stage(c,rng(seed))){
      const {scripts,items,answer,titles}=buildSet(l);
      assert.equal(answer.length,titles.length);
      assert.equal(findCue(scripts,answer.map(n=>items[n])),l.answer[0]);
      for(const j of l.valid){
        assert.equal(findCue(scripts,scripts[j]),j);
        assert.equal(new Set(scripts[j]).size,titles.length);
      }
    }
    for(const [i,l] of night(c,rng(seed)).entries()){
      const {at,part,witness,quote}=observation(c,i);
      assert.ok(strips[witness][part]?.startsWith(quote),l.ask);
      assert.ok(at>=0&&at<=(c===2?5:6));
    }
  }
});
