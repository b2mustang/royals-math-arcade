import {actor,animateCast} from './adventure-cast.mjs';
import {field} from './field-kit.mjs';
import {slide} from './grammar-kit.mjs';
import {launchAdventure} from './adventure.mjs';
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
// Each word carries a beat. Shape the last beat before playing the line.
const gestures=['level','rising','strong'];
export function checkPerformance(l,words,mark,curve){
  const script=l.line.split(' ');
  const first=script.findIndex((word,i)=>word!==words[i]);
  if(first!==-1)return 'Repair word '+(first+1)+' in the script.';
  if(mark==null)return 'Set a mark on the last beat.';
  if(curve!==mark)return labels[mark]+' needs a '+gestures[mark]+' ending. Shape the last beat.';
  if(mark!==l.answer[0])return voices[mark]+'. The director wants you to '+moods[l.answer[0]].toLowerCase()+'.';
  return '';
}
export function delivery(host,l,api){
  return field(host,{...l,chapterGuide:true,title:'Bravo!'},api,ctx=>{
    const {all,$,controls,animate,pause,finish}=ctx;
    let mark=null,curve=0,held=null;
    const script=l.line.split(' '),words=script.slice(),i=l.index%(words.length-1);
    [words[i],words[i+1]]=[words[i+1],words[i]];
    host.innerHTML='<div class="fk-world pc-hall"><div class="fk-sign">'+l.ask+'</div>'+
      '<div class="pc-live"><div></div><b>'+l.line+' ___</b></div>'+
      '<div class="pc-score">'+script.map((_,j)=>'<button data-fk="beatWord" data-n="'+j+'"></button>').join('')+
      '<button data-fk="end" aria-label="Final mark"></button></div>'+
      '<div class="bk-kit">'+marks.map((m,j)=>'<button data-fk="mark" data-token="'+m+'" data-n="'+j+'" aria-label="'+labels[j]+'">'+m+'</button>').join('')+
      '<button data-fk="shape">Last beat</button></div>'+
      '<div class="gm-note" role="status"></div></div>'+controls('Perform');
    const tiles=all('[data-fk=beatWord]'),ending=$('[data-fk=end]'),face=$('.pc-live div'),shape=$('[data-fk=shape]');
    function pose(m){
      face.innerHTML=actor('Dot',reactions[m]||'stand');animateCast(face,api.reduced);
    }
    function draw(msg){
      tiles.forEach((b,j)=>{
        b.textContent=words[j];b.dataset.token=words[j];b.setAttribute('aria-pressed',j===held);
        b.classList.toggle('pc-out',words[j]!==script[j]);
      });
      ending.textContent=marks[mark]||'…';
      ending.setAttribute('aria-label','Final mark · '+(labels[mark]||'empty'));
      shape.textContent='Last beat · '+gestures[curve]+' '+['→','↗','✦'][curve];
      ending.className='pc-end'+curve;
      $('.gm-note').textContent=msg||'Swap words to match the script. Set the end mark and shape the last beat.';
    }
    function swap(a,b){
      [words[a],words[b]]=[words[b],words[a]];
      held=null;api.sound.place();draw();
      animate(tiles[b],[{translate:'0 -13px'},{translate:'0 0'}],330);
    }
    function hear(){
      if(mark==null){draw('Place a punctuation mark first.');return}
      promptLine(key(l.id,mark),null,'pause-for-applause');
      pose(mark);
      tiles.concat(ending).forEach((b,j)=>animate(b,[{translate:'0 0'},{translate:'0 -12px',filter:'brightness(1.55)'},{translate:'0 0'}],360,{delay:260*j}));
      draw(voices[mark]+' · '+l.line+marks[mark]);
    }
    function stamp(j){mark=j;held=null;hear()}
    const clean=tiles.map((b,j)=>slide(ctx,b,'[data-fk=beatWord]',el=>swap(j,+el.dataset.n)));
    all('[data-fk=mark]').forEach((b,j)=>clean.push(slide(ctx,b,'[data-fk=end]',()=>stamp(j))));
    pose();draw();
    return {
      replay:hear,
      action(a,b){
        const j=+b.dataset.n;
        if(a==='beatWord'){if(held==null){held=j;draw()}else swap(held,j)}
        if(a==='mark')stamp(j);
        if(a==='end')hear();
        if(a==='shape'){curve=(curve+1)%3;draw();api.sound.tick();animate(ending,[{scale:1.3},{scale:1}],270)}
      },
      check(){
        const msg=checkPerformance(l,words,mark,curve);
        if(msg){draw(msg);api.miss(msg,l.hint);return}
        hear();animate(face,[{rotate:'0deg'},{rotate:'-12deg',translate:'0 -10%'},{rotate:'0deg'}],1350);
        pause(2350,()=>finish(l.reward));
      },
      demo(auto){
        animate(tiles[i],[{translate:'0 0'},{translate:'40% -14px'},{translate:'0 0'}],950);
        if(!auto)api.say('Tap two words to swap them. A period stays level, a question rises and an exclamation lands strong.');
      },
      hint(show){
        if(show){words.splice(0,words.length,...script);curve=l.answer[0];stamp(curve)}
        api.say(l.hint+' Use a '+gestures[l.answer[0]]+' beat.');
      },
      stop(){stopNarration();clean.forEach(fn=>fn())}
    };
  });
}
export function launchQuest(container,quest,callbacks){
  return launchAdventure(container,quest,callbacks,{mount:delivery,round,unit:'Line',goal:'How should the actor say it?',
    chapters:[['Royal Theater','Punctuation','Give five lines the right ending to match the direction.']],
    instruction:'Tap two words to swap them. Set a mark and change the last beat.',
    rules:()=>['Match the script by swapping the mixed-up words. Tap or drag an end mark to hear the line.','Cycle the last beat to level for a period, rising for a question or strong for an exclamation. Then perform.'],
    ending:'Five lines, three kinds of expression. Take a bow!'});
}
