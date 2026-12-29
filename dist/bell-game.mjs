import {actor,animateCast} from './adventure-cast.mjs';
import {board,launchAdventure} from './adventure.mjs';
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

function mount(host,l,api) {
  const c=l.chapter;
  let timer;
  const caption=()=>host.querySelector('.bm-note');
  const cancel=()=>clearTimeout(timer);
  const account=c===2?loft:c===1?fennel:dot;
  const signal=(label,pitch)=>{
    host.querySelector('.bm-bell').textContent='🔔';
    caption().textContent=label;
    api.sound.tone(pitch,.78,'sine',.14);
    if(!api.reduced) host.querySelector('.bm-bell').animate([{transform:'rotate(-24deg)'},{transform:'rotate(18deg)'},{transform:'rotate(0)'}],610);
  };
  const controls=board(host,l,api,{
    scene:'<div class="bm-night"><span class="bm-bell" aria-hidden="true">'+(c===2?'🔔':actor(c===1?'Fennel':'Dot'))+'</span><div class="bm-note" aria-live="polite">'+account+'</div></div>',
    tools:(c===2?'<button data-do="rope">Pull rope</button><button data-do="clapper">Tap clapper</button>':
      (c===1?'':'<button data-do="dot">Dot</button>')+(c?'<button data-do="fennel">Fennel</button>':''))+
      (c===1||c===4?'<button data-do="play">Replay</button>':'')+(c===4?'<button data-do="echo">Try echo</button>':''),
    action:name=>{
      cancel();
      if(name==='dot'||name==='fennel'){
        host.querySelector('.bm-bell').innerHTML=actor(name==='dot'?'Dot':'Fennel');
        animateCast(host,api.reduced);
        caption().textContent=name==='dot'?dot:fennel;promptLine(name);return;
      }
      if(c===2){
        signal(name==='rope'?'Rope pulls → bell tips → clapper strikes':'Clapper hits rim → ring!',580);
        timer=setTimeout(()=>caption().textContent=loft,2000);return;
      }
      const echo=name==='echo';
      signal('① Tower rings · Ferry tied to dock',580);
      timer=setTimeout(()=>{
        caption().textContent=echo?'Ferry stays still':'Ferry turns and sails away';
        timer=setTimeout(()=>signal(echo?'② Echo · Sound returns from the same wall':'② Second ring · Sound moves away with the ferry',echo?580:845),1250);
      },1250);
    },
    accept:choice=>l.proof?explanations(l,choice).length===1:choice.every((v,i)=>v===l.answer[i]),
    preview:(v,ch)=>l.proof?(explanations(l,ch).length===1?'1 explanation fits':explanations(l,ch).length+' explanations fit'):l.sequence?v.join(' → ')||'1 · 2 · 3':'',
    confirm:l.proof?'Publish':'Check',destroy:cancel,lock:on=>{if(on)cancel();},win:done=>{cancel();done();}
  });
  animateCast(host,api.reduced);
  return controls;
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
    instruction:'Read the note above. Tap choices in order for a timeline.',
    rules:c=>[c===2?'Pull the rope or tap the clapper to test the bell.':'Choose a witness to read and hear the account.',c===4?'Try Replay and Try echo. Which matches the story?':'Choose an answer, or tap each event in order. Press Check.'],
    endTitle:'The Canal Gazette',ending:'One pull, two bells! At moonrise the tower signaled the ferry. The crew answered with their own bell as they sailed away.'});
}
