import {mini} from './field-kit.mjs';
import {keyboard,bind,diff,edit,strip,nudge} from './type-workshop.mjs';
import {actor,animateCast} from './adventure-cast.mjs';
import {narrationEnabled,stopNarration} from './narration.mjs';
import {recordings} from './narration-lines.mjs';
import {recordedVoice} from './sound.mjs';

const tasks={
  'spacebar-skaters':[
    ['go now'],['on the ice'],['two skates','twoskates'],['we glide','we  glide'],['meet at noon','meetat  noon']],
  'backspace-smith':[
    ['gold','goold'],['gate','gatte'],['crown','cron'],['silver','silber'],['royal shield','royyal shild']],
  'storm-signal':[['27'],['075'],['08:45'],['#3!'],['#8 19:30!','#6 19:03!']],
  'ribbon-loom':[['fjfjfj'],['dkdkdk'],['ffjjffjj'],['ruru tutu'],['fj dk ru fj']],
  'echo-telegraph':[['red hat'],['ring the bell'],['meet at noon'],['the boat is here'],['send five blue flags']]
};
const info={
  'spacebar-skaters':['Pond','Winter Pond','Word spacing','Glide','Separate the words to lay safe ice.','Use the spacebar between words. Each cut makes a new lane.','The skaters reached the lights.'],
  'backspace-smith':['Sign','Repair Forge','Cursor control','Polish','Repair the metal signs.','Backspace lifts the tile to the left. Delete lifts the tile to the right.','All five signs shine!'],
  'storm-signal':['Signal','Beacon Cliff','Numbers and symbols','Signal','Light the way through a storm.','Copy the lighthouse code. Type numbers and punctuation exactly.','The fleet followed your signals.'],
  'ribbon-loom':['Stripe','Silk Workshop','Accuracy and pacing','Weave','Make a banner one stitch at a time.','Follow the pattern at your own pace. A loose loop marks a mismatch.','Your banner flies above the fair.'],
  'echo-telegraph':['Tape','Echo Valley','Transcription','Send','Type the spoken messages.','Use lowercase and spaces. Replay one word on the reel or reveal the written message.','Five messages reached the palace.']
};
const cuts=[[0,.78],[0,.8,1.26],[0,.74,1.17],[0,.25,.92,1.52],[0,.52,1.09,1.565]];
// Per-word replay offsets, measured relative to the five spoken messages.
export function wordClip(l,i){
  const [s,d]=recordings['echo-telegraph'][l.cue],t=cuts[l.k];
  const a=t[i],b=t[i+1]??d;
  return [+(s+a).toFixed(4),+(b-a).toFixed(4)];
}
export function round(kind){
  return tasks[kind].map(([target,start=''],k)=>({kind,k,target,start,cue:'step'+k,intro:info[kind][5]}));
}
export function lane(value){
  return value.split(' ').map((word,i)=>'<span style="--lane:'+i+'" class="'+(word?'':'ks-gap')+'">'+(word||'×')+'</span>').join('');
}
export function bearing(s){
  const digits=s.replace(/\D/g,'');
  return Number(digits.slice(0,3))%360;
}
export function cadence(times){
  const steps=times.slice(1).map((t,i)=>Math.max(0,t-times[i])).filter(v=>v>0);
  if(steps.length<2)return '';
  const mean=steps.reduce((a,b)=>a+b)/steps.length;
  return steps.every(v=>Math.abs(v-mean)<mean*.52)?'Even rhythm':'Try a relaxed, steady rhythm';
}
const hammer='<svg viewBox="0 0 100 100"><g stroke="#392139" stroke-width="4"><path fill="#bf6635" d="M44 25H57V93H44Z"/><rect x="14" y="7" width="72" height="34" rx="7" fill="#8fa7c8"/><path fill="#f9c66a" d="M39 8H62V40H39Z"/></g></svg>';
function create(ctx){
  const {l,host,$,all,animate,pause,finish,api,controls}=ctx;
  const {kind,target,k}=l,skate=kind==='spacebar-skaters',forge=kind==='backspace-smith',storm=kind==='storm-signal',loom=kind==='ribbon-loom',tape=kind==='echo-telegraph';
  let value=l.start,pos=value.length,word=0,revealed=!tape||!narrationEnabled()||!api.sound.on;
  const times=[],words=target.split(' ');
  const voice=tape?recordedVoice('voices/echo-telegraph.mp3',Object.fromEntries(words.map((_,i)=>[i,wordClip(l,i)]))):null;
  const scene=skate?'<div class="ks-pair">'+actor('Dot')+actor('Leo')+'</div><div class="ks-lanes"></div>':
    forge?'<div class="kb-hammer">'+hammer+'</div><div class="kb-shine"></div>':
    storm?'<div class="ks-compass"><i></i><b></b></div><div class="ks-flags"></div>':
    loom?'<div class="kr-web"></div><div class="kr-shuttle"></div>':
    '<div class="ke-reels"><i></i><b></b><i></i></div>';
  const tapeControls='<div class="bk-kit"><button data-fk="prev">← Reel</button><button data-fk="part">Play word</button><button data-fk="next">Reel →</button><button data-fk="showTape">Transcript</button></div>';
  host.innerHTML='<div class="fk-world kw-world kw-'+kind+'"><div class="fk-sign"></div>'+
    '<div class="kw-scene">'+scene+'<div class="kw-rail"></div></div>'+
    (tape?tapeControls:'')+'<div class="gm-note" role="status"></div>'+
    keyboard({numbers:storm})+'</div>'+controls(info[kind][3],'<button data-fk="repair">Find slip</button>');
  const rail=$('.kw-rail'),sign=$('.fk-sign'),note=$('.gm-note');
  function spin(){all('.ke-reels i').forEach(el=>animate(el,[{rotate:'0deg'},{rotate:'360deg'}],620))}
  function rewind(){
    stopNarration();spin();
    if(!api.sound.on||!narrationEnabled()||!voice.play([word],()=>{revealed=true;draw()})){
      revealed=true;draw('Read the message above.');return;
    }
    draw('Listen to word '+(word+1)+' of '+words.length+'.');
  }
  function draw(msg){
    const blind=tape&&!revealed;
    sign.textContent=blind?'Message '+(k+1)+' · '+words.length+' words':(storm?'Signal · ':forge?'Engrave · ':'')+target;
    rail.innerHTML=strip(value,pos,target,blind);
    const pct=100*pos/Math.max(1,value.length,target.length);
    if(skate){
      $('.ks-lanes').innerHTML=lane(value);
      $('.ks-pair').style.left=(5+pct*.66)+'%';
    }
    if(forge){
      const pointer=rail.querySelector('.kw-caret').getBoundingClientRect(),r=rail.getBoundingClientRect();
      $('.kb-hammer').style.left=(r.width?(pointer.left-r.left)*100/r.width:50)+'%';
    }
    if(storm){
      $('.ks-compass i').style.rotate=bearing(value)+'deg';
      $('.ks-compass b').textContent=bearing(value)+'°';
      $('.ks-flags').innerHTML=[...value].map((v,i)=>'<i style="--flag:'+('0123456789:#!?.- '.indexOf(v)*29)+'deg">'+(v===' '?'·':v)+'</i>').join('');
    }
    if(loom){
      $('.kr-web').innerHTML=[...value].map((v,i)=>'<b class="'+(v!==target[i]?'kr-loop':'')+'" style="--h:'+((v.charCodeAt(0)*43)%360)+'deg">'+(v===' '?'·':v)+'</b>').join('');
      $('.kr-shuttle').style.left=(pos%2?78:6)+'%';
    }
    if(tape)$('.ke-reels b').textContent='Word '+(word+1)+' / '+words.length;
    note.textContent=msg||(loom&&cadence(times)||'Cursor '+pos+' · '+(tape?'Use the reels to replay a word.':'Use the arrows to edit one spot.'));
  }
  function stroke(key){
    if(!storm&&/^[A-Z]$/.test(key))key=key.toLowerCase();
    if(key.length===1&&!(storm?/^[\d :#!?.-]$/:/^[a-z ]$/).test(key))return;
    const old=value;
    [value,pos]=edit(value,pos,key,target.length+5);
    if(loom){
      if(old.length<value.length)times.splice(pos-1,0,performance.now());
      if(old.length>value.length)times.splice(pos,1);
    }
    if(tape)spin();
    if(forge&&value!==old)animate($('.kb-hammer'),[{rotate:'-46deg'},{rotate:'0deg'},{rotate:'-22deg'}],290);
    api.sound.tick();draw();
  }
  const input=bind(ctx,stroke);
  function repair(fail){
    const i=diff(value,target);
    if(i===-1){draw('Ready. '+info[kind][3]+' to finish.');return}
    pos=Math.min(i,value.length);
    if(tape)word=Math.min(words.length-1,target.slice(0,i).split(' ').length-1);
    const msg=skate&&target[i]===' '?'Cut a space here.':value[i]===' '?'Close the extra gap.':loom?'A loose stitch starts here. Unweave or replace it.':
      tape?'Replay word '+(word+1)+' and repair the tape.':forge?'Check the tile beside the hammer.':'Check character '+(i+1)+'.';
    draw(msg);nudge(ctx,rail.querySelector('.kw-caret'));
    if(fail)api.miss(msg,'Compare with “'+target+'”.');
  }
  draw();animateCast(host,api.reduced);
  return {...input,
    begin(){draw()},
    soundChanged(){
      if(tape&&!api.sound.on){voice.stop();revealed=true;draw('Sound off. Read the transcript above.')}
    },
    action(a,b){
      if(a==='type')input.press(b);
      if(a==='repair')repair(false);
      if(a==='showTape'){revealed=!revealed;draw()}
      if(a==='part'||a==='next'||a==='prev'){
        word=(word+words.length+(a==='next'?1:a==='prev'?-1:0))%words.length;
        rewind();
      }
    },
    check(){
      if(value!==target){repair(true);return}
      voice?.stop();api.sound.whoosh();
      if(skate){
        const pair=$('.ks-pair');pair.innerHTML=actor('Dot','follow')+actor('Leo','follow');animateCast(pair,api.reduced);
        animate(pair,[{left:'0%'},{left:'38%',rotate:'-7deg'},{left:'73%'}],1200);
      }else if(forge)animate($('.kb-shine'),[{left:'-20%'},{left:'120%'}],1050);
      else if(storm)animate($('.ks-compass i'),[{rotate:'0deg'},{rotate:(360+bearing(value))+'deg'}],980);
      else if(loom)animate($('.kr-web'),[{scale:'1 .3'},{scale:'1 1.2'},{scale:1}],960);
      else{spin();animate(rail,[{translate:'0 0'},{translate:'115% 0'}],1030,{fill:'forwards'})}
      pause(1240,()=>finish(target+(loom&&cadence(times)?' · '+cadence(times):'')));
    },
    hint(show){
      revealed=true;
      if(show){value=target;pos=value.length;draw('Ready. '+info[kind][3]+' to finish.')}
      else repair(false);
      api.say('Match “'+target+'”.');
    },
    demo(auto){
      if(tape)spin();
      else nudge(ctx,$('.kw-scene').firstElementChild);
      if(!auto)api.say(l.intro);
    },
    stop(){voice?.stop();input.stop()},
    destroy(){voice?.stop();input.destroy()}
  };
}
export function launchQuest(c,q,cb){
  const [unit,place,skill,,goal,blurb,ending]=info[q.id];
  return mini(c,q,cb,{round:()=>round(q.id),unit,place,skill,goal,blurb,ending,
    rules:['Type on a physical keyboard or use the on-screen keys. There is no timer.',
      'Move with the arrows. Backspace removes the character before the cursor. Find slip takes you to the first mismatch.'],create});
}
