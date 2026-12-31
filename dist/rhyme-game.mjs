import {mini} from './field-kit.mjs';
import {recordedVoice} from './sound.mjs';
import {narrationEnabled,stopNarration} from './narration.mjs';
import {lines} from './winch-lines.mjs';
import {focusMark} from './grammar-kit.mjs';

export function round(){
  return [['cat','cap','hat'],['map','tap','mat'],['pen','hen','pig'],['pig','pin','wig'],['fin','fan','bin']]
    .map(([call,...docks],k)=>({call,docks,k,cue:'step'+k,intro:'Tow the '+call+' boat to a dock with the same ending.'}));
}
export const rhyme=(a,b)=>a.slice(1)===b.slice(1);
const picture=w=>'<img src="assets/winch/'+w+'.webp" draggable="false" alt="">';
const clips={...lines};
for(const w of new Set(round().flatMap(l=>[l.call,...l.docks]))){
  const [start,len]=lines[w],cut={cat:.17,cap:.09,hat:.18,map:.13,tap:.08,mat:.13,pen:.12,hen:.12,pig:.09,pin:.1,wig:.12,fin:.17,fan:.15,bin:.1}[w];
  clips[w+'-end']=[start+cut,len-cut];
}
function create(ctx){
  const {host,l,api,$,all,finish,controls,animate,pause,active}=ctx;
  const voice=recordedVoice('voices/word-winch.mp3',clips);
  let x=2,rope=null,drag;
  host.innerHTML='<div class="fk-world rh-sea"><div class="fk-sign">'+l.intro+'</div>'+
    '<div class="rh-bay"><div class="rh-docks">'+l.docks.map((w,i)=>'<button data-fk="call" data-i="'+i+'" aria-label="Hear '+w+'">'+picture(w)+'<b>♪ '+w+'</b></button>').join('')+'</div>'+
    '<svg class="rh-rope" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><line y1="77" y2="25"/></svg>'+
    '<button data-fk="tug" aria-label="Hear '+l.call+'" class="rh-boat">'+picture(l.call)+'<b>♪ '+l.call+'</b><i></i></button></div>'+
    '<div class="bk-kit"><button data-fk="left">← Left</button><button data-fk="cast">Cast line</button><button data-fk="right">Right →</button></div>'+
    '<div class="gm-note" role="status"></div></div>'+controls('Reel in','<button data-fk="sounds">Endings</button>');
  const boat=$('.rh-boat'),line=$('.rh-rope line'),bay=$('.rh-bay'),docks=all('[data-fk=call]');
  function listen(words){
    stopNarration();
    if(narrationEnabled()&&api.sound.on)voice.play(words,()=>api.say('Use the picture labels.'),{gap:.26});
    api.say(words.map(w=>w.endsWith('-end')?'–'+w.slice(1,3):w).join(' · '));
  }
  function paint(msg){
    const left=17+16.5*x;
    boat.style.left=left+'%';line.setAttribute('x1',left);line.setAttribute('x2',rope?83:17);
    line.style.opacity=rope===null?0:1;
    docks.forEach((b,i)=>b.setAttribute('aria-pressed',rope===i));
    $('.gm-note').textContent=msg||(rope===null?'Tap to hear each call. Steer under a dock, then cast.':
      l.call+' → '+l.docks[rope]+' · Reel in or steer again.');
  }
  function steer(n){x=Math.max(0,Math.min(4,n));rope=null;api.sound.tick();paint('Boat position '+(x+1)+' of 5 · '+(x===0||x===4?'Cast the line.':'Move to either end.'))}
  function cast(){
    if(x!==0&&x!==4){paint('Steer all the way under a dock first.');focusMark(ctx,boat);return}
    rope=x/4;paint();animate(line,[{strokeDashoffset:110},{strokeDashoffset:0}],470);listen([l.call,l.docks[rope]]);
  }
  boat.onpointerdown=e=>{
    if(!active()||e.button||!e.isPrimary)return;
    boat.setPointerCapture(e.pointerId);drag={x:e.clientX,id:e.pointerId};
  };
  boat.onpointermove=e=>{
    if(drag?.id!==e.pointerId||Math.abs(e.clientX-drag.x)<6)return;
    drag.moved=true;
    const r=bay.getBoundingClientRect(),n=Math.round(((e.clientX-r.left)/r.width*100-17)/16.5);
    if(n!==x)steer(n);
  };
  boat.onpointerup=e=>{
    if(drag?.moved&&active()){api.touch();cast();boat.onclick=ev=>{if(ev.detail)ev.stopPropagation();boat.onclick=null};ctx.later(()=>boat.onclick=null,320)}
    drag=null;
  };
  boat.onpointercancel=()=>drag=null;
  paint();
  return {
    key(e){if(!['ArrowLeft','ArrowRight'].includes(e.key))return false;api.touch();steer(x+(e.key==='ArrowLeft'?-1:1));return true},
    action(a,b){
      if(a==='tug')listen([l.call]);
      if(a==='call')listen([l.docks[+b.dataset.i]]);
      if(a==='left'||a==='right')steer(x+(a==='left'?-1:1));
      if(a==='cast')cast();
      if(a==='sounds')listen([l.call,...(rope===null?l.docks:[l.docks[rope]])].map(w=>w+'-end'));
    },
    check(){
      if(rope===null){cast();return}
      const w=l.docks[rope],ok=rhyme(l.call,w);
      voice.stop();api.sound.whoosh();
      animate(boat,[{top:'76%'},{top:ok?'42%':'57%'},{top:ok?'42%':'76%'}],850,{fill:'forwards'});
      animate(line,[{opacity:1},{opacity:0}],800);
      pause(880,()=>{
        if(ok){finish(l.call+' and '+w+' both end in –'+w.slice(1)+'.');return}
        rope=null;const msg=l.call+' ends in –'+l.call.slice(1)+'. '+w+' ends in –'+w.slice(1)+'.';
        paint(msg);api.miss(msg,'Try the other dock.');
      });
    },
    demo(auto){animate(boat,[{translate:'0 0'},{translate:'-75% -18%'},{translate:'0 0'}],1200);if(!auto)api.say('Drag the boat left or right, or use the arrows. Cast the line and reel it in.')},
    hint(show){
      const i=l.docks.findIndex(w=>rhyme(l.call,w));
      if(show){x=i*4;cast()}else listen([l.call,l.docks[i]]);
      focusMark(ctx,docks[i]);
    },stop(){voice.stop();drag=null}
  };
}
export function launchQuest(c,q,cb){
  return mini(c,q,cb,{round,unit:'Boat',goal:'Tow five boats home by ear.',place:'Rhyme Harbor',skill:'Word endings',
    blurb:'Every little boat is calling for a rhyme.',rules:['Tap a boat or dock to hear its word. Listen for the sounds at the end.',
      'Drag the boat to a side or use the arrows and Cast line. Compare the endings and reel in.'],ending:'Five boats are safe in the harbor!',create});
}
