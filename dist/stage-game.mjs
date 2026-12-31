import {actor,animateCast} from './adventure-cast.mjs';
import {field} from './field-kit.mjs';
import {rack} from './piece-rack.mjs';
import {prop} from './grammar-kit.mjs';
import {launchAdventure} from './adventure.mjs';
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
const drawings={
  '🐇':'<path fill="#ffe5ce" d="M18 28Q3 0 16 2Q25 2 27 25L39 24Q38 1 50 3Q58 8 47 28Q66 57 33 60Q2 59 18 28Z"/>',
  '🐕':'<path fill="#ce773c" d="M15 22Q34 4 51 22L61 43L49 39Q44 62 30 59Q14 55 13 37L4 41Z"/>',
  '🏮':'<ellipse cx="32" cy="33" rx="22" ry="25" fill="#ff7041"/><path fill="#ffdc4b" d="M22 5H42V14H22ZM22 52H42V60H22Z"/><ellipse cx="32" cy="33" rx="9" ry="18" fill="#ffc653"/>',
  '🚪':'<path fill="#b66c35" d="M8 61V21C8 0 56 0 56 21V61Z"/><circle cx="44" cy="40" r="5" fill="#ffbd38"/>',
  '🌲':'<path fill="#51bf79" d="M32 3L9 31H18L5 52H27V62H37V52H59L46 31H54Z"/>',
  '⭐':'<path fill="#ffce4d" d="M32 3L41 23H62L45 37L51 59L32 46L13 59L19 37L2 23H23Z"/>'
};
function puppet(symbol,mood){
  if(symbol==='🦁'||symbol==='🪿')return actor(symbol==='🦁'?'Leo':'Goose',mood);
  if(symbol==='🐈')return '<img src="assets/winch/cat.webp" alt="">';
  if(drawings[symbol])return '<svg aria-hidden="true" viewBox="0 0 64 64"><g stroke="#392636" stroke-width="3" stroke-linejoin="round">'+drawings[symbol]+
    (symbol==='🐇'||symbol==='🐕'?'<path d="M25 35v5M41 35v5M30 45h6" stroke-width="5"/>':'')+'</g></svg>';
  return prop(symbol==='👑'?'crown':symbol==='🥁'?'drum':'flag');
}
const stage='<div class="rs-set"><div class="rs-actors"></div><span class="rs-line"></span></div>';
function perform(root,[line,actors,movement],reduced){
  const group=root.querySelector('.rs-actors');
  group.className='rs-actors '+(movement||'');
  group.innerHTML=[...new Intl.Segmenter('en',{granularity:'grapheme'}).segment(actors)].map(({segment:s})=>'<span>'+puppet(s,movement)+'</span>').join('');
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

const icons={
  Leo:'🦁',Goose:'🪿',Queen:'👑',Dog:'🐕',Cat:'🐈',Rabbit:'🐇',Flag:'🚩',Drum:'🥁',Crown:'👑',Lantern:'🏮',Door:'🚪',Tree:'🌲',Star:'⭐'
};
const paths={jumps:'Arc',leaps:'Arc',waits:'Still',stomps:'Thump',creeps:'Quiet',tiptoes:'Quiet',spins:'Circle'};
export function pieces([line,actors,action]){
  if(action==='follow'||action==='still'){
    const [a,b]=line.split(/ follows | waits with /);
    return [a,action==='follow'?'follows':'waits with',b];
  }
  if(paths[action])return ['Leo',action,paths[action]];
  if(line.includes('flag')||line==='Plain crown')return [line.includes('crown')?'Crown':'Flag',line==='Two flags'?'Two':line.split(' ')[0]];
  if(line.includes('drum'))return ['Drum',line.split(' ')[0]];
  const pair=actors.includes('🚪')?['Lantern','Door']:actors.includes('⭐')?['Star','Tree']:['Crown','Drum'];
  return [pair[0],line,pair[1]];
}
export function buildSet(l){
  const scripts=l.cues.map(pieces),length=scripts[0].length;
  const items=Array.from(new Set(scripts.flat())).sort();
  if(length===2&&!items.includes('Plain'))items.push('Plain');
  const titles=length===2?['Prop','Detail']:paths[scripts[0][1]]?['Actor','Verb','Motion']:
    scripts[0][1]==='follows'||scripts[0][1]==='waits with'?['Follower','Action','Leader']:['Prop','Position','Partner'];
  const answer=scripts[l.answer[0]].map(s=>items.indexOf(s));
  return {scripts,items,titles,answer};
}
export function findCue(scripts,values){
  return scripts.findIndex(s=>s.every((v,i)=>v===values[i]));
}
export function launchQuest(container,quest,callbacks){
  let script=[];
  function mount(host,l,api){
    if(l.chapter===3)return delivery(host,l,api);
    const live=l.chapter===4,at=l.index;
    if(live&&at===0)script=finale.map(row=>row[1][2]);
    return field(host,{...l,chapterGuide:true},api,ctx=>{
      const {all,$,pause,controls,finish}=ctx;
      const {items,scripts,titles,answer}=buildSet(l);
      host.innerHTML='<div class="rs-studio"><div class="mt-goal">'+l.ask+'</div>'+stage+
        (live?'<div class="rs-strip">'+script.map((_,j)=>'<button data-fk="review" data-n="'+j+'"></button>').join('')+'</div>':'')+
        '<div class="rk-slots"></div><div class="rk-pool"></div><div class="gm-note" role="status"></div></div>'+
        controls(live&&at===4?'Showtime':'Set cue','<button data-fk="undo">Undo</button>'+(live?'<button data-fk="watch">Watch all</button>':''));
      const play=cue=>perform(host,cue,api.reduced);
      const props=rack(ctx,{items,size:titles.length,titles,tile:v=>(icons[v]?puppet(icons[v],'stand'):'')+'<b>'+v+'</b>',
        changed(values){
          animateCast($('.rk-slots'),api.reduced);
          const j=findCue(scripts,values);
          if(live){
            script[at]=l.cues[j]||finale[at][1][2];
            all('[data-fk=review]').forEach((b,i)=>{
              b.textContent=(i+1)+' · '+script[i][0];b.setAttribute('aria-current',i===at);
            });
          }
          const cast=values.filter(v=>icons[v]).map(v=>icons[v]).join('');
          play(l.cues[j]||(live&&!cast?script[at]:[values.map(v=>v||'…').join(' · '),cast]));
          $('.gm-note').textContent=j>=0?l.cues[j][0]:values.includes(null)?'Fill the stage slots to rehearse.':'This combination has no matching stage action.';
        }});
      animateCast($('.rk-pool'),api.reduced);
      function show(i,done){
        const cue=script[i];play([(i+1)+' · '+cue[0],...cue.slice(1)]);
        pause(1360,()=>i===4?done():show(i+1,done));
      }
      return {
        action(a,b){
          if(a==='review')play(script[+b.dataset.n]);
          else if(a==='watch')show(0,()=>play(script[at]));
          else props.action(a,b);
        },
        replay(){const j=findCue(scripts,props.values());if(j>=0)play(l.cues[j]);else api.say(l.ask)},
        check(){
          const values=props.values(),j=findCue(scripts,values);
          if(!l.valid.includes(j)){
            const i=values.findIndex((v,i)=>!l.valid.some(n=>scripts[n][i]===v));
            props.error(Math.max(0,i),'Check the '+titles[Math.max(0,i)].toLowerCase()+'. '+l.hint,l.ask);return;
          }
          if(live&&at===4){show(0,()=>finish(l.reward));return}
          play(l.cues[j]);pause(1110,()=>finish(l.reward));
        },
        hint(show){if(show)props.show(answer);api.say(l.hint+' '+scripts[l.answer[0]].join(' · '))},
        demo(auto){props.demo();if(!auto)api.say('Drag each piece onto its stage slot. Tap a filled slot to remove it.')},
        stop:props.stop
      };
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
    instruction:'Fill the stage slots. Tap a piece again to remove it.',
    rules:n=>n===3?['Swap words to match the script. Tap an end mark to hear the delivery.','Set the last beat to level for a period, rising for a question or strong for an exclamation.']:n===4?['Replay any numbered cue or watch all five. Change the highlighted cue.','Set each cue to keep it. Showtime plays your final script.']:['Drag or tap pieces into the labeled slots. Match a verb with its motion.','Keep the version that matches the script.'],
    endTitle:'A royal ovation',ending:'The queen rises to cheer. Leo bows, and the stage rolls away to its next show!'});
}
