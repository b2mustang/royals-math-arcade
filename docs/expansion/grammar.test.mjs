import {round as trips,fault,verb} from '../../dist/tense-game.mjs';
import {round as orders,order,sentence} from '../../dist/cafe-game.mjs';
import {round as bridges,link} from '../../dist/hinge-game.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {round as jobs,proof} from '../../dist/heist-game.mjs';
import {round as performances,beat} from '../../dist/march-game.mjs';
import {round as cues,evaluateCue} from '../../dist/spotlight-game.mjs';
import {recordings} from '../../dist/narration-lines.mjs';

test('the press accepts exactly one reachable setting per job',()=>{
  const outputs=[];
  for(const l of jobs()){
    let count=0;
    for(let i=-1;i<(l.out>=0?l.letters.length:0);i++){
      for(const extra of l.add?[false,true]:[false]){
        const word=proof(l,i,-1,extra);
        for(let mark=-1;mark<=word.length;mark++){
          if(mark===0||proof(l,i,mark,extra)!==l.answer)continue;
          assert.deepEqual([i,mark,extra],[l.out,l.seal,l.add]);
          outputs.push(l.answer);count++;
        }
      }
    }
    assert.equal(count,1);
  }
  assert.deepEqual(outputs,['don’t','I’m','fox’s','hats','dogs’']);
});

test('the subject controls the crank even across intervening phrases',()=>{
  const results=[];
  for(const l of performances()){
    for(let i=0;i<=3;i++)for(const many of [false,true]){
      const b=beat(l,i,many);
      if(b.inStep&&b.rightCount)results.push(b.subject+l.aside+' '+b.verb+' '+l.end+'.');
    }
  }
  assert.deepEqual(results,['The drummer plays a beat.','The drummers march in step.','The dancer is ready.',
    'The singers beside the flags sing along.','The leader with two drums has a crown.']);
});

test('a name and its beam must agree, both actors must bow and the prop can be the referent',()=>{
  const scenes=cues();
  assert.deepEqual(scenes.map(l=>l.aim.map(i=>l.cast[i])),[['Leo'],['Leo','Marigold'],['Fennel'],['ball'],['Leo']]);
  for(const l of scenes){
    let wins=0;
    for(let mask=0;mask<8;mask++)for(const name of l.unclear?[null,0,1,2]:[null]){
      const lights=new Set([0,1,2].filter(i=>mask&(1<<i)));
      if(evaluateCue(l,lights,name)==='ready')wins++;
    }
    assert.equal(wins,1);
    if(l.unclear)assert.equal(evaluateCue(l,new Set(l.aim),null),'ambiguous');
  }
});

test('each lesson has a recorded introduction and five distinct guides',()=>{
  for(const [id,lessons] of [['apostrophe-heist',jobs()],['many-crowns',performances()],['pronoun-hide',cues()],
    ['tense-tracks',trips()],['comma-cafe',orders()],['conjunction-crossing',bridges()]]){
    assert.equal(lessons.length,5);
    assert.deepEqual(Object.keys(recordings[id]),[id,...lessons.map(l=>l.cue)]);
    let end=0;
    for(const [start,duration] of Object.values(recordings[id])){
      assert.ok(start>=end&&duration>1);
      end=start+duration;
    }
  }
});
test('each parade requires a change to the lineup and the crank can sometimes stay put',()=>{
  const rounds=performances();
  assert.ok(rounds.every(l=>l.startingCast.length!==l.goal));
  assert.ok(rounds.some(l=>l.startingCast.length>l.goal));
  assert.deepEqual(rounds.map(l=>beat(l,l.goal,l.startingPlural).inStep),[false,true,true,false,false]);
});

test('one station and one repair per car produce the intended trip',()=>{
  const wins=[];
  for(const l of trips()){
    assert.equal(fault(l,l.start,l.settings),'station');
    for(let day=0;day<3;day++)for(let n=0;n<4**l.cars.length;n++){
      const bits=l.cars.map((_,i)=>(n>>(2*i))&3);
      if(fault(l,day,bits)===-1)wins.push(l.cars.map((c,i)=>verb(c,bits[i])).join(' / '));
    }
  }
  assert.deepEqual(wins,['waved','wear / play','will take / will wave','found / wore','took / threw / played']);
});

test('both list styles work and names in direct address require all surrounding commas',()=>{
  const served=[];
  for(const l of orders()){
    for(let n=0;n<2**(l.words.length-1);n++){
      const marks=new Set(l.words.map((_,i)=>i).filter(i=>n&(1<<i)));
      const r=order(l,marks);
      if(!r.done)continue;
      assert.equal(r.groups.length,l.food.length);
      assert.equal(r.addressed,l.guest!==null);
      served.push(sentence(l,marks));
    }
  }
  assert.deepEqual(served,['Bring apples, buns and milk.','Bring apples, buns, and milk.','Leo, pass the pie.',
    'Tea, cake and jam for Dot.','Tea, cake, and jam for Dot.','Save a bun, Dot, for Leo.',
    'Leo, bring bread, jam and milk.','Leo, bring bread, jam, and milk.']);
});

test('both the opening event and the relation have to match the bridge brief',()=>{
  const sentences=[];
  for(const l of bridges()){
    for(const swap of [false,true])for(let j=0;j<3;j++){
      const v=link(l,swap,j);
      if(v.connected&&v.direction)sentences.push(v.text);
    }
  }
  assert.deepEqual(sentences,['The sun came out, so the snow melted.','The grass grew because the rain fell.',
    'The parade went on although it rained.','The crew fixed the bridge, so the cart crossed.',
    'The boat kept sailing although the wind blew hard.']);
});
