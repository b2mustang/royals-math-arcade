import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {schoolLevels} from '../../dist/school-levels.mjs';
import {recordings} from '../../dist/narration-lines.mjs';

const code=readFileSync('dist/arcade.mjs','utf8');
const cards=code.split('const quests = [')[1].split('\n];')[0].split('\n').filter(line=>line.includes('{id:'));
const plan=readFileSync('docs/ARCADE-EXPANSION.md','utf8').split('\n')
  .filter(line=>/^\| \d\d \|/.test(line)).map(line=>line.split('|').slice(1,-1).map(s=>s.trim()));

test('all eight subjects reach ten games with unique IDs',()=>{
  const counts=new Map(),ids=new Set();
  for(const line of cards){
    const [,id,subject]=line.match(/id:'([^']+)'.*subject:'([^']+)'/);
    assert.ok(!ids.has(id),id);
    ids.add(id);counts.set(subject,(counts.get(subject)||0)+1);
  }
  assert.equal(counts.size,8);
  for(const [name,n] of counts)assert.ok(n>=10,name);
  assert.ok(ids.size>=82);
});
test('each planned game has a card, the right type, a playable module and a voiced welcome',async()=>{
  assert.equal(plan.length,53);
  const ids=new Set();
  for(const [num,area,name,type,grades,route] of plan){
    const id=route.replaceAll('`','');
    assert.ok(!ids.has(id),id);ids.add(id);
    const card=cards.find(line=>line.includes("id:'"+id+"'"));
    assert.ok(card,id);
    assert.ok(card.includes("subject:'"+area.toLowerCase()+"'"),id);
    assert.equal(card.includes('full:true'),type==='Full',id);
    assert.ok(card.includes("grades:'"+grades+"'"),id);
    assert.ok(existsSync('dist/assets/covers/'+id+'.webp'),id);
    assert.ok(existsSync('dist/assets/audio/voices/'+id+'.mp3'),id);
    assert.ok(recordings[id]?.[id],id);
    const loader=code.split("'"+id+"':()=>import('./")[1];
    assert.ok(loader,id);
    const module=await import('../../dist/'+loader.split("'")[0]);
    assert.equal(typeof module.launchQuest,'function',id);
    if(+num>=36){
      const bank=recordings[id],full=type==='Full';
      for(let i=0;i<5;i++)assert.ok(bank[(full?'chapter':'step')+i],id);
      if(full)assert.ok(bank.ending,id);
    }
  }
});
test('grade bands include every grade shown on the card',()=>{
  for(const [grades,want] of [['Pre-K–K',['Elementary']],['K–3',['Elementary']],['2–6',['Elementary','Middle school']],
    ['4–8',['Elementary','Middle school']],['6–8',['Middle school']],['9–12',['High school']]]){
    assert.deepEqual(schoolLevels({grades}),want);
  }
});

test('all catalog entries route to their own game instead of the legacy quiz',()=>{
  const imports=new Map(Array.from(code.matchAll(/'([\w-]+)':\(\)=>import\('\.\/([\w.-]+)'\)/g),m=>[m[1],m[2]]));
  for(const line of cards){
    const id=line.match(/id:'([^']+)'/)[1],module=imports.get(id);
    assert.ok(module&&module!=='play.mjs',id);
    assert.ok(existsSync('dist/'+module),module);
    assert.ok(existsSync('dist/assets/covers/'+id+'.webp'),id);
  }
});
