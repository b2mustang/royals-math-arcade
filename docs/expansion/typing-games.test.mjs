import test from 'node:test';
import assert from 'node:assert/strict';
import {round as perch,accepts} from '../../dist/perch-game.mjs';
import {home,opposite,diff,edit} from '../../dist/type-workshop.mjs';
import {round,lane,bearing,cadence,wordClip} from '../../dist/type-scenes-game.mjs';
import {recordings} from '../../dist/narration-lines.mjs';
import {round as press,proof} from '../../dist/printing-game.mjs';

test('capital freight requires opposite Shift, garden covers every home finger',()=>{
  assert.equal([...'qwertyuiop'].map(home).join(''),'asdffjjkl;');
  for(const id of ['shift-lift','firefly-fingers'])for(const {target,lift} of perch(id)){
    for(const c of target){
      const upper=/[A-Z]/.test(c);
      assert.ok(accepts(c,c,upper?opposite(c):'',lift));
      assert.ok(!accepts(c,'z','',lift));
      if(upper)for(const side of ['','Left','Right'])assert.equal(accepts(c,c,side,lift),side===opposite(c));
    }
  }
});
test('repair keys leave the rest of the sign in place',()=>{
  assert.deepEqual(edit('gate',0,'Backspace'),['gate',0]);
  assert.deepEqual(edit('gate',4,'Delete'),['gate',4]);
  assert.deepEqual(edit('go now',3,'ArrowLeft'),['go now',2]);
  assert.deepEqual(edit('gatte',3,'Delete'),['gate',3]);
  assert.deepEqual(edit('gat',2,'e',3),['gat',2]);
  for(const id of ['backspace-smith','spacebar-skaters','storm-signal','ribbon-loom','echo-telegraph']){
    for(const {start,target} of round(id)){
      let s=start;
      assert.notEqual(diff(s,target),-1);
      for(let n=0;n<40&&s!==target;n++){
        const p=diff(s,target);
        if(s.length>=target.length)[s]=edit(s,p,'Delete');
        else [s]=edit(s,p,target[p]);
      }
      assert.equal(s,target);
    }
  }
});
test('a crack is visible, bearings respond to edits, pace has no minimum speed',()=>{
  assert.match(lane('go  now'),/ks-gap/);
  assert.doesNotMatch(lane('go now'),/ks-gap/);
  assert.equal(bearing('08:45'),84);
  assert.equal(bearing('075'),75);
  assert.equal(cadence([0,6000,12000]),'Even rhythm');
});
test('each word stays inside its recording and the reel covers the whole message',()=>{
  for(const l of round('echo-telegraph')){
    const [s,d]=recordings['echo-telegraph'][l.cue];
    let at=s;
    for(const i of l.target.split(' ').keys()){
      const [start,len]=wordClip(l,i);
      assert.ok(Math.abs(at-start)<.001&&len>.2);
      at=start+len;
    }
    assert.ok(Math.abs(at-s-d)<.001);
  }
});
test('all 25 proof jobs need edits, all final folds need widening',()=>{
  for(let c=0;c<5;c++)for(const l of press(c)){
    assert.ok(proof(l,l.rows,l.width));
    assert.equal(proof(l,l.target,l.width),null);
    if(c===4)assert.match(proof(l,l.target,l.width-1).why,/fold/);
    if(c===3)assert.deepEqual(l.rows.slice().sort(),l.target.slice().sort());
    assert.ok(l.width<=24);
  }
});
