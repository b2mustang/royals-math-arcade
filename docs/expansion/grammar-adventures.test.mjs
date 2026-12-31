import test from 'node:test';
import assert from 'node:assert/strict';
import {round as routes,inspect,target,readGuide} from '../../dist/rewrite-game.mjs';
import {round as scenes,script,error,printed} from '../../dist/quill-game.mjs';
import {recordings} from '../../dist/narration-lines.mjs';

test('all festival signs have distinct stops and reachable patches after moving the strips',()=>{
  for(let c=0;c<5;c++){
    assert.equal(routes(c).length,5);
    for(const l of routes(c)){
      assert.ok(inspect(l,l.rows).why);
      assert.equal(l.route.length,new Set(l.route).size);
      const rows=structuredClone(l.rows);
      rows.sort((a,b)=>l.route.indexOf(a.id)-l.route.indexOf(b.id));
      for(const [i,row] of rows.entries()){
        const want=target(l,row.id);
        for(let part=0;part<3;part++){
          if(row.parts[part]===want[part])continue;
          const bad=inspect(l,rows);
          assert.deepEqual([bad.i,bad.part],[i,part]);
          row.parts[part]=want[part];
        }
      }
      assert.equal(inspect(l,rows).i,rows.length);
      assert.match(readGuide(rows),/^Dot [a-z ]+[.]/);
      assert.doesNotMatch(readGuide(rows),/___|\bit\b|\.\./);
      if(c===1||c===4)assert.match(readGuide(rows),/ and then /);
    }
  }
});

test('all 25 dialogue edits can be performed with the onstage cast and printed verbatim',()=>{
  assert.equal(script.length,25);
  for(let c=0;c<5;c++){
    assert.equal(scenes(c).length,5);
    for(const l of scenes(c)){
      assert.ok(error(l,l.initial));
      assert.equal(error(l,l.answer),'');
      assert.ok(l.cast.includes(l.answer.who));
      if(l.initial.prior==='')assert.ok(l.cast.includes(l.answer.prior));
      assert.ok(printed(l,l.answer).endsWith('“'+script[l.i][1]+'”'));
      for(const key of ['start','end','gap','who','prior','mark']){
        const wrong={...l.answer,[key]:key==='gap'?!l.answer.gap:-1};
        assert.equal(error(l,wrong),key);
      }
      if(l.i>0)assert.equal(l.answer.gap,script[l.i-1][0]!==script[l.i][0]);
      assert.ok(recordings['quill-lines']['line'+l.i][1]>1);
    }
  }
});
test('the two maps have five chapter guides, introductions and endings',()=>{
  for(const id of ['royal-rewrite','quill-crown']){
    assert.deepEqual(Object.keys(recordings[id]),[id,'chapter0','chapter1','chapter2','chapter3','chapter4','ending']);
  }
});
