import test from 'node:test';
import assert from 'node:assert/strict';
import {rng} from '../../dist/quest-shell.mjs';
import {round as market,inspect} from '../../dist/market-game.mjs';
import {round as archive,misplaced} from '../../dist/archive-game.mjs';
import {recordings} from '../../dist/narration-lines.mjs';

function check(id,round,verify){
  for(let seed=1;seed<=80;seed++){
    const tasks=round(0,rng(seed));
    assert.equal(tasks.length,5);
    for(const [index,l] of tasks.entries()){
      assert.ok(recordings[id][l.cue],id+' '+l.cue);
      verify(l,index);
    }
  }
}
test('market accepts permutations, returns only extras and leaves wanted goods on the cart',()=>{
  check('salve-market',market,l=>{
    for(const requested of l.orders){
      assert.ok(requested.length<=4);
      assert.ok(requested.every(i=>l.stalls.includes(i)));
      assert.ok(inspect(requested,requested.slice().reverse()).ok);
      assert.deepEqual(inspect(requested,requested.slice(1)).missing,[requested[0]]);
      const extra=inspect(requested,[...requested,0]);
      assert.deepEqual(extra.keep,requested);
      assert.deepEqual(extra.extra,[requested.length]);
    }
  });
});
test('archive accepts exactly the supported years, including a three-year window',()=>{
  check('archive-midnight',archive,(l,i)=>{
    assert.notEqual(misplaced(l,l.start),-1);
    const years=l.ranges.map(r=>r[0]);
    assert.equal(misplaced(l,years),-1);
    for(const [j,[a,b]] of l.ranges.entries()){
      assert.ok(l.start[j]>=l.first&&l.start[j]<=l.first+9);
      assert.ok(l.first<=a&&b<=l.first+9);
      for(let y=l.first;y<l.first+10;y++){
        const attempt=years.slice();attempt[j]=y;
        assert.equal(misplaced(l,attempt),y>=a&&y<=b?-1:j);
      }
    }
    if(i===3)assert.equal(l.ranges[1][1]-l.ranges[1][0],2);
    if(i===4)assert.deepEqual(years,[1883,1885,1886]);
  });
});

import {round as laps,matches} from '../../dist/chase-latin-game.mjs';
import {round as seals,fits} from '../../dist/museum-game.mjs';
test('case determines the chaser even after moving a word',()=>{
  check('who-chased-whom',laps,l=>{
    let count=0;
    for(const a of [0,1])for(const b of [0,1])for(const first of [0,1]){
      if(matches(l,[a,b],first)){
        assert.notEqual(a,b);assert.equal([a,b][l.follower],0);count++;
      }
    }
    assert.equal(count,l.first==null?2:1);
  });
});
test('every worn seal retains enough evidence to align the replica',()=>{
  check('museum-mystery',seals,l=>{
    const solutions=[];
    for(let i=0;i<8;i++)for(let j=0;j<3;j++)if(fits(l,i,j))solutions.push([i,j]);
    assert.deepEqual(solutions,[[l.turn,l.row]]);
  });
});

import {round as deliveries,inspect as lanes} from '../../dist/gate-game.mjs';
import {round as builds,problem,model} from '../../dist/invention-game.mjs';

test('the gate requires the right split and the right number on every label',()=>{
  check('one-and-many',deliveries,l=>{
    const two=l.order.length===2;
    if(two)assert.notEqual(l.start,l.order[0]);
    assert.ok(l.order.some((count,i)=>l.labels[i] !== (count>1)));
    if(two)assert.ok(l.order.some((count,i)=>l.labels[i] === (count>1)));
    const solutions=[];
    for(let left=two?1:l.total;left<=(two?l.total-1:l.total);left++){
      for(let mask=0;mask<2**l.order.length;mask++){
        const labels=l.order.map((_,i)=>Boolean(mask&(1<<i)));
        if(lanes(l,left,labels).every(x=>x.number&&x.route))solutions.push([left,labels]);
      }
    }
    assert.deepEqual(solutions,[[l.order[0],l.order.map(n=>n>1)]]);
  });
});
test('each clock can be built with the parts available and a gap stops downstream gears',()=>{
  check('invention-relay',builds,(l,i)=>{
    assert.ok(problem(l,{middle:l.middle,small:false,pendulum:false,gaps:l.start}));
    const solutions=[];
    for(const middle of i===1||i===4?[true,false]:[l.middle])
    for(const small of i===2||i===4?[true,false]:[false])
    for(const pendulum of i>=3?[true,false]:[false])
    for(const a of [0,1,2,3,4])for(const b of middle?[0,1,2,3,4]:[0]){
      const s={middle,small,pendulum,gaps:[a,b]};
      const {teeth,turns}=model(s);
      if(a)assert.ok(turns.slice(1).every(n=>n===0));
      if(b)assert.equal(turns.at(-1),0);
      for(let j=1;j<teeth.length;j++)if(turns[j])assert.equal(turns[j]*teeth[j],-turns[j-1]*teeth[j-1]);
      if(!problem(l,s))solutions.push(s);
    }
    assert.deepEqual(solutions,[{middle:l.target>0,small:Math.abs(l.target)===2,pendulum:i>=3,gaps:[0,0]}]);
  });
});

import {readFileSync,existsSync} from 'node:fs';

test('each field activity has a launch module, cover, welcome and local audio',async()=>{
  const dist=new URL('../../dist/',import.meta.url);
  const arcade=readFileSync(new URL('arcade.mjs',dist),'utf8');
  for(const [id,file] of Object.entries({
    'salve-market':'market','archive-midnight':'archive','who-chased-whom':'chase-latin',
    'museum-mystery':'museum','one-and-many':'gate','invention-relay':'invention',
    'mosaic-colors':'mosaic','map-beneath':'map-beneath',
    'courier-cases':'courier','whose-footsteps':'footsteps',
    'forum-echoes':'forum','two-diaries':'diaries',
    'timekeeper-sundial':'sundial','before-headlines':'headlines',
    'root-raiders':'roots','one-year':'gallery',
    'ninth-banner':'banner','great-exhibition':'exhibition',
    'living-latin':'living','lost-front-page':'front',
    'coastline-carousel':'coast','sand-table':'sand'
  })){
    const path='./'+file+'-game.mjs';
    assert.ok(arcade.includes("id:'"+id+"'"));
    assert.ok(arcade.includes("'"+id+"':()=>import('"+path+"')"));
    assert.equal(typeof (await import(new URL(path,dist))).launchQuest,'function');
    assert.ok(existsSync(new URL('assets/covers/'+id+'.webp',dist)));
    assert.ok(existsSync(new URL('assets/audio/voices/'+id+'.mp3',dist)));
    assert.ok(recordings[id][id]);
  }
});

import {round as mosaic,aligned,ending,tileText} from '../../dist/mosaic-game.mjs';
import {round as maps,project,misaligned,tracePin,canStamp} from '../../dist/map-beneath-game.mjs';
import {landmarks,road} from '../../dist/chart-art.mjs';

test('every mosaic repair has one fitting angle and one valid adjective form',()=>{
  const expected={rosa:'a',rosae:'ae',rosam:'am',rosās:'ās',liber:'us',librī:'ī',librum:'um',librōs:'ōs',dōna:'a'};
  const seen=new Set();
  check('mosaic-colors',mosaic,(l,index)=>{
    assert.equal(l.tiles.length,index===4?2:1);
    assert.equal(new Set(l.tiles.map(t=>t.slot)).size,l.tiles.length);
    for(const t of l.tiles){
      const {word}=tileText(t);
      seen.add(word);
      assert.equal(ending(t),expected[word]);
      assert.notEqual(t.choices[t.initial],ending(t));
      assert.equal(t.choices.filter(e=>e===ending(t)).length,1);
      assert.equal(Array.from({length:8},(_,i)=>i).filter(i=>aligned(t,i)).length,1);
      assert.ok(aligned(t,-t.slot-8));
    }
  });
  assert.deepEqual(seen,new Set(Object.keys(expected)));
});
test('map alignment checks the third landmark, every initial position is repairable and only the dated layer fits',()=>{
  check('map-beneath',maps,(l,index)=>{
    if(index<3){
      assert.notEqual(misaligned(l.start),-1);
      const axes=[[0,1],[2],[2,3]][index],solutions=[];
      for(let a=-5;a<=5;a++)for(let b=axes.length===1?5:-5;b<=5;b++){
        const pose=l.start.slice();pose[axes[0]]+=a;
        if(axes.length===2)pose[axes[1]]+=b;
        if(misaligned(pose)===-1)solutions.push(pose);
      }
      assert.deepEqual(solutions,[[0,0,0,0]]);
      assert.deepEqual(project(landmarks[2],solutions[0]),landmarks[2]);
    }
    if(index===4){
      assert.deepEqual([...l.stamps].sort(),[0,1,2]);
      const years=[1857,1860,1879];
      l.stamps.forEach((k,i)=>assert.deepEqual(years.filter(y=>canStamp(l,i,y)),[years[k]]));
      assert.ok(!canStamp(l,3,1879));
    }
  });
});
test('both directions of the lost road work and a skipped pin preserves the existing line',()=>{
  assert.deepEqual(tracePin([],2),[]);
  for(const dir of [1,-1]){
    const order=road.map((_,i)=>dir===1?i:road.length-1-i);
    let path=[];
    for(const i of order){
      path=tracePin(path,i);
      assert.equal(tracePin(path,i+dir*2),path);
      assert.equal(tracePin(path,i),path);
    }
    assert.deepEqual(path,order);
  }
});

import {round as mail,inspect as routeCheck,routeLabel} from '../../dist/courier-game.mjs';
import {round as tours,exhibits,place} from '../../dist/footsteps-game.mjs';
test('the case labels uniquely determine every route, including locked levers and reversed word order',()=>{
  check('courier-cases',mail,(l,i)=>{
    assert.equal(l.jobs.length,i===4?2:1);
    for(const p of l.jobs){
      const label=routeLabel(p);
      assert.ok(label.includes(['Mārcī','Titī','Quīntī'][p.owner]+' '));
      assert.ok(label.includes(['Mārcō','Titō','Quīntō'][p.to]+' '));
      assert.equal(label.split(' ')[0].endsWith('ō'),p.reverse);
      assert.notEqual(p.owner,p.to);
      assert.notEqual(routeCheck(p,p.settings),'sent');
      const ok=[];
      for(let a=0;a<3;a++)for(let b=0;b<3;b++){
        const setting=[a,b];
        if(p.lock>=0&&setting[p.lock]!==p.settings[p.lock])continue;
        if(routeCheck(p,setting)==='sent')ok.push(setting);
      }
      assert.deepEqual(ok,[[p.owner,p.to]]);
      if(i===3)assert.equal(p.settings.filter((s,j)=>s===ok[0][j]).length,1);
    }
  });
});
test('the exhibit can be assembled without repeating an object or excluding a return visit',()=>{
  assert.deepEqual(exhibits.map(e=>[e.year,e.site]),[[1900,1],[1901,0],[1902,1],[1903,1],[1905,2]]);
  check('whose-footsteps',tours,(l,index)=>{
    assert.equal(l.order.length,index+1);
    const ordered=l.tray.slice().sort((a,b)=>(index===3?-1:1)*(exhibits[a].year-exhibits[b].year));
    assert.deepEqual(l.order,ordered);
    const trail=[];
    for(const next of ordered){
      for(const id of l.tray)for(let site=0;site<3;site++){
        assert.equal(place(l,trail,id,site)==='fit',id===next&&exhibits[id].site===site);
      }
      trail.push(next);
      assert.equal(place(l,trail,next,exhibits[next].site),'used');
    }
  });
});

import {round as chorus,person,evaluate} from '../../dist/forum-game.mjs';
import {round as diaries,compare,view} from '../../dist/diaries-game.mjs';
test('each chorus line has one complete staging and the final reply changes person without changing singers',()=>{
  check('forum-echoes',chorus,(l,i)=>{
    assert.deepEqual(l.lines.map(person),[[0],[1],[2],[3],[4,3,5]][i]);
    if(i===4)for(const q of l.lines)assert.deepEqual(q.singers,[1,2]);
    for(const line of l.lines){
      let count=0;
      for(let mask=0;mask<16;mask++)for(let d=0;d<6;d++){
        const lit=new Set([0,1,2,3].filter(k=>mask&(1<<k)));
        if(evaluate(line,lit,d).ok)count++;
      }
      assert.equal(count,1);
    }
  });
});
test('both diaries require matched times and frames and preserve the unknown cargo',()=>{
  check('two-diaries',diaries,(l,i)=>{
    assert.ok(compare(l,l.bells,l.slots));
    const good=[];
    for(let t=1;t<=5;t++){
      const bells=l.bells.map(()=>t),slots=bells.map((b,w)=>view(w,b).slot);
      if(!compare(l,bells,slots))good.push(t);
      assert.ok(compare(l,bells,slots.map(k=>k%5+1)));
      if(i)assert.ok(compare(l,[t,t%5+1],slots));
      for(let w=0;w<2;w++)if(view(w,t).blocked)assert.equal(view(w,t).item,null);
    }
    assert.deepEqual(good,[[1],[2],[3],[1,4],[5]][i]);
    assert.ok(view(0,5).blocked&&view(1,5).blocked);
  });
});

import {round as theatre,fits as fitsAct} from '../../dist/sundial-game.mjs';
import {round as press,inspect as inspectStory,records} from '../../dist/headlines-game.mjs';

test('theatre checks day and interval independently and accepts every span across the arrival',()=>{
  check('timekeeper-sundial',theatre,(l,i)=>{
    assert.equal(l.tasks.length,i===4?2:1);
    for(const q of l.tasks){
      assert.ok(fitsAct(q,q));
      assert.ok(!fitsAct(q,{...q,day:(q.day+1)%3}));
      let count=0;
      for(let a=1;a<6;a++)for(let b=a+1;b<=6;b++){
        if(fitsAct(q,{day:q.day,start:a,end:b})){
          count++;
          if(i===3)assert.ok(a<3&&b>3);
        }
      }
      assert.equal(count,i===3?6:1);
    }
  });
});
test('press requires supported directions and certainty, independent of cord order',()=>{
  check('before-headlines',press,(l,i)=>{
    assert.equal(inspectStory(l,l.start).ok,false);
    if(i===3)assert.equal(inspectStory(l,l.start).bad.id,'homes-spread');
    const solution=l.links.map(id=>{
      assert.match(records[id][0],/^https:/);
      assert.ok(records[id][1]);
      assert.ok(id.split('-').every(k=>l.nodes.includes(k)));
      return {id,dotted:id==='spark-oven'};
    });
    assert.ok(inspectStory(l,solution.reverse()).ok);
    for(const e of solution){
      const others=solution.filter(x=>x!==e);
      assert.equal(inspectStory(l,others).missing,e.id);
      assert.ok(inspectStory(l,[...others,{...e,dotted:!e.dotted}]).bad);
      assert.ok(inspectStory(l,[...others,{...e,id:e.id.split('-').reverse().join('-')}]).bad);
    }
  });
});

import {round as garden,examine,branches} from '../../dist/roots-game.mjs';
import {round as gallery,exposure} from '../../dist/gallery-game.mjs';

test('roots require excavation, a real seam, and the unique arrangement that excludes look-alikes',()=>{
  check('root-raiders',garden,(l,i)=>{
    assert.equal(l.welcomeOnly,true);
    const solutions=[];
    function tryGrafts(n,g){
      if(n===l.words.length){
        if(examine(l,g,0,4).ok)solutions.push(g);
        return;
      }
      for(const k of [null,...l.trees])tryGrafts(n+1,{...g,[l.words[n]]:k});
    }
    tryGrafts(0,{});
    assert.equal(solutions.length,1);
    const [answer]=solutions;
    if(i===0)assert.ok(!examine(l,answer,1,4).ok);
    if(i===2){
      for(const seam of [2,3,5,6])assert.ok(!examine(l,answer,0,seam).ok);
      assert.deepEqual(answer,{aque:'water',duct:'lead'});
    }
    if(i===3){
      assert.deepEqual(answer,{solo:null,solar:'sun',solstice:'sun'});
      assert.equal(examine(l,{...answer,solo:'sun'},0,4).bad,'solo');
    }
    if(i===4){
      for(const w of l.words)assert.equal(answer[w],branches[w][0]);
      assert.equal(Object.values(answer).filter(k=>k==='water').length,2);
    }
  });
});
test('gallery accepts all shared years, respects gaps and faded copies and rejects a duplicate exposure',()=>{
  const legal=[[1889],[1878,1879,1880,1881,1882,1883],[1884,1885,1886],[1887],[1887,1888,1889]];
  check('one-year',gallery,(l,i)=>{
    assert.equal(new Set(l.places.map(p=>p.url)).size,2);
    const spans=l.places.map(p=>[p.from,p.to]);
    const years=[];
    for(let y=l.low;y<=l.high;y++)if(exposure(l,spans,y).ok)years.push(y);
    assert.deepEqual(years,legal[i]);
    if(l.editable){
      for(const index of [0,1])for(const edge of [0,1]){
        const trial=spans.map(s=>s.slice());trial[index][edge]--;
        assert.equal(exposure(l,trial,years[0]).wrong,index);
      }
    }
    if(i===3)for(const y of [1886,1888])assert.match(exposure(l,spans,y).message,/faded/);
    if(i===4)for(const first of years)for(const next of years){
      assert.equal(!!exposure(l,spans,next,[first]).ok,first!==next);
    }
  });
});

import {round as banner,litRoute,firstError} from '../../dist/banner-game.mjs';
import {round as museumTour,inspect as visit,walk,neighbors,collection} from '../../dist/exhibition-game.mjs';
import {canFinish} from '../../dist/adventure.mjs';

test('full games have five complete stops, speech cues and independently locked finales',()=>{
  for(const [id,make] of [['ninth-banner',banner],['great-exhibition',museumTour],['living-latin',book],['lost-front-page',folioPress]]){
    assert.ok(recordings[id].ending);
    const progress=[null,null,null,null,null];
    for(const c of [3,1,0,2,4]){
      assert.equal(canFinish(progress),c===4);
      const group=make(c,rng(41));
      assert.equal(group.length,5);
      for(const scene of group){
        assert.equal(scene.cue,'chapter'+c);
        assert.ok(recordings[id][scene.cue]);
      }
      progress[c]=c;
    }
  }
});
test('banner routes require every witness, allow a local rewind and vary district order',()=>{
  const orders=new Set(),deliveries=new Set();
  for(let seed=1;seed<=180;seed++){
    const random=rng(seed);
    for(let c=0;c<5;c++)for(const l of banner(c,random)){
      const states=l.steps.map(s=>({values:s.goal.slice(),checked:true}));
      assert.ok(litRoute(l.steps,states).every(Boolean));
      if(l.final){
        const kinds=l.steps.map(s=>s.kind);
        assert.deepEqual([...kinds].sort(),[0,1,2,3]);orders.add(kinds.join(''));
      }
      for(const [i,s] of l.steps.entries()){
        assert.ok(firstError(s,s.start)>=0);
        assert.equal(firstError(s,s.goal),-1);
        assert.equal(s.start.length,s.goal.length);
        assert.equal(s.ids.length,new Set(s.ids).size);
        const changed=states.map((v,j)=>i===j?{values:s.start.slice(),checked:false}:v);
        assert.deepEqual(litRoute(l.steps,changed),l.steps.map((_,j)=>j!==i));
        if(s.kind===2){
          const [f,t]=s.goal.map(j=>['Rosa','Stella','Lūna'][j]);
          assert.ok(s.note.split(' ').includes(f)&&s.note.includes(t+'m'));
        }
        if(s.kind===3)for(const [k,j] of s.goal.entries()){
          const line=s.note.split(' dō.')[k];
          assert.ok(line.includes(['Mārcō','Titō','Quīntō'][j]));
          assert.ok(line.includes(['arcam','lucernam','librum'][s.ids[k]]));
          if(s.ids.length>1)deliveries.add(s.ids[k]+'-'+j);
        }
      }
    }
  }
  assert.ok(orders.size>=4);
  assert.equal(deliveries.size,9);
});
test('exhibition tours accept alternate positions, preserve order rules and require every sourced record',()=>{
  assert.equal(collection.length,12);
  for(const item of collection)assert.match(item.url,/^https:/);
  for(let seed=1;seed<=40;seed++){
    const random=rng(seed);
    for(let c=0;c<5;c++)for(const l of museumTour(c,random)){
      if(l.repair)assert.equal(walk(l.initial,l.pillars).blocked,true);
      const sorted=[...l.wanted].sort((a,b)=>collection[a].year-collection[b].year);
      for(const cells of [[0,2,4,13],[10,12,14,3]]){
        const cases=sorted.map((id,i)=>({id,at:cells[i],tag:id}));
        assert.ok(visit(l,cases).ok);
        const reverse=visit(l,cases.slice().reverse());
        assert.equal(!!reverse.ok,!l.ordered);
        assert.ok(!visit(l,cases.slice(1)).ok);
        for(const item of cases){
          const changed=cases.map(k=>k===item?{...k,tag:null}:k);
          assert.ok(!visit(l,changed).ok);
        }
      }
    }
  }
});
test('every gallery floor layout has a walk exactly when all exhibits and the exit are reachable',()=>{
  const open=[0,1,2,3,4,6,7,8,10,11,12,13,14];
  for(let mask=1;mask<8192;mask++){
    const cases=open.filter((_,i)=>mask&(1<<i)).map(at=>({at}));
    if(cases.length>4)continue;
    const used=new Set(cases.map(c=>c.at)),seen=new Set([5]);
    for(const n of seen)for(const m of neighbors(n))if(!used.has(m))seen.add(m);
    const possible=seen.has(9)&&cases.every(c=>neighbors(c.at).some(p=>seen.has(p)));
    const {blocked,path,stops}=walk(cases,[]);
    assert.equal(!blocked,possible);
    assert.ok(path.every((v,i)=>!used.has(v)&&(!i||neighbors(path[i-1]).includes(v))));
    if(possible){
      assert.equal(path.at(-1),9);
      assert.equal(stops.length,cases.length);
      stops.forEach((t,i)=>assert.ok(neighbors(cases[i].at).includes(path[t])));
    }
  }
});

import {round as book,beginPage,problem as folioProblem,ready as folioReady} from '../../dist/living-game.mjs';
import {snapFeet,round as folioPress,issue as folioIssue,proof as folioProof,setup as folioSetup,sources as folioSources} from '../../dist/front-game.mjs';

test('book accepts both word orders and only reopens pages that depend on a change',()=>{
  for(let seed=1;seed<=60;seed++)for(let c=0;c<5;c++)for(const {pages} of book(c,rng(seed))){
    const states=pages.map(beginPage);
    assert.ok(states.every((s,i)=>folioProblem(pages[i],s)));
    for(const [i,p] of pages.entries()){
      assert.equal(p.ids[0]%2,1-p.ids[1]%2);
      Object.assign(states[i],{links:[0,1],ends:[p.who,1-p.who],time:p.time});
      assert.equal(folioProblem(p,states[i]),'');
      states[i].order.reverse();
      assert.equal(folioProblem(p,states[i]),'');
      if(p.kind===2)assert.equal(folioProblem(p,{...states[i],ends:[0,0]}),'ending');
    }
    assert.ok(folioReady(pages,states).every(Boolean));
    if(c===4){
      const saved=structuredClone(states.slice(1));
      states[0].links.reverse();
      assert.ok(!folioReady(pages,states).some(Boolean));
      states[0].links.reverse();
      assert.deepEqual(states.slice(1),saved);
      states[1].time=(pages[1].time+1)%3;
      assert.deepEqual(folioReady(pages,states),pages.map((_,i)=>i!==1));
    }
  }
});
test('every press block can be sourced, has an illustration and leaves an isolated gap if unlinked',()=>{
  for(let seed=1;seed<=80;seed++)for(let c=0;c<5;c++)for(const {jobs,pics,pool} of folioPress(c,rng(seed))){
    const states=jobs.map(j=>{
      assert.ok(pics.includes(j.pic));
      assert.equal(folioIssue(j,folioSetup(j,c)),'block');
      for(const id of j.accept){
        assert.ok(pool.includes(id));
        assert.match(folioSources[id].url,/^https:/);
        assert.equal(folioIssue(j,{pic:j.pic,source:id,value:j.value,report:true}),'');
      }
      return {pic:j.pic,source:j.accept[0],value:j.value,report:j.report};
    });
    const valid=folioProof(jobs,states);
    assert.ok(valid.every(Boolean));
    for(const [i,j] of jobs.entries()){
      const missing=states.map((s,k)=>i===k?{...s,source:null}:s);
      assert.deepEqual(folioProof(jobs,missing),valid.map((line,k)=>k===i?'':line));
      if(j.kind!=='c')assert.ok(folioIssue(j,{...states[i],value:j.value+1}));
    }
  }
});
test('a reported telegram time must be qualified, and the measured time accepts two records',()=>{
  const [wire,measured]=folioPress(3,rng(2)).map(l=>l.jobs[0]);
  assert.match(wire.text,/57/);assert.match(measured.text,/59/);
  assert.equal(folioIssue(wire,{pic:wire.pic,source:2,report:false}),'claim');
  assert.equal(folioIssue(measured,{pic:measured.pic,source:2,report:true}),'source');
  assert.equal(folioIssue(measured,{pic:measured.pic,source:1}),'');
  assert.equal(folioIssue(measured,{pic:measured.pic,source:5}),'');
});

test('the distance map snaps near each marker, with distinct stops and bounded travel',()=>{
  for(const n of [120,175,200,852]){
    for(let d=-11;d<=11;d++)assert.equal(snapFeet(n+d),n);
  }
  assert.equal(snapFeet(-5),0);
  assert.equal(snapFeet(970),900);
  assert.equal(snapFeet(187),187);
});

import {round as voyages,course,sail,land} from '../../dist/coast-game.mjs';
import {round as sandTables,flood,survey,example} from '../../dist/sand-game.mjs';

test('every voyage starts turned away and reaches the ocean without crossing land or skipping markers',()=>{
  for(let seed=1;seed<=80;seed++)for(const l of voyages(0,rng(seed))){
    assert.ok(recordings['coastline-carousel'][l.cue]);
    assert.notEqual(l.stop,l.start);
  }
  for(const l of voyages(0,rng(26))){
    const path=course(l);
    assert.deepEqual(path.filter(n=>l.marks.includes(n)),l.marks);
    assert.ok(sail(l,[path[0]],path.at(-1)));
    for(const [i,n] of path.entries()){
      assert.ok(n>=0&&n<25&&!land(l,n));
      if(i)assert.equal(sail(l,path.slice(0,i),n),'');
    }
  }
});
test('surveys accept alternate builds and require a clear path for the tide',()=>{
  for(const l of sandTables()){
    assert.ok(recordings['sand-table'][l.cue]);
    assert.ok(!survey(l,l.start).ok);
    const h=example(l);
    assert.ok(survey(l,h).ok);
    if(l.k===0){h[16]=0;h[10]=2}
    if(l.k===1)h[16]=2;
    if(l.k===2){h[16]=1;h[15]=0}
    if(l.k===3){h[17]=2;h[9]=h[16]=h[23]=0}
    if(l.k===4){h[16]=0;h[8]=2}
    assert.ok(survey(l,h).ok);
  }
  const basin=Array(35).fill(0);
  for(const n of [10,16,18,24])basin[n]=1;
  assert.equal(flood(basin,0)[17],-1);
  assert.equal(flood(basin,1)[17],2);
  basin[10]=0;
  assert.equal(flood(basin,0)[17],2);
});

test('the ship stays inside the chart and cannot jump to a later buoy',()=>{
  const [trip]=voyages(0,rng(8));
  assert.match(sail(trip,[2],-3),/chart/);
  assert.match(sail(trip,[20],25),/chart/);
  assert.match(sail(trip,[2,7,6,11,16],17),/order/);
  assert.match(sail(trip,[2],3),/Land/);
});

test('high tide needs two separate elevated flag sites, with high sand next to each',()=>{
  const l=sandTables()[4];
  for(const n of [15,16,18,19]){
    const h=example(l);h[n]=1;
    assert.ok(!survey(l,h).ok);
  }
  const h=example(l);h[17]=2;
  assert.match(survey(l,h).why,/Separate/);
  h[17]=1;h[9]=2;
  assert.ok(survey(l,h).ok);
});

import {round as postFlights,project as chartPoint,locate,point,country,airfield,arc} from '../../dist/capital-game.mjs';
import {round as flights,track,correction,readout,bearing} from '../../dist/glider-game.mjs';

test('mail flights follow a continuous five-capital route with accurate approach points',()=>{
  const legs=postFlights();
  assert.deepEqual(legs.map(l=>[l.name,l.capital]),[
    ['Ecuador','Quito'],['Colombia','Bogotá'],['Brazil','Brasília'],['Argentina','Buenos Aires'],['Chile','Santiago']
  ]);
  for(const [i,l] of legs.entries()){
    assert.ok(recordings['capital-express'][l.cue]);
    assert.equal(l.origin,i?legs[i-1].capital:'Lima');
    assert.equal(country(l.entry),l.name);
    const from=chartPoint(l.wide,point(l.origin)),to=chartPoint(l.wide,l.entry);
    for(const [x,y] of arc(from,to))assert.ok(x>0&&x<600&&y>0&&y<450);
    const [x,y]=to.map((v,i)=>from[i]+20*Math.round((v-from[i])/20));
    assert.equal(country(locate(l.wide,[x,y])),l.name);
    assert.equal(airfield(l,chartPoint(l.near,l.entry)),null);
    assert.equal(l.stops.length,3);
    for(const name of l.stops){
      const c=point(name),p=chartPoint(l.near,c);
      assert.ok(p[0]>60&&p[0]<540&&p[1]>60&&p[1]<390);
      assert.equal(airfield(l,p),name);
      assert.ok(locate(l.near,p).every((v,i)=>Math.abs(v-c[i])<1e-6));
      for(const other of l.stops.filter(n=>n!==name)){
        const q=chartPoint(l.near,point(other));
        assert.ok(Math.hypot(q[0]-p[0],q[1]-p[1])>86);
      }
    }
  }
  assert.equal(country([-85,-10]),'Open water');
});
test('all glider pairs have one landing and reversed rails are repairable',()=>{
  check('grid-glider',flights,(l,k)=>{
    assert.ok(correction(l,l.start));
    if(k===2)assert.deepEqual([...l.start].reverse(),l.goal);
    const names=new Set();
    for(let x=0;x<5;x++)for(let y=0;y<5;y++){
      names.add(readout(l,[x,y]));
      assert.equal(!correction(l,[x,y]),x===l.goal[0]&&y===l.goal[1]);
    }
    assert.equal(names.size,25);
  });
});
test('north is up, west is left and each flight meets its projected shadow',()=>{
  assert.deepEqual([0,1,2,3,4].map(n=>bearing(n,'y')),['20°N','10°N','0°','10°S','20°S']);
  assert.deepEqual([0,1,2,3,4].map(n=>bearing(n,'x')),['20°W','10°W','0°','10°E','20°E']);
  for(let x=0;x<5;x++)for(let y=0;y<5;y++){
    const path=track([x,y]);
    assert.ok(path.flat().every(v=>v>0&&v<100));
    assert.deepEqual(path.at(-1).map(Math.round),[10+x*20,10+y*20]);
  }
});
