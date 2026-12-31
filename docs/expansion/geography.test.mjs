import test from 'node:test';
import assert from 'node:assert/strict';
import {recordings} from '../../dist/narration-lines.mjs';
import {round as streams,water,survey} from '../../dist/watershed-game.mjs';
import {round as trips,gear,inspect as pack} from '../../dist/pack-game.mjs';
import {round as voyages,stamp,options,dial,open} from '../../dist/mailboat-game.mjs';
import {round as regions,assess,example,obstacle} from '../../dist/expedition-game.mjs';
import {round as sites,solutions,inspect} from '../../dist/town-game.mjs';
import {neighbors,trace} from '../../dist/trail-tools.mjs';

test('every ridge combination follows strictly falling elevations and only solved routes score',()=>{
  for(const l of streams()){
    let wins=0;
    for(let i=0;i<2**l.gates.length;i++){
      const h=l.h.slice();
      l.gates.forEach((n,j)=>{if(i&(1<<j))h[n]=l.change[n]});
      const line=water(h);
      for(let j=1;j<line.length;j++){
        const last=line[j-1];
        assert.ok(neighbors(last).includes(line[j]));
        assert.equal(Math.min(...neighbors(last).map(n=>h[n])),h[line[j]]);
        assert.ok(h[line[j]]<h[last]);
      }
      if(survey(l,h,line).ok)wins++;
      assert.ok(!survey(l,h,line.slice(0,-1)).ok);
    }
    assert.equal(wins,1);
  }
});
test('each month has one correct loadout and the two special forecasts change one item each',()=>{
  for(const l of trips()){
    let ok=0;
    for(let i=0;i<16;i++){
      const bags=[[i&1,2+(i>>1&1)],[i>>2&1,2+(i>>3&1)]];
      if(pack(l,bags,false)===null)ok++;
    }
    assert.equal(ok,1);
    const normal=l.teams.map(t=>gear(t.normal)),today=l.teams.map(t=>gear(t.today));
    assert.equal(normal.flat().filter((n,i)=>today.flat()[i]!==n).length,Number(l.k>=3));
    assert.equal(pack(l,today,true),null);
  }
});
test('all 120 sailing slots include the overnight and alternative openings',()=>{
  assert.equal(stamp(-1),'Mon 23:00');assert.equal(stamp(24),'Wed 00:00');
  for(const h of options)assert.equal(dial(Math.sin(h*Math.PI/12),-Math.cos(h*Math.PI/12)),h);
  assert.deepEqual(voyages().map(l=>options.filter(h=>l.ports.every(p=>open(p,h)))),[[8],[13],[20],[2,3],[16]]);
});
test('all 25 atlas trails can be drawn without revisiting or skipping a cell',()=>{
  for(let c=0;c<5;c++)for(const l of regions(c)){
    const path=example(l),line=[l.start];
    for(const n of path.slice(1))assert.ok(trace(line,n));
    assert.deepEqual(path,line);
    assert.ok(assess(l,line).ok);
    if(l.storm)assert.ok(obstacle(l,l.closed));
    assert.ok(!assess(l,line.slice(0,-1)).ok);
    assert.ok(trace(line,l.start));assert.deepEqual(line,[l.start]);
  }
});
test('every valley has usable sites, finals have alternatives and broken connections fail',()=>{
  for(let c=0;c<5;c++)for(const l of sites(c)){
    const valid=solutions(l);
    assert.ok(valid.length);
    if(c===4)assert.ok(new Set(valid.map(p=>p.home)).size>=2);
    for(const p of valid){
      assert.equal(inspect(l,p),null);
      for(const type of ['pipe','road'])if(l[type])assert.ok(inspect(l,{...p,[type]:p[type].slice(0,-1)}));
      if(l.garden)assert.ok(inspect(l,{...p,garden:p.home}));
      if(l.high)assert.ok(inspect(l,{...p,home:l.sites[3]}));
    }
  }
});
test('all five Geography games have recorded introductions and guides',()=>{
  for(const [id,round,full] of [['river-road',streams],['pack-planet',trips],['midnight-mailboat',voyages],['beyond-atlas',regions,true],['where-build',sites,true]]){
    const bank=recordings[id];assert.ok(bank[id]);if(full)assert.ok(bank.ending);
    for(let i=0;i<(full?5:1);i++){
      const levels=round(i);assert.equal(levels.length,5);
      for(const l of levels)assert.ok(bank[l.cue]);
    }
  }
});
