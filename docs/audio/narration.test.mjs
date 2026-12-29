import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, statSync} from 'node:fs';
import {CHAPTERS} from '../../dist/keys-story.mjs';
import {recordings} from '../../dist/narration-lines.mjs';
import {lines} from '../../dist/winch-lines.mjs';
import {GAME} from '../../dist/goose-game.mjs';
import {rng} from '../../dist/quest-shell.mjs';
import {makeTicket, STALLS} from '../../dist/fair-engine.mjs';
import {makeLeap, VINES} from '../../dist/stalk-engine.mjs';
import {makeBridge, BENDS} from '../../dist/river-engine.mjs';
import {makeQuestion} from '../../dist/chase-engine.mjs';
import {ticketWords, leapWords, bridgeWords, chaseWords} from '../../dist/goose-voice.mjs';

const file = path => new URL('../../dist/'+path, import.meta.url);
const source = name => readFileSync(file(name+'.mjs'), 'utf8');
test('every playable game has narration and the audio boundaries fit the 80 kbps files', () => {
  const games = source('arcade').split('const quests = [')[1].split('];')[0];
  const ids = Array.from(games.matchAll(/\{id:'([^']+)'/g), m => m[1]);
  assert.ok(ids.length >= 21);
  for (const id of ids) assert.ok(id === 'word-winch' ? lines.ticket : recordings[id]?.[id],id);
  for (const [bank, cues] of Object.entries({...recordings, 'word-winch':lines})) {
    const duration = statSync(file('assets/audio/voices/'+bank+'.mp3')).size / 10000;
    let end = 0;
    for (const [key,[start,len]] of Object.entries(cues)) {
      assert.ok(start >= end && len > 0 && start+len < duration,bank+' '+key);
      end = start+len;
    }
  }
});
test('all playable typing beats, illustrated pages and Goose Chase level intros match the recordings', () => {
  for (const c of CHAPTERS) for (const beat of c.beats || []) assert.ok(recordings.keys[beat.say],beat.say);
  for (const story of ['goose','isles','city','letter']) {
    const pages = Array.from(source(story+'-story').matchAll(/\btext:'([^']+)'/g),m => m[1]);
    assert.deepEqual(Object.keys(recordings[story]),pages);
  }
  for (const c of GAME.chapters) {
    assert.ok(recordings.places[c.blurb],c.blurb);
    for (const level of c.make(rng(7))) {
      const intro = level.intro.replace('There’s a light in the old barn. One more dash! ','');
      assert.ok(recordings.places[intro],intro);
    }
  }
});
test('spoken prompts cover all difficulties and keep the hidden information hidden', () => {
  const r = rng(211);
  const verify = keys => {for (const k of keys) assert.ok(recordings.math[k], k+' in '+keys.join(' '));};
  for (let i=0; i<120; i++) {
    for (const [list,make,words] of [[STALLS,makeTicket,ticketWords],[VINES,makeLeap,leapWords],[BENDS,makeBridge,bridgeWords]]) {
      for (const item of list) verify(words(make(r,item.kind,i%6)));
    }
    for (const kind of ['fair','mill','stalk','river']) {
      const first = makeQuestion(r,kind,0,i%6);
      verify(chaseWords(first));
      verify(chaseWords(makeQuestion(r,kind,1,i%6,[first])));
    }
  }
  assert.deepEqual(chaseWords({kind:'mill',row:[7,'+',8,'=',15],at:2}),['which number makes this true?','seven','plus','blank','equals','fifteen']);
  assert.deepEqual(bridgeWords({kind:'hour',show:'digits',t:180}),['what time is on the sign?']);
  assert.deepEqual(ticketWords({ask:'<b>2 tens and 15 ones</b>'}),['load','two','tens','and','fifteen','ones']);
  assert.deepEqual(ticketWords({ask:'Load <b>1,018</b>'}),['load','one','thousand','eighteen']);
});
