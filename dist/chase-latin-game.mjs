import {mini} from './field-kit.mjs';
import {actor,animateCast} from './adventure-cast.mjs';
const names=['Rosa','Stella'];
export function round(_,rng){
  const p=rng.int(0,1);
  return [
    [0,null,'case'],[1,null,'reverse'],[p,p,'move'],[p,1-p,'move'],[1-p,p,'try']
  ].map(([follower,first,cue],k)=>({
    name:['Garden gate','Change places','Actor first','Object first','Final lap'][k],cue,follower,first,
    begin:first==null?rng.int(0,1):1-first,initial:k===0?[0,0]:k===1?[0,1]:k===2?[1,1]:[1-follower,follower]
  }));
}
// Slot x contains actor x's case. Moving a word never changes the case.
export function chase(cases){
  return cases[0]===cases[1]?null:cases.indexOf(0);
}
export function matches(l,cases,first){
  return chase(cases)===l.follower&&(l.first==null||l.first===first);
}
function create({l,host,api,$,all,controls,animate,pause,finish}){
  let cases=l.initial.slice(),first=l.begin;
  const mission=names[l.follower]+' follows '+names[1-l.follower]+'.'+
    (l.first==null?' Either word order works.':' Start with '+names[l.first]+'’s word.');
  host.innerHTML='<div class="fk-world lc-garden"><div class="fk-sign">'+mission+'</div>'+
    '<div class="lc-track">'+['Dot','Tally'].map((n,i)=>'<div class="lc-runner">'+actor(n)+'<b>'+names[i]+'</b><small></small></div>').join('')+
    '</div><div class="lc-ribbon"><button data-fk="turn"></button><span>sequitur<small>follows</small></span><button data-fk="turn"></button></div>'+
    '<p class="lc-key">Turn each brass ring · <b>–a</b> follows · <b>–am</b> goes ahead</p></div>'+
    controls('Run chase','<button data-fk="swap">Swap words</button>');
  const runners=all('.lc-runner'),wheels=all('.lc-ribbon button');
  function display(){
    wheels.forEach((wheel,slot)=>{
      const i=slot^first;
      const ending=cases[i]?'am':'a';
      wheel.innerHTML=names[i].slice(0,-1)+'<strong>'+ending+'</strong>';
      wheel.setAttribute('aria-label','Turn '+names[i]+' ending, now '+ending);
    });
    const tail=chase(cases);
    runners.forEach((runner,i)=>{
      const x=tail==null?[28,72][i]:tail===i?24:76;
      runner.style.left=x+'%';
      runner.querySelector('small').textContent=cases[i]?'Ahead':'Following';
    });
  }
  function play(){
    const tail=chase(cases);
    const length=$('.lc-track').clientWidth;
    for(const canvas of all('canvas'))canvas.dataset.mood=tail==null?'stand':'follow';
    animateCast(host,api.reduced);
    runners.forEach((r,i)=>{
      if(tail==null){animate(r,[{translate:'0'},{translate:'0 -14px'},{translate:'0'}],350);return}
      const dx=Math.max(8,length*.23-r.offsetWidth/2);
      animate(r,[{translate:-dx+'px 0'},{translate:'0 -7px'},{translate:dx+'px 0'}],880,{delay:i===tail?120:0});
    });
  }
  display();
  return {
    begin(){animateCast(host,api.reduced)},
    demo(auto){
      const w=wheels[0].querySelector('strong');
      animate(w,[{transform:'rotate(0)'},{transform:'rotate(360deg)'}],900);
      if(!auto)api.say('Rosa Stellam sequitur means Rosa follows Stella. Move the words and the endings stay attached.');
    },
    action(name,el){
      if(name==='swap'){
        const width=wheels[1].offsetLeft-wheels[0].offsetLeft;first=1-first;
        wheels.forEach((w,i)=>animate(w,[{translate:(i?-width:width)+'px -15px'},{translate:'0 0'}],400));
      }else{
        const i=wheels.indexOf(el)^first;cases[i]=1-cases[i];
      }
      display();api.sound.tick();
      if(name==='turn')animate(el.querySelector('strong'),[{transform:'rotateX(100deg)'},{transform:'none'}],290);
      const t=chase(cases);
      api.say(t===null?'Both actors have the same role. Turn an ending.':names[t]+' now follows '+names[1-t]+'.');
    },
    hint(show){
      if(show){cases=[l.follower,1-l.follower];first=l.first??first;display()}
      api.say('Put –a on '+names[l.follower]+' and –am on '+names[1-l.follower]+'.');
    },
    check(){
      play();
      const t=chase(cases);
      if(matches(l,cases,first)){
        api.sound.whoosh();pause(1040,()=>finish(names[t]+' follows '+names[1-t]+'. The endings tell you who does what.'));return;
      }
      api.miss(t==null?'Give the actors two different roles.':t!==l.follower?names[t]+' is chasing. Change both endings.':'The roles are right. Swap the word order for this cue.');
    }
  };
}
export function launchQuest(container,quest,callbacks){
  return mini(container,quest,callbacks,{round,create,unit:'Lap',goal:'Direct the garden chase',skill:'Noun cases',
    place:'The Rose Maze',blurb:'Dot plays Rosa. Tally plays Stella. The Latin word sequitur means follows.',
    rules:['For these names, –a marks who follows and –am marks whom they follow. Turn each ring to change the ending.','Swap the words without changing roles. Follow the director’s cue and run the chase.'],
    instruction:'Turn the name rings. Swap words to move them on the ribbon.',
    ending:'Five laps! You can tell who follows whom even when the words switch places.'});
}
