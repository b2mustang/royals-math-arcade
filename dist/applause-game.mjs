import {actor,animateCast} from './adventure-cast.mjs';
import {board,launchAdventure} from './adventure.mjs';
import {promptLine,stopNarration} from './narration.mjs';

const lines=["You found it","The queen is here","We can fly","That is my hat","The gates are open"];
const marks=['.','?','!'], moods=['State a fact calmly','Ask for an answer','Shout with excitement'];
const labels=['Period','Question mark','Exclamation point'];
const voices=['Calm statement','Question','Excited exclamation'];
const reactions=['stand','scared','cheer'];
export const key=(i,j)=>'say'+i+j;
export function round(n,rng){
  const directions=rng.shuffle([0,1,2,rng.int(0,2),rng.int(0,2)]);
  return rng.shuffle(lines).map((line,index)=>{
    const target=directions[index];
    return {line,id:lines.indexOf(line),ask:moods[target]+'.',options:marks,answer:[target],
      hint:['End a plain statement with a period.','Look for the curved question mark.','An exclamation point adds energy!'][target],
      reward:line+marks[target]+' · '+voices[target]};
  });
}
export function delivery(host,l,api,extra={}){
  const read=j=>promptLine(key(l.id,j),null,'pause-for-applause');
  let mark;
  const ui={
    scene:'<div class="pa-theater"><span class="pa-face" aria-hidden="true"></span><strong></strong></div>',
    tools:'<button data-do="hear">Hear line</button>',
    tile:(m,i)=>'<b class="pa-mark">'+m+'</b>'+labels[i],
    preview:(vals,ch)=>{
      mark=ch[0];
      const face=host.querySelector('.pa-face');
      host.querySelector('.pa-theater strong').textContent=l.line+(vals[0]||' ___');
      face.innerHTML=actor('Dot',reactions[mark]||'stand');
      animateCast(face,api.reduced);
      if(!api.reduced&&mark!=null)face.animate([{transform:'translateY(7px) rotate(-7deg)'},{transform:'translateY(0)'}],300);
      return voices[mark]||'Try a mark';
    },
    select:(i,ch)=>{if(ch.length)read(i);else stopNarration();},
    action:name=>{if(name==='hear'&&mark!=null)read(mark);else api.say('Choose a mark to hear the line.');},
    miss:([i])=>voices[i]+'. Try another ending.',
    confirm:'Perform',title:'Bravo!',...extra
  };
  return board(host,l,api,ui);
}
export function launchQuest(container,quest,callbacks){
  return launchAdventure(container,quest,callbacks,{mount:delivery,round,unit:'Line',goal:'How should the actor say it?',
    chapters:[['Royal Theater','Punctuation','Give five lines the right ending to match the direction.']],
    instruction:'Choose a mark to hear it. Try another to compare.',
    rules:()=>['Listen and watch the face. Read the direction under the line.','Press Perform when the expression matches.'],
    ending:'Five lines, three kinds of expression. Take a bow!'});
}
