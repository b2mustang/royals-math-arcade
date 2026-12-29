import {mini,img} from './field-kit.mjs';
import {actor,animateCast} from './adventure-cast.mjs';

// Three second-declension stage names. The parcel card supplies context for
// genitive possession and the indirect object of dō.
const stems=['Mārc','Tit','Quīnt'];
const cast=['Leo','Fennel','Goose'];
const name=i=>stems[i]+'us';
const seal=i=>stems[i]+'ī';
const chute=i=>stems[i]+'ō';
const items=[['librum','book','climb/castles/7-sunken-library/book-closed.png'],
  ['arcam','chest','parade/chest-closed.png'],['lucernam','lamp','climb/castles/1-training-tower/lamp.png']];
export function routeLabel(p){
  const owner=seal(p.owner),to=chute(p.to),object=items[p.item][0];
  return p.reverse?to+' '+object+' '+owner+' dō.':object+' '+owner+' '+to+' dō.';
}
export function inspect(p,settings){
  if(settings[0]!==p.owner)return 'owner';
  if(settings[1]!==p.to)return 'recipient';
  return 'sent';
}
export function round(_,rng){
  const [a,b,c]=rng.shuffle([0,1,2]);
  return ['owner','to','swap','fix','double'].map((cue,i)=>{
    const jobs=[[[a,b]],[[a,b]],[[b,a]],[[c,b]],[[a,c],[c,a]]][i];
    return {cue,name:['The wax seal','Special delivery','Swapped names','The detour','Two parcels'][i],
      jobs:jobs.map(([owner,to],k)=>{
        const ready=i<2?1-i:i===3?rng.int(0,1):-1;
        const settings=[owner,to].map((v,j)=>j===ready?v:(v+rng.int(1,2))%3);
        return {owner,to,settings,item:(i+k)%items.length,reverse:i===2||i===4&&k===0,lock:i<2?ready:-1};
      })};
  });
}
function create({host,l,api,$,all,controls,animate,pause,active,finish}){
  let step=0,job=l.jobs[0],settings=job.settings.slice();
  host.innerHTML='<div class="fk-world cc-office"><div class="ar-clue"><b></b><strong lang="la"></strong>'+
    '<div>–ī · owner &nbsp; / &nbsp; –ō · receives &nbsp; / &nbsp; dō · I give</div></div>'+
    '<div class="cc-works"><div class="cc-cast">'+cast.map((c,i)=>'<div>'+actor(c)+'<b>'+name(i)+'</b></div>').join('')+'</div>'+
    '<div class="cc-track"><span class="cc-seal"></span><span class="cc-pipe"></span><div class="cc-box"></div></div>'+
    '<div class="cc-rails">'+['Owner seal','Delivery chute'].map((key,i)=>'<label>'+key+'<input type="range" min="0" max="2" aria-label="'+key+'"><output></output></label>').join('')+'</div></div></div>'+controls('Send parcel');
  const track=$('.cc-track'),box=$('.cc-box'),bars=all('input'),pins=all('.cc-track span'),actors=all('.cc-cast div');
  const x=i=>(i+.5)*100/3+'%';
  function update(){
    const [owner,to]=settings;
    const [,eng,path]=items[job.item];
    $('.ar-clue b').textContent=(l.jobs.length>1?'Parcel '+(step+1)+' of 2 · ':'')+eng+(l.index<2?' · '+(l.index===0?'Find the owner':'Find the recipient'):' · Read both endings');
    $('.ar-clue strong').textContent=routeLabel(job);
    if(!box.firstChild||box.firstChild.alt!==eng)box.innerHTML=img(path,eng);
    box.style.left=x(owner);
    pins[0].textContent='Seal · '+(owner+1);pins[1].textContent='▲ '+(to+1);
    bars.forEach((b,i)=>{
      const text=i?chute(to):seal(owner);
      b.value=settings[i];b.disabled=job.lock===i;
      b.setAttribute('aria-valuetext',name(settings[i])+' · '+text);
      b.nextElementSibling.textContent=name(settings[i]);
      pins[i].style.left=x(settings[i]);
    });
  }
  bars.forEach((bar,i)=>bar.oninput=()=>{
    if(!active())return;
    settings[i]=+bar.value;api.touch();update();api.sound.tick();
    animate(pins[i],[{scale:'1.18'},{scale:'1'}],210);
    api.say((i?'Delivery to ':'Seal of ')+name(settings[i])+'.');
  });
  function check(){
    const result=inspect(job,settings),ok=result==='sent',owner=result==='owner';
    const dx=(settings[1]-settings[0])*track.clientWidth/3;
    const frames=[{translate:'0 0'},{translate:'0 8px',offset:.15},
      {translate:(owner?0:dx)+'px 0',offset:.55},
      {translate:(owner?0:dx)+'px '+(owner?-14:-69)+'px',offset:.78},
      {translate:ok?dx+'px -80px':'0 0',opacity:ok?0:1}];
    pins[0].textContent=seal(settings[0]);pins[1].textContent='▲ '+chute(settings[1]);
    animate(box,frames,1080,{fill:'forwards'});
    animate(pins[0],[{translate:'0 0'},{translate:'0 12px'},{translate:'0 0'}],360);
    if(!ok)animate(pins[owner?0:1],[{filter:'brightness(1)'},{filter:'brightness(2)'},{filter:'brightness(1)'}],500,{delay:430});
    api.sound.clunk();
    pause(1100,()=>{
      box.getAnimations().forEach(a=>a.cancel());
      if(!ok){
        const msg=owner?'Check the owner’s –ī seal.':'The seal fits. Check the –ō delivery chute.';
        api.miss(msg,'Read both names on the parcel card.');bars[owner?0:1].focus();return;
      }
      const line=name(job.owner)+'’s '+items[job.item][1]+' went to '+name(job.to)+'.';
      animate(actors[job.to],[{translate:'0 0'},{translate:'0 -11px'},{translate:'0 0'}],420);
      if(++step===l.jobs.length){box.hidden=true;finish(line);return}
      api.sound.place();api.fresh();job=l.jobs[step];settings=job.settings.slice();update();
      api.say(line+' Now route the second parcel.');
    });
  }
  update();
  return {
    begin(){animateCast(host,api.reduced)},
    check,
    demo(auto){
      const i=job.lock===0?1:0;
      animate(pins[i],[{translate:'0 0'},{translate:(settings[i]===2?-1:1)*track.clientWidth/3+'px 0'},{translate:'0 0'}],1100);
      if(!auto)api.say('The wax seal marks the owner. The chute points to the recipient’s window.');
    },
    hint(show){
      if(show){settings=[job.owner,job.to];update()}
      api.say(seal(job.owner)+' means “of '+name(job.owner)+'.” '+chute(job.to)+' means “to '+name(job.to)+'.”');
    },
    guide:'<span><kbd>Tab</kbd> Select lever</span><span><kbd>← →</kbd> Move</span><span><kbd>Space</kbd> Press button</span>'
  };
}
export function launchQuest(container,quest,callbacks){
  return mini(container,quest,callbacks,{round,create,unit:'Route',place:'The Post Office',skill:'Possession and recipients',
    goal:'Run the parcel line',blurb:'Leo, Fennel and Marigold play three neighbors with Latin names.',
    instruction:'Move the owner seal and delivery chute under the correct windows. Then send the parcel.',
    rules:['On these tags, the name ending in –ī shows whose parcel it is. The name ending in –ō tells you who receives it.','Slide the controls to match the tag. A locked slider is already set.'],
    ending:'You routed the mail by its endings. The genitive showed possession and the dative showed who received each parcel.'});
}
