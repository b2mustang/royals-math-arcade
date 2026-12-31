import {actor,animateCast} from './adventure-cast.mjs';
import {field} from './field-kit.mjs';
import {rack} from './piece-rack.mjs';
import {launchAdventure} from './adventure.mjs';
import {remaining} from './clues-game.mjs';
import {promptLine} from './narration.mjs';

const dot='Dot saw the keeper climb the steps, light a lamp, then pull the rope once. The tower rang as the moon rose. A mirror flashed just after the ring.';
const fennel='Fennel watched from the canal. The ferry was tied up until the tower rang. The ferry turned just before the second ring. That sound moved away with the boat.';
const loft='The rope tipped the bell. Inside, a metal clapper struck the rim. The ring was a signal. It told the crew to leave. A wall sent back a copy of the sound, an echo.';
const tasks=[
 [
 ['Put the keeper’s steps in order.',['Climb','Light lamp','Pull rope'],'Start on the stairs.'],
 ['What did the keeper light?','A lamp','A candle|A fire','Read the action just before the pull.'],
 ['How many pulls did Dot see?','One','Two|Three','Look for the word “once.”'],
 ['Which detail tells when the tower rang?','The moon rose','A mirror flashed|The lamp went out','Look for “as.”'],
 ['Order the three events.',['Light lamp','Tower rings','Mirror flashes'],'The flash came last.']
 ],[
 ['What happened before the first ring?','Ferry tied up','Ferry turned|Ferry left','Look for “until.”'],
 ['When could the ferry leave?','After the tower rang','Before the tower rang|Before the lamp was lit','It had to wait for the signal.'],
 ['Which came just before the second ring?','The turn','The climb|The rope pull','Read what the ferry did.'],
 ['What moved as the ferry left?','The second sound','The tower|The moon','Follow the sound.'],
 ['Rebuild the canal timeline.',['Tower rings','Ferry turns','Second ring'],'The turn was between the rings.']
 ],[
 ['Which part tips the bell?','Rope','Rim|Clapper','The keeper pulls it.'],
 ['What is a clapper?','Metal striker','Crew member|Cord','What strikes the bell from inside?'],
 ['Where does the clapper hit?','The rim','The wall|The rope','Find the word after “struck.”'],
 ['What does signal mean here?','A message','A boat|A metal part','The ring tells the crew something.'],
 ['What is an echo?','A sound sent back','A second person|A fresh signal','Look for a copy of the sound.']
 ],[
 ['What did Dot see after the tower rang?','A flash','A second pull|A boat turned','Use Dot’s note about the mirror.'],
 ['What did Fennel see before the second sound?','The boat turned','A mirror flashed|A rope broke','Find the boat in the canal account.'],
 ['Which event links both accounts?','The tower rang','A lamp went out|The keeper waved','Find the same words in each account.'],
 ['Which detail rules out two rope pulls?','Dot saw one pull','Fennel saw a boat|The moon rose','Look for the witness at the tower.'],
 ['Combine both accounts in order.',['Rope pull','Tower rings','Ferry turns'],'Fennel says the ferry had to wait.']
 ],[
 ['Set the first signal. Who began?','The tower','The ferry|A sailor','The boat waited for this sound.'],
 ['What must happen between the rings?','The ferry turns','The keeper climbs|The lamp is lit','Read Fennel’s note.'],
 ['Try an echo. Which fact does it fail to explain?','The sound traveled with the boat','The tower rang once|The boat was tied up','A fixed wall would send sound back from the same place.'],
 ['Stage the night in order.',['Tower calls','Boat turns','Boat answers'],'The second sound moved with the ferry.'],
 ['Pin the two lines that prove the tower called and the ferry answered.',
   ['The ferry waited for the tower.','The second ring moved with the ferry.'],'The moon was rising.','Find one clue about order and one about the source.']
 ]
];
export function round(c,rng){
  return tasks[c].map(([ask,correct,other,tip],i)=>{
    const proof=c===4&&i===4, sequence=Array.isArray(correct)&&!proof;
    const solution=Array.isArray(correct)?correct:[correct];
    const options=rng.shuffle(solution.concat(sequence?[]:other.split('|')));
    return {ask,proof,sequence,options,answer:solution.map(s=>options.indexOf(s)),hint:tip||other,
      reward:proof?'Case closed! The tower called and the ferry answered.':solution.join(' → ')+'. That fits the account!'};
  });
}
const theories=['Tower calls, ferry answers','Tower calls, wall echoes','Ferry calls first'].map((name,id)=>({id,name}));
export function explanations(l,choice){
  return remaining(theories,choice.map(i=>[[0,1],[0,2],[0,1,2]][l.answer.includes(i)?l.answer.indexOf(i):2]));
}

const timeline=['Keeper climbs','Lamp lit','Rope pulled','Tower rings','Mirror flashes','Ferry turns','Second ring'];
const mechanism=['Rope','Bell tips','Clapper','Rim','Signal','Echo'];
// One or more strips of the actual witness transcript support each observation.
// Each row records the time to inspect, witness, and evidence within that account.
const evidence=[
 [[2,0,'pull the rope once'],[1,0,'light a lamp'],[2,0,'pull the rope once'],[3,0,'as the moon rose'],[4,0,'A mirror flashed']],
 [[0,1,'The ferry was tied up'],[3,1,'until the tower rang'],[5,1,'The ferry turned'],[6,1,'That sound moved away with the boat'],[6,1,'just before the second ring']],
 [[0,2,'The rope'],[2,2,'a metal clapper'],[3,2,'struck the rim'],[4,2,'It told the crew to leave'],[5,2,'a copy of the sound']],
 [[4,0,'A mirror flashed'],[5,1,'The ferry turned'],[3,0,'The tower rang'],[2,0,'pull the rope once'],[5,1,'The ferry turned']],
 [[3,1,'until the tower rang'],[5,1,'The ferry turned'],[6,1,'That sound moved away with the boat'],[6,1,'That sound moved away with the boat'],[6,1,'That sound moved away with the boat']]
];
export const strips=[
  ['Dot saw the keeper','climb the steps,','light a lamp,','then','pull the rope once.','The tower rang','as the moon rose.','A mirror flashed','just after the ring.'],
  ['Fennel watched from the canal.','The ferry was tied up','until the tower rang.','The ferry turned','just before the second ring.','That sound moved away with the boat.'],
  ['The rope','tipped the bell.','Inside,','a metal clapper','struck the rim.','The ring was a signal.','It told the crew to leave.','A wall sent back','a copy of the sound,','an echo.']
];
export function observation(c,i){
  const [at,witness,quote]=evidence[c][i];
  return {at,witness,quote,part:strips[witness].findIndex(s=>s.startsWith(quote))};
}
const tower='<svg viewBox="0 0 128 154" aria-hidden="true"><g stroke="#342142" stroke-width="4" stroke-linejoin="round">'+
  '<path fill="#985037" d="M22 151V50H106V151Z"/><path fill="#29365e" d="M36 151V72A28 28 0 0 1 92 72V151Z"/><path fill="#468692" d="M5 50L63 4L123 50Z"/>'+
  '<path class="bm-cord" d="M52 90V148" stroke="#ffcd74"/><g class="bm-brass"><path fill="#ffcc4e" d="M38 102Q45 93 45 76A19 19 0 0 1 83 76Q83 95 90 102Z"/><circle class="bm-hit" fill="#ef7939" cx="64" cy="108" r="7"/></g></g></svg>';
const ferry='<svg viewBox="0 0 118 70" aria-hidden="true"><g stroke="#321d39" stroke-width="4" stroke-linejoin="round"><path fill="#ecb360" d="M3 45H114L94 65H19Z"/><path fill="#c35747" d="M24 43V16H86V43Z"/><path stroke="#ffeb98" stroke-width="13" d="M38 23V37M55 23V37M72 23V37"/></g></svg>';
function mount(host,l,api){
  const c=l.chapter,labels=c===2?mechanism:timeline,required=observation(c,l.index);
  return field(host,{...l,chapterGuide:true},api,ctx=>{
    const {all,$,finish,animate,pause,controls}=ctx;
    let at=0,witness=c===2?2:c===1?1:0,pin=null;
    const order=l.sequence||l.proof;
    const controlsFor=c===2?'<button data-fk="rope">Pull rope</button><button data-fk="clapper">Tap clapper</button>':
      (c===1?'':'<button data-fk="dot">Dot</button>')+(c===0?'':'<button data-fk="fennel">Fennel</button>');
    host.innerHTML='<div class="fk-world bt-canal"><div class="mt-goal">'+l.ask+'</div>'+
      '<div class="bt-show"><div class="bt-tower">'+tower+'</div><div class="bt-ferry">'+ferry+'</div><div class="bt-wave"></div><div class="bt-cast"></div><b></b></div>'+
      '<div class="bk-kit"><button data-fk="previous">←</button><input type="range" aria-label="Observation" min="0" max="'+(labels.length-1)+'" value="0"><button data-fk="forward">→</button>'+controlsFor+
      (c===4?'<button data-fk="echo">Try echo</button><button data-fk="watch">Replay</button>':'')+'</div>'+
      '<div class="bt-source"></div><div class="bt-pin"></div>'+(order?'<div class="rk-slots"></div><div class="rk-pool"></div>':'')+
      '<div class="gm-note" role="status"></div></div>'+controls(l.proof?'Publish':'Check');
    const gauge=$('input'),wave=$('.bt-wave'),boat=$('.bt-ferry'),bell=$('.bm-brass');
    function show(t,echo=false){
      at=Math.max(0,Math.min(labels.length-1,t));
      gauge.value=at;gauge.setAttribute('aria-valuetext',labels[at]);
      $('.bt-show b').textContent=(at+1)+' · '+(echo?'Wall echo':labels[at]);
      const sound=c===2?at>=3:at===3||at===6;
      boat.hidden=c===2;boat.style.left=(at===6?76:at===5?53:34)+'%';
      boat.style.scale=at>=5?'1 1':'-1 1';
      wave.hidden=!sound;
      wave.style.left=(c!==2&&at===6&&!echo?84:16)+'%';
      $('.bt-tower').classList.toggle('bt-lit',c===2||at>=1);
      $('.bt-tower').classList.toggle('bt-flash',c!==2&&at===4);
      bell.style.rotate=c===2&&at===1?'27deg':'0deg';
      if(sound){
        api.sound.tone(!echo&&c!==2&&at===6?845:580,.48,'sine',.075);
        animate(wave,[{scale:.25,opacity:1},{scale:2.3,opacity:.25}],820);
        if(c===2||at===3)animate(bell,[{rotate:'-23deg'},{rotate:'19deg'},{rotate:'0deg'}],650);
      }
      if(c===2&&at===2)animate($('.bm-hit'),[{translate:'-14px 0'},{translate:'14px 0'},{translate:'0 0'}],610);
      if(at===(c===2?0:2))animate($('.bm-cord'),[{translate:'0 0'},{translate:'0 9px'},{translate:'0 0'}],580);
    }
    function source(){
      $('.bt-cast').innerHTML=witness===2?'':actor(witness?'Fennel':'Dot');
      animateCast($('.bt-cast'),api.reduced);
      $('.bt-source').innerHTML=strips[witness].map((s,i)=>'<button data-fk="quote" data-n="'+i+'">'+s+'</button>').join(' ');
      mark();
    }
    function mark(){
      all('[data-fk=quote]').forEach((b,i)=>b.setAttribute('aria-pressed',pin?.owner===witness&&pin.i===i));
      $('.bt-pin').textContent=pin?['Dot','Fennel','Workshop'][pin.owner]+' · '+strips[pin.owner][pin.i]:'Tap a phrase to pin evidence.';
    }
    function hear(){if(witness<2)promptLine(witness?'fennel':'dot');else api.say(loft)}
    const tray=order?rack(ctx,{items:l.options,size:l.answer.length,tile:v=>v}):null;
    function play(echo){
      show(3);pause(840,()=>{show(5);pause(840,()=>show(6,echo))});
    }
    gauge.oninput=()=>{if(ctx.active()){api.touch();show(+gauge.value)}};
    const task=order?'Arrange the cards and move to the last event they describe. Pin its evidence.':'Pin a supporting phrase. Slide to the matching event or part.';
    $('.gm-note').textContent=task;
    source();show(0);
    return {
      replay:hear,
      action(a,b){
        if(a==='previous'||a==='forward')show(at+(a==='previous'?-1:1));
        if(a==='dot'||a==='fennel'){witness=Number(a==='fennel');source();hear()}
        if(a==='quote'){pin={owner:witness,i:+b.dataset.n};mark();api.sound.place()}
        if(a==='rope'){show(0);pause(520,()=>{show(1);pause(530,()=>{show(2);pause(480,()=>show(3))})})}
        if(a==='clapper')show(2);
        if(a==='echo'||a==='watch')play(a==='echo');
        tray?.action(a,b);
      },
      check(){
        if(tray){
          const bad=tray.slots.findIndex((v,i)=>l.proof?!l.answer.includes(v):v!==l.answer[i]);
          if(bad!==-1){tray.error(bad,'Check card '+(bad+1)+'. '+l.hint,l.hint);return}
        }
        const second=c===3&&l.index===2&&pin?.owner===1&&pin.i===2;
        const echo=c===2&&l.index===4&&pin?.owner===2&&[7,9].includes(pin.i);
        if(!second&&!echo&&(!pin||pin.owner!==required.witness||pin.i!==required.part)){
          const msg='Pin the supporting words in '+['Dot’s account','Fennel’s account','the workshop notes'][required.witness]+'.';
          api.miss(msg,l.hint);$('.gm-note').textContent=msg;return;
        }
        if(at!==required.at&&!(c===1&&l.index===0&&at<3)){
          const msg='Keep the pin. Move '+(at<required.at?'forward':'back')+' on the strip.';
          api.miss(msg,l.hint);$('.gm-note').textContent=msg;return;
        }
        show(at);pause(820,()=>finish(l.reward));
      },
      hint(reveal){
        if(reveal){tray?.show(l.answer);witness=required.witness;pin={owner:witness,i:required.part};source();show(required.at)}
        api.say('Pin “'+required.quote+'” at '+labels[required.at]+'. '+l.hint);
      },
      demo(auto){animate(gauge,[{scale:1},{scale:1.12},{scale:1}],780);if(!auto)api.say(task)},
      stop(){tray?.stop()}
    };
  });
}
export function launchQuest(container,quest,callbacks){
  return launchAdventure(container,quest,callbacks,{mount,round,unit:'Clue',goal:'One pull. Two rings. What happened?',
    chapters:[
      ['Tower Steps','Sequence','Dot watched from the tower. Rebuild the evening.'],
      ['Canal Landing','Timing','Fennel watched from the canal. Track the ferry.'],
      ['Clockmaker’s Loft','Context','Try a model bell. What do the workshop notes mean?'],
      ['Lock Gate','Compare','Read both accounts and look for where they agree.'],
      ['Night Replay','Explain','Test the echo theory and publish your account.']],
    completed:['The keeper pulled once.','The second ring moved away.','A signal carries a message.','Both witnesses heard the tower.'],
    instruction:'Move the slider to the event. Pin the phrase that supports it.',
    rules:c=>[c===2?'Pull the rope or tap the clapper to test the bell.':'Choose a witness to read and hear the account.',c===4?'Try Replay and Try echo. Which matches the story?':'Arrange cards when shown. Pin a phrase and move the slider to the matching event. For a timeline use its last event.'],
    endTitle:'The Canal Gazette',ending:'One pull, two bells! At moonrise the tower signaled the ferry. The crew answered with their own bell as they sailed away.'});
}
