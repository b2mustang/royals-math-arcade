import assert from 'node:assert/strict';
import {test} from 'node:test';
import {existsSync} from 'node:fs';
import {stations, makeStop, makeRoute, swap} from '../../dist/winch-engine.mjs';
import {lines} from '../../dist/winch-lines.mjs';
import {rng, LEVELS} from '../../dist/quest-shell.mjs';

const asset = name => new URL('../../dist/assets/'+name+'.webp',import.meta.url);

test('the opening ride teaches mat → map → tap before the ticket',()=>{
  const route = makeRoute([],rng(1));
  assert.equal(route.length, LEVELS);
  const [a,b,ticket] = route[0].tasks;
  assert.deepEqual([a.from,a.target,b.target,ticket.sentence],['mat','map','tap','Tap the map.']);
  assert.equal(swap(a.from,a.at,'d'),'mad');
  assert.ok(existsSync(asset('covers/word-winch')));
  assert.ok(existsSync(asset('winch/valley')));
});

test('each printed word, letter choice and picture ticket has a unique solution',()=>{
  const vowels = new Set(), positions = new Set();
  for(const [index,[,variants]] of stations.entries()) {
    for(const version of variants.keys()) {
      for(const seed of [1,8,201]) {
        const [first,second,ticket] = makeStop(index,version,rng(seed)).tasks;
        assert.equal(first.target,second.from);
        for(const t of [first,second]) {
          assert.match(t.from,/^[a-z]{3}$/);
          assert.match(t.target,/^[a-z]{3}$/);
          assert.ok(t.clue);
          positions.add(t.position); vowels.add(t.target[1]);
          assert.ok(existsSync(asset('winch/'+t.target)),t.target);
          assert.equal(t.choices.length,2);
          assert.ok(!t.choices.includes(t.from[t.at]));
          const words = t.choices.map(v=>swap(t.from,t.at,v));
          assert.equal(words.filter(w=>w===t.target).length,1);
        }
        assert.equal(new Set(ticket.choices).size,2);
        for(const picture of ticket.choices) assert.ok(existsSync(asset('winch/'+picture)),picture);
        assert.ok(ticket.choices.includes(ticket.target));
        assert.ok([first.target,second.target].includes(ticket.target));
        assert.ok(ticket.sentence.endsWith(' '+ticket.target+'.'));
      }
    }
  }
  assert.deepEqual([...vowels].sort(),['a','e','i']);
  assert.equal(positions.size,3);
});

test('recorded narration covers each target, contrast, ticket and instruction',()=>{
  const used = new Set(['ticket','again']);
  for (const [,variants] of stations) for (const [a,b,c,,,sentence] of variants) {
    for (const key of [a,b,c,'make '+b,'make '+c,sentence]) used.add(key);
  }
  assert.deepEqual(new Set(Object.keys(lines)),used);
  assert.ok(existsSync(new URL('../../dist/assets/audio/voices/word-winch.mp3',import.meta.url)));
  let tail = 0;
  for (const [start,length] of Object.values(lines)) {
    assert.ok(start >= tail && length > 0);
    tail = start+length;
  }
});

test('retrying one station leaves the other four on their own rotation',()=>{
  const versions = [];
  for(const i of [0,1,1,2,4,3,3,3,3,0]) {
    const prior = makeRoute(versions,rng(123));
    versions[i] = prior[i].version;
    const after = makeRoute(versions,rng(123));
    assert.notEqual(prior[i].tasks[0].target,after[i].tasks[0].target);
    for (const j of prior.keys()) if (i!==j) assert.deepEqual(after[j],prior[j]);
  }
});
