import {launchAdventure} from './adventure.mjs';
import {field} from './field-kit.mjs';
import {slide,prop,focusMark} from './grammar-kit.mjs';
import {actor,animateCast} from './adventure-cast.mjs';
import {promptLine,stopNarration} from './narration.mjs';
import {recordings} from './narration-lines.mjs';

const chapters=[
  ['Dot','Quotation marks','Move the opening and closing marks around the spoken words only.'],
  ['Fennel','Speaker cues','Attach each script line to the puppet named in the interview.'],
  ['Marigold','Paragraph breaks','Join lines by one speaker. Start a new paragraph when another takes over.'],
  ['Tally','Voice','Use the director’s notes and the recording to set the final punctuation.'],
  ['Curtain call','Dress rehearsal','Assign the puppet, frame its words, change paragraphs and set the final mark.']
];
const acts=[[["Leo","Where is the stage crown?"],["Dot","I saw it backstage."],["Dot","It was on the cushion."],["Leo","Who came in next?"],["Dot","Fennel brought some ribbons."]],
  [["Leo","Did you move the crown?"],["Fennel","I only tied the bows."],["Fennel","Then a bell rang."],["Leo","Which bell?"],["Fennel","The bell on the cart!"]],
  [["Marigold","I pushed that cart."],["Leo","What did you carry?"],["Marigold","I carried the costumes."],["Marigold","Something sparkled inside."],["Leo","Did Tally see it?"]],
  [["Tally","I saw a flash!"],["Leo","Was it the crown?"],["Tally","I saw a golden point."],["Tally","It poked through a sleeve."],["Leo","Check the royal coat!"]],
  [["Dot","Here is the coat."],["Fennel","Try the other sleeve!"],["Marigold","Is that the crown?"],["Tally","We found it!"],["Leo","Let the play begin!"]]];
export const script=acts.flat();
const symbols=['.','?','!'];
const readings=['statement','question','exclamation'];
const sprite=name=>actor(name==='Marigold'?'Goose':name);
const voice=i=>promptLine('line'+i,undefined,'quill-lines');
const length=i=>Math.ceil(recordings['quill-lines']['line'+i][1]*1000)+430;
export function round(c){
  return acts[c].map(([name,text],k)=>{
    const i=c*5+k,previous=script[i-1];
    const cast=[name,...new Set([previous?.[0],chapters[c][0],'Leo','Dot','Fennel'].filter(v=>v&&v!==name&&v!=='Curtain call'))].slice(0,3);
    if(k%3)cast.unshift(...cast.splice(3-k%3));
    const tag=['said','said','added','called','said'][k];
    const prefix=k%2?'At the fair, '+name+' '+tag+',':name+' '+tag+',';
    const words=(prefix+' '+text.slice(0,-1)).split(' ');
    const answer={start:prefix.split(' ').length,end:words.length-1,who:name,
      mark:symbols.indexOf(text.at(-1)),gap:previous?.[0]!==name,prior:previous?.[0]||name};
    const initial={...answer};
    if(c===0||c===4){initial.start=k%2?1:0;initial.end=answer.end-1}
    if(c>0)initial.who='';
    if(c===1||c===2)initial.prior='';
    if(c===2||c===4)initial.gap=false;
    if(c===3||c===4)initial.mark=-1;
    return {c,k,i,name:'Line '+(k+1),intro:chapters[c][2],cast,previous,words,answer,initial,
      cue:'chapter'+c,chapterGuide:true};
  });
}
export function error(l,s){
  const a=l.answer;
  if(s.prior!==a.prior)return 'prior';
  if(s.who!==a.who)return 'who';
  if(s.start!==a.start)return 'start';
  if(s.end!==a.end)return 'end';
  if(s.gap!==a.gap)return 'gap';
  if(s.mark!==a.mark)return 'mark';
  return '';
}
export function printed(l,s){
  return l.words.map((w,i)=>(s.start===i?'“':'')+w+(i===l.words.length-1?(symbols[s.mark]||'_'):'')+(i===s.end?'”':'')).join(' ');
}
function create(ctx){
  const {l,host,api,$,all,controls,animate,pause,finish}=ctx;
  let s={...l.initial},selected=null,mark='start';
  const quotes=l.c===0||l.c===4,strings=l.c>0,paragraph=l.c===2||l.c===4,tone=l.c>=3;
  const interview=l.c===1||paragraph;
  const current=script[l.i][1];
  const direction=readings[l.answer.mark];
  const label=(key,txt)=>'<button data-fk="string" data-slot="'+key+'">'+txt+' · <b></b></button>';
  host.innerHTML='<div class="fk-world qc-world"><div class="fk-sign">'+l.intro+'</div>'+
    '<div class="qc-stage">'+l.cast.map((n,i)=>'<button data-fk="puppet" data-i="'+i+'" data-token="'+n+'" '+(strings?'':'disabled')+'>'+sprite(n)+'<b>'+n+'</b></button>').join('')+'</div>'+
    '<div class="qc-note">'+(interview?'<div>'+l.previous[0]+' · '+l.previous[1]+'</div>':'')+
    '<div>'+l.answer.who+' · '+current.slice(0,-1)+(tone?' ('+direction+')':current.at(-1))+'</div></div>'+
    (strings?'<div class="qc-tools">'+(l.c<=2?label('prior','First string'):'')+label('who',l.c<=2?'Next string':'Speaker')+'</div>':'')+
    (quotes?'<div class="qc-tools"><button data-fk="start" data-token="“">“ Open</button><button data-fk="end" data-token="”">” Close</button></div>'+
    '<div class="qc-line">'+l.words.map((w,i)=>'<button data-fk="word" data-i="'+i+'" aria-label="Word '+(i+1)+' '+w+'">'+w+'</button>').join('')+'</div>':'')+
    '<div class="gm-proof qc-page"></div><div class="qc-tools">'+
    (paragraph?'<button data-fk="break"></button>':'')+(tone?'<button data-fk="dial"></button>':'')+
    '<button data-fk="listen">Read line</button></div><div class="gm-note" role="status"></div></div>'+controls('Perform');
  const players=all('[data-fk=puppet]'),page=$('.qc-page'),cleanup=[];
  const player=n=>players[l.cast.indexOf(n)];
  function draw(msg){
    page.classList.remove('qc-fault');
    players.forEach((b,i)=>{
      b.setAttribute('aria-pressed',selected===i);
      b.classList.toggle('qc-live',l.cast[i]===s.who);
    });
    all('[data-fk=string]').forEach(b=>b.querySelector('b').textContent=s[b.dataset.slot]||'___');
    if(quotes){
      for(const key of ['start','end'])$('[data-fk='+key+']').setAttribute('aria-pressed',mark===key);
      all('[data-fk=word]').forEach((b,i)=>{
        b.textContent=(i===s.start?'“':'')+l.words[i]+(i===s.end?'”':'');
        b.classList.toggle('qc-framed',i>=s.start&&i<=s.end);
      });
    }
    if(tone)$('[data-fk=dial]').textContent='Turn dial · '+(symbols[s.mark]||'_');
    if(paragraph)$('[data-fk=break]').textContent=s.gap?'Join lines':'New paragraph';
    page.innerHTML=(paragraph?'<span>'+l.previous[0]+' said, “'+l.previous[1]+'”</span>':'')+
      '<span class="'+(paragraph&&s.gap?'qc-new':'')+'">'+printed(l,s)+'</span>';
    $('.gm-note').textContent=msg||(strings&&!s.who?'Tap a puppet, then attach its string.':quotes?'Move “ before a word or ” after one.':paragraph?'Check who speaks on each line.':'Turn the dial to set the final mark.');
  }
  function frame(key,i){
    s[key]=i;mark=key==='start'?'end':'start';api.sound.tick();draw();
  }
  function assign(i,key){
    if(i===null){draw('Choose a puppet first.');return}
    s[key]=l.cast[i];selected=null;api.sound.place();draw();focusMark(ctx,players[i]);
  }
  if(strings)players.forEach((b,i)=>cleanup.push(slide(ctx,b,'[data-fk=string]',to=>assign(i,to.dataset.slot))));
  if(quotes)for(const key of ['start','end'])cleanup.push(slide(ctx,$('[data-fk='+key+']'),'[data-fk=word]',to=>frame(key,+to.dataset.i)));
  function read(){
    voice(l.i);
    const p=player(s.who||l.answer.who);
    animate(p.querySelector('canvas'),[{translate:'0 0'},{translate:'0 -8%'},{translate:'0 0'}],460,{iterations:Math.max(1,Math.floor(length(l.i)/540))});
  }
  const feedback={
    who:'Attach the current line to '+l.answer.who+'.',prior:'The previous line belongs to '+l.answer.prior+'.',
    start:'Leave the narrator’s tag outside. Open before “'+l.words[l.answer.start]+'”.',
    end:'Close after the final word and its punctuation.',gap:l.answer.gap?'A new speaker needs a new paragraph.':'Keep the same speaker’s words together.',
    mark:'Listen for a '+direction+'. Set the final mark to '+symbols[l.answer.mark]
  };
  draw();animateCast(host,api.reduced);
  return {
    action(a,b){
      if(a==='word')frame(mark,+b.dataset.i);
      if(a==='start'||a==='end'){mark=a;draw('Tap a word to place the '+(a==='start'?'opening':'closing')+' mark.')}
      if(a==='puppet'){selected=+b.dataset.i;draw('Attach '+l.cast[selected]+' to the matching string.')}
      if(a==='string')assign(selected,b.dataset.slot);
      if(a==='break'){s.gap=!s.gap;api.sound.tick();draw();focusMark(ctx,page)}
      if(a==='dial'){s.mark=(s.mark+1)%3;api.sound.tick();draw();focusMark(ctx,b)}
      if(a==='listen')read();
    },
    check(){
      const fault=error(l,s);
      if(fault){
        draw(feedback[fault]);page.classList.add('qc-fault');
        const puppet=player(s[fault])||page;
        animate(puppet,[{translate:'0 0'},{translate:'-7px 0'},{translate:'7px 0'},{translate:'0 0'}],460);
        api.miss(feedback[fault],'Check the highlighted script.');return;
      }
      draw('On stage · '+s.who);read();
      const bubble=document.createElement('div');
      bubble.className='qc-bubble';bubble.textContent=s.who+' · '+current;
      $('.qc-stage').append(bubble);animate(bubble,[{opacity:0},{opacity:1}],280);
      pause(length(l.i),()=>finish(printed(l,s)));
    },
    demo(auto){
      const b=quotes?$('[data-fk=start]'):players[0];
      animate(b,[{translate:'0 0'},{translate:'0 65%'},{translate:'0 0'}],940);
      if(!auto)api.say(quotes?'Tap Open and its first word, then Close and its last word.':'Tap a puppet, then its string. Check the script below.');
    },
    hint(show){
      if(show){s={...l.answer};selected=null;draw('Ready to perform.')}
      api.say((s.prior!==l.answer.prior?l.answer.prior+' first. ':'')+printed(l,l.answer)+(paragraph?(l.answer.gap?' New paragraph.':' Same paragraph.'):''));
    },stop(){cleanup.forEach(fn=>fn())}
  };
}
function rehearsal(panel){
  const screen=panel.querySelector('.qc-screen');
  if(!screen)return;
  const button=panel.querySelector('.qc-play'),quiet=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let index=0,timer;
  function play(){
    if(!screen.isConnected)return;
    if(index===script.length){index=0;timer=null;button.textContent='Replay the play';return}
    const [name,text]=script[index];
    screen.innerHTML=sprite(name)+'<div><b>'+name+'</b> “'+text+'”</div>'+(index>=22?prop('crown'):'');
    animateCast(screen,quiet);voice(index);
    timer=setTimeout(play,length(index++));
  }
  function halt(){clearTimeout(timer);timer=null;stopNarration()}
  button.onclick=()=>{
    if(timer){halt();button.textContent='Resume play';index=Math.max(0,index-1);return}
    button.textContent='Pause play';play();
  };
  return {destroy:halt};
}
export function launchQuest(c,q,cb){
  return launchAdventure(c,q,cb,{chapters,unit:'Line',round,
    goal:'Find the missing stage crown by directing four interviews.',
    completed:chapters.map(([name])=>name+'’s scene is ready.'),
    endTitle:'The missing crown',ending:'All five scenes are ready. Watch the play on the chapter map.',
    log:'<section class="qc-review"><div class="qc-screen" aria-live="polite">The Missing Crown</div><button class="button gold qc-play">Watch the play</button></section>',
    rehearsal,
    rules:c=>[chapters[c][2],c===0?'Tap Open and the first spoken word, then Close and the last. You can drag either mark.':
      'Tap a puppet and its string. Use Read line to listen. Perform tests your edits.'],
    mount:(host,l,api)=>field(host,l,api,create)});
}
