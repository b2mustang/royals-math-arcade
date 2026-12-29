import test from 'node:test';
import assert from 'node:assert/strict';
import {rng} from '../../dist/quest-shell.mjs';
import {canFinish} from '../../dist/adventure.mjs';
import {round as line} from '../../dist/lantern-game.mjs';
import {recordings} from '../../dist/narration-lines.mjs';
test('all four lights unlock the finale even with assistance',()=>{
  assert.equal(canFinish([0,null,5,4,null]),false);
  assert.equal(canFinish([0,0,0,0,null]),true);
});
test('all 25 deliveries spell the intended word or follow the printed sequence',()=>{
  for(let n=0;n<5;n++) for (let seed=1;seed<=10;seed++) {
    const tasks=line(n,rng(seed));
    assert.equal(tasks.length,5);
    for(const t of tasks){
      const result=t.answer.map(i=>t.options[i]);
      assert.ok(!result.includes(undefined));
      assert.equal(new Set(t.options).size,t.options.length);
      if(t.sequence) {assert.equal(result.length,2);assert.equal(result[0],t.word);}
      else {
        assert.ok(recordings['lantern-line'][t.word]);
        assert.equal(t.whole?result[0]:t.base.replace('___',result[0]),t.word);
      }
    }
  }
});

import {round as cases,remaining} from '../../dist/clues-game.mjs';
test('every parcel needs both pins and removing either leaves two senders',()=>{
  for(let seed=1;seed<=40;seed++) for(const c of cases(0,rng(seed))){
    const pins=c.answer.map(i=>c.notes[i].ids);
    assert.deepEqual(remaining(c.people,pins).map(x=>x.id),[0]);
    for(const pin of pins) assert.equal(remaining(c.people,[pin]).length,2);
    assert.equal(remaining(c.people,[c.notes.find(n=>n.ids.length===3).ids]).length,3);
  }
});

import {round as bells,explanations} from '../../dist/bell-game.mjs';
function checkLevels(round,chapters=1){
  for(let seed=1;seed<=20;seed++) for(let c=0;c<chapters;c++){
    const tasks=round(c,rng(seed));
    assert.equal(tasks.length,5);
    for(const t of tasks){
      assert.ok(t.answer.length);
      assert.equal(new Set(t.answer).size,t.answer.length);
      assert.equal(new Set(t.options).size,t.options.length);
      assert.ok(t.answer.every(i=>t.options[i]!=null));
    }
  }
}
test('bell timeline and final proof require both witnesses',()=>{
  checkLevels(bells,5);
  const proof=bells(4,rng(72))[4];
  assert.deepEqual(explanations(proof,proof.answer).map(p=>p.id),[0]);
  for(const pin of proof.answer) assert.equal(explanations(proof,[pin]).length,2);
});

import {round as applause,key} from '../../dist/applause-game.mjs';
test('every line has three recorded deliveries and each round uses all intents',()=>{
  checkLevels(applause);
  const lines=applause(0,rng(22));
  assert.equal(new Set(lines.map(l=>l.answer[0])).size,3);
  for(const l of lines) l.options.forEach((_,j)=>assert.ok(recordings['pause-for-applause'][key(l.id,j)]));
});

import {round as stage} from '../../dist/stage-game.mjs';
test('stage accepts equivalent verbs and has five repairable opening cues',()=>{
  checkLevels(stage,5);
  const verbs=stage(1,rng(12));
  assert.equal(verbs.filter(t=>t.valid.length===2).length,2);
  for(const t of stage(4,rng(32))) {
    assert.ok(t.valid.includes(t.answer[0]));
    assert.ok(t.cues.every(c=>c[1]));
  }
});

import {round as crates} from '../../dist/crates-game.mjs';
test('crate quantities match and both patterns repeat',()=>{
  for(let seed=0;seed<100;seed++) {
    const tasks=crates(0,rng(seed));
    for(const t of tasks)assert.deepEqual(t.answer.map(i=>t.options[i]),Array(t.answer.length).fill(t.target));
    assert.equal(tasks[1].answer.length,2);
    assert.equal(tasks[2].answer.length,Number(tasks[2].ask.split(' ')[1]));
    for(const [i,n] of [[3,2],[4,3]])tasks[i].row.forEach((x,j)=>assert.equal(x||tasks[i].target,tasks[i].row[j%n]));
  }
});

import {round as charts,point} from '../../dist/atlas-game.mjs';
test('every atlas rotation and both paths to each corner match the compass',()=>{
  checkLevels(charts);
  const north=[[0,-1],[1,0],[0,1],[-1,0]];
  for(let r=0;r<4;r++)for(let i=0;i<4;i++){
    assert.deepEqual(point([i],r),north[(r+i)%4]);
    const j=(i+1)%4;
    assert.deepEqual(point([i,j],r),point([j,i],r));
    assert.ok(point([i,j],r).every(n=>Math.abs(n)===1));
  }
  for(let s=1;s<=100;s++){
    const [first,key,...routes]=charts(0,rng(s));
    assert.equal(first.turn+first.answer[0]+1,4);
    assert.equal(key.target,key.answer[0]);
    for(const t of routes)assert.equal(point(t.answer,t.turn).filter(Boolean).length,t.answer.length);
  }
});
