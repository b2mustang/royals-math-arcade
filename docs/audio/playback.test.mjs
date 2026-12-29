import test from 'node:test';
import assert from 'node:assert/strict';
import {recordedVoice, setGameSound} from '../../dist/sound.mjs';

test('only the latest cue plays, even when an older download or ended event arrives late', async t => {
  const scheduled = [], requests = [];
  const flush = () => new Promise(resolve => setImmediate(resolve));
  const param = {cancelScheduledValues(){}, setValueAtTime(){}, linearRampToValueAtTime(){}, setTargetAtTime(){}};
  globalThis.window = {AudioContext:class {
    currentTime = 1;
    createGain() {return {gain:{...param}, connect(){}, disconnect(){}};}
    createBufferSource() {
      return {connect(){}, start(...args) {this.args = args; scheduled.push(this);}, stop() {this.stopped = true;}};
    }
    decodeAudioData(data, ok) {ok({});}
  }};
  const original = globalThis.fetch;
  globalThis.fetch = () => new Promise(resolve => requests.push((ok=true) => resolve({ok, arrayBuffer:() => new ArrayBuffer(0)})));
  t.after(()=>{globalThis.fetch=original; delete globalThis.window;});
  const line = {first:[1,2], second:[5,1]};
  const a = recordedVoice('a',line), b = recordedVoice('b',line);
  let completed = 0, failed = 0;
  const options = {gap:.05, ended:()=>completed++};
  a.play(['first']);
  b.play(['first','second'],undefined,options);
  requests[1](); requests[0]();
  await flush();
  assert.equal(scheduled.length,2);
  assert.ok(Math.abs(scheduled[1].args[0]-scheduled[0].args[0]-2.05)<1e-6);
  a.play(['second'],undefined,options);
  await flush();
  assert.ok(scheduled[0].stopped && scheduled[1].stopped);
  scheduled[1].onended();
  assert.equal(completed,0);
  setGameSound(false);
  assert.ok(scheduled[2].stopped);
  assert.equal(a.play(['second']),false);
  scheduled[2].onended();
  assert.equal(completed,0);
  setGameSound(true);
  a.play(['first'],undefined,options);
  await flush();
  scheduled[3].onended();
  assert.equal(completed,1);
  assert.equal(a.play(['missing']),false);
  const c = recordedVoice('c',line);
  c.play(['first'],()=>failed++);
  requests[2](false);
  await flush();
  assert.equal(failed,1);
  assert.equal(scheduled.length,4);
});
