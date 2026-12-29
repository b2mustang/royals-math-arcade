import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {rng} from '../../dist/quest-shell.mjs';
import {beds,makeGarden} from '../../dist/garden-engine.mjs';
import {lines} from '../../dist/winch-lines.mjs';
test('each garden has five different onsets and one playable spoken pair per bed',()=>{
  const sound = Object.fromEntries(beds.flatMap(([,key,words])=>words.map(w=>[w,key])));
  for(let i=0;i<100;i++) {
    const round=makeGarden(rng(i));
    assert.equal(new Set(round.map(l=>sound[l.pair[0]])).size,5);
    for(const {pair,choices} of round) {
      assert.equal(new Set(choices).size,3);
      assert.deepEqual(choices.filter(w=>sound[w]===sound[pair[0]]).sort(),pair.slice().sort());
      for(const w of choices) {
        assert.ok(lines[w],w);
        assert.ok(existsSync(new URL('../../dist/assets/winch/'+w+'.webp',import.meta.url)),w);
      }
    }
  }
});
