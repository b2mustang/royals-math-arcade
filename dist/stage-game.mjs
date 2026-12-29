import {actor,animateCast} from './adventure-cast.mjs';
import {board,launchAdventure} from './adventure.mjs';
import {delivery,round as lines} from './applause-game.mjs';

// A cue pairs its text with the exact blocking that will appear on stage.
const cast={Leo:'🦁',Flag:'🚩',Queen:'👑',Goose:'🪿',Drum:'🥁',Rabbit:'🐇',Cat:'🐈',Dog:'🐕'};
const casting=[
 ['Leo','Flag'],['Queen','Goose'],['Drum','Rabbit'],['Cat','Dog'],['Goose','Leo']
].map(([a,b])=>['Let '+b+' lead. Who follows?',[
  [a+' follows '+b,cast[a]+cast[b],'follow'],[b+' follows '+a,cast[b]+cast[a],'follow'],
  [a+' waits with '+b,cast[a]+cast[b],'still']
],1,'The follower comes first in the sentence.']);
const verbs=[
 ['Pass a sleeping guard quietly.',['tiptoes','creeps','stomps'],2,'Two quiet verbs work.'],
 ['Get over a puddle.',['jumps','leaps','waits'],2,'Look for a verb that lifts Leo up.'],
 ['Turn all the way around.',['spins','jumps','waits'],1,'Which verb turns Leo in a circle?'],
 ['Make loud footsteps.',['stomps','creeps','tiptoes'],1,'Feet must hit the floor hard.'],
 ['Stay in place for the portrait.',['waits','spins','leaps'],1,'Leo should be still.']
].map(([ask,words,count,hint])=>[ask,words.map(w=>['Leo '+w,'🦁',w]),count,hint]);
const props=[
 ['Raise a striped flag.',[['Striped flag','🏳️','stripe'],['Plain flag','🏳️'],['Plain crown','👑']],1,'Stripes are long bands.'],
 ['Hide part of the light behind the door.',[['Behind','🏮🚪','behind'],['Beside','🏮🚪'],['In front','🚪🏮','front']],1,'The door needs to cover the lantern.'],
 ['Put the crown beside the drum.',[['Beside','👑🥁'],['Above','👑🥁','above'],['Behind','👑🥁','behind']],1,'Both must be on the floor and visible.'],
 ['Hang a star above the tree.',[['Above','⭐🌲','above'],['Beside','⭐🌲'],['Behind','⭐🌲','behind']],1,'Look up for the star.'],
 ['Set out two drums.',[['Two drums','🥁🥁'],['One drum','🥁'],['Two flags','🚩🚩']],1,'Find the number and the instrument.']
];
const finale=[props[0],casting[0],verbs[0],props[3],verbs[2]];
function cueTask([ask,choices,count,hint],rng){
  const cues=rng.shuffle(choices);
  return {ask,hint,cues,valid:choices.slice(0,count).map(c=>cues.indexOf(c)),options:cues.map(x=>x[0]),
    answer:[cues.indexOf(choices[0])],reward:'Cue set! '+ask};
}
export function round(c,rng){
  if(c===3) return lines(c,rng);
  return (c===4?finale:rng.shuffle([casting,verbs,props][c])).map(row=>cueTask(row,rng));
}
const stage='<div class="rs-set"><div class="rs-actors"></div><span class="rs-line"></span></div>';
function perform(root,[line,actors,movement],reduced){
  const group=root.querySelector('.rs-actors');
  group.className='rs-actors '+(movement||'');
  const puppets={'🦁':'Leo','🪿':'Goose'};
  group.innerHTML=[...new Intl.Segmenter('en',{granularity:'grapheme'}).segment(actors)].map(({segment:s})=>'<span>'+(puppets[s]?actor(puppets[s],movement):s)+'</span>').join('');
  animateCast(group,reduced);
  root.querySelector('.rs-line').textContent=line;
  group.getAnimations().forEach(a=>a.cancel());
  if(reduced)return;
  const frames={
    follow:['translateX(-65%)','translateX(65%)'],
    jumps:['none','translateY(-45px)','none'],leaps:['none','translate(24px,-40px)','translateX(48px)'],
    spins:['rotate(0deg)','rotate(360deg)'],
    stomps:['none','translateY(-20px)','none','translateY(-20px)','none'],
    tiptoes:['translateX(-60px)','translate(-30px,-6px)','none','translate(30px,-6px)','translateX(60px)'],
    creeps:['translateX(-40px) scaleY(.8)','translateX(40px) scaleY(.8)']
  }[movement];
  if(frames)group.animate({transform:frames},{duration:1050,fill:'forwards',easing:'ease-in-out'});
}
function rehearsal(panel,reduced){
  const free=document.createElement('details');
  free.className='rs-free';
  free.innerHTML='<summary>Free rehearsal · no score</summary>'+stage+'<div class="ad-tools"></div>';
  const all=[...casting,...verbs,...props];
  let i=0;
  function draw(){
    const row=all[i];
    free.querySelector('.ad-tools').innerHTML=row[1].map(c=>'<button>'+c[0]+'</button>').join('')+'<button>Next scene →</button>';
    free.querySelectorAll('button').forEach((b,k)=>b.onclick=()=>{
      if(k===3){i=(i+1)%all.length;draw();}
      else perform(free,row[1][k],reduced);
    });
    perform(free,row[1][0],reduced);
  }
  panel.append(free);draw();
}

export function launchQuest(container,quest,callbacks){
  let script=[];
  function mount(host,l,api){
    if(l.chapter===3)return delivery(host,l,api);
    const live=l.chapter===4,at=l.index;
    if(live&&at===0)script=finale.map(row=>row[1][2]);
    let timer,preview,finish;
    const play=cue=>perform(host,cue,api.reduced);
    const stop=()=>clearTimeout(timer);
    function show(i){
      play([String(i+1)+' · '+script[i][0],...script[i].slice(1)]);
      timer=setTimeout(()=>{
        if(i<4)show(i+1);
        else if(finish)finish();
        else play(preview||script[at]);
      },1350);
    }
    return board(host,l,api,{
      scene:stage+(live?'<div class="rs-strip">'+script.map((_,i)=>'<button data-do="back'+i+'">'+(i+1)+'</button>').join('')+'</div>':''),
      tools:live?'<button data-do="all">Watch all</button>':'',
      action:name=>{stop();if(name==='all')show(0);else play(script[+name.slice(-1)]);},
      preview:(values,[i])=>{
        stop();preview=l.cues[i];
        if(live){
          script[at]=preview||finale[at][1][2];
          host.querySelectorAll('.rs-strip button').forEach((b,j)=>{
            b.textContent=(j+1)+' · '+script[j][0];b.setAttribute('aria-current',String(j===at));
          });
        }
        play(preview||(live?script[at]:['Choose a cue','🎭']));
        return live?'Direct cue '+(at+1)+' of 5':'';
      },
      accept:([i])=>l.valid.includes(i),
      confirm:live&&at===4?'Showtime':'Set cue',
      win:done=>{
        stop();
        if(live&&at===4){finish=done;show(0);}
        else done();
      },
      lock:on=>{if(on)stop();else if(finish)show(0);},destroy:stop
    });
  }
  return launchAdventure(container,quest,callbacks,{mount,round,unit:'Cue',goal:'Direct a royal welcome before the curtain rises.',rehearsal,
    chapters:[
      ['Casting','Subjects','Which actor follows the other?'],
      ['Movement','Verbs','Choose how Leo moves. Sometimes two verbs work.'],
      ['Scenery','Description','Decorate the set with the right details.'],
      ['Delivery','Punctuation','Change the voice of a line with a mark.'],
      ['Opening Night','Direct','Five cues have gone wrong! Fix one at a time.']],
    completed:['The cast is ready.','Leo knows his steps.','The stage is dressed.','The speeches are ready.'],
    instruction:'Try a cue to see what happens. Follow the direction below the stage.',
    rules:n=>n===4?['Replay any numbered cue or watch all five. Change the highlighted cue.','Set each cue to keep it. Showtime plays your final script.']:['Choose a direction to preview it.','Keep the version that matches the script.'],
    endTitle:'A royal ovation',ending:'The queen rises to cheer. Leo bows, and the stage rolls away to its next show!'});
}
