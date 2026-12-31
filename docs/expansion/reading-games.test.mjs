import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {round as docks,rhyme} from '../../dist/rhyme-game.mjs';
import {lines} from '../../dist/winch-lines.mjs';
import {round as stream,crossing} from '../../dist/syllable-game.mjs';
import {round as glass,supported} from '../../dist/meaning-game.mjs';
import {round as news,layout} from '../../dist/reporter-game.mjs';
import {round as journeys,assess,sample} from '../../dist/field-guide-game.mjs';
import {recordings} from '../../dist/narration-lines.mjs';
import {trace} from '../../dist/trail-tools.mjs';

test('all harbor calls have pictures, word clips and one rhyming tow',()=>{
  for(const {call,docks:ends} of docks()){
    for(const v of [call,...ends]){
      assert.ok(lines[v]&&existsSync('dist/assets/winch/'+v+'.webp'));
    }
    assert.equal(ends.filter(w=>rhyme(w,call)).length,1);
    assert.ok(ends.some(w=>w[0]===call[0]));
  }
});
test('missing, exact and extra stones agree with the slow syllable track',()=>{
  assert.deepEqual(stream().map(l=>l.parts.length),[1,2,3,2,4]);
  for(const l of stream()){
    for(const i of l.parts)assert.ok(recordings['spring-parts']['part'+i]);
    for(let n=0;n<=5;n++)assert.equal(crossing(l,n).ok,n===l.beats.length);
  }
});
test('short contextual clues must support one meaning',()=>{
  for(const l of glass()){
    assert.equal(supported(l,l.word),false);
    for(const c of l.clues){assert.ok(l.intro.includes(c));assert.ok(supported(l,c))}
  }
});
test('either order for supporting detail photos, no sidebar swaps',()=>{
  for(const l of news()){
    assert.equal(new Set(l.order).size,4);
    assert.equal(layout([0,1,2,3]),-1);
    assert.equal(layout([0,2,1,3]),-1);
    assert.equal(layout([3,1,2,0]),0);
    assert.equal(layout([0,3,1,2]),3);
  }
});
test('25 reachable field trips with evidence checks and five outdated reports',()=>{
  for(let c=0;c<5;c++)for(const l of journeys(c)){
    const path=[l.start],pins=new Set(l.pins);
    for(const n of sample(l).slice(1))assert.ok(trace(path,n));
    assert.equal(assess(l,path,pins).msg,undefined);
    assert.ok(assess(l,path,new Set()).msg);
    if(c===3)assert.match(assess(l,sample({...l,ford:l.old}),pins).msg,/earlier/);
    if(c===4)assert.ok(assess(l,path.filter(n=>n!==l.tree*7+1),pins).msg);
  }
});
