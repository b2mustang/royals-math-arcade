import {mini,img} from './field-kit.mjs';

const friends=['Dot','Tally'];
const cargo=[['bread','architect/day/ware-bread.png'],['apples','architect/day/ware-apples.png'],
  ['pots','architect/day/ware-pots.png'],['books','climb/castles/7-sunken-library/book-stack.png']];
const entries=[
  ['I saw the bread roll by.','The hedge hid the cart from me.','I could see the pots.','Books! I saw a whole stack.','I heard wheels behind the hedge.'],
  ['I saw loaves on the cart.','A crate of apples went past.','The wall hid the cart.','I could see books on board.','The wall blocked my view.']
];
// The parade travels in opposite screen directions from the two balconies.
// A blocked view never contains the hidden cargo, even under its mask.
export function view(who,bell){
  const blocked=bell===5||bell===(who?3:2);
  return {slot:who?6-bell:bell,blocked,entry:entries[who][bell-1],
    item:blocked?null:cargo[bell-1]};
}
export function round(_,rng){
  return ['look','block','sync','both','unknown'].map((cue,i)=>({
    cue,stage:i,name:['Dot’s balcony','Through the hedge','Same bell','Two witnesses','Behind the wall'][i],
    goal:['Frame Dot’s bread cart at bell 1.','Frame both views at bell 2. Who could see the apples?',
      'Find when Dot saw pots. Match Tally’s clock and frame both views.',
      'Find any bell where both diaries confirm the same cargo. Frame both carts.',
      'Find one bell when both views were blocked. Frame both barriers.'][i],
    bells:[[1],[2,2],[1,4],[2,3],[4,1]][i],slots:[rng.int(3,5),rng.int(1,3)],
    valid:[[1],[2],[3],[1,4],[5]][i]
  }));
}
export function compare(l,bells,slots){
  if(!bells.every(b=>b===bells[0]))return 'The two clocks show different moments. Match their bells.';
  if(!l.valid.includes(bells[0]))return ['Try bell 1.','Try bell 2.','Look for pots in Dot’s diary.',
    'One view is blocked. Look for a bell when both saw the cargo.',
    'Someone could still see the cart. Find the moment when neither could.'][l.stage];
  const i=bells.findIndex((b,w)=>view(w,b).slot!==slots[w]);
  return i<0?'':friends[i]+'’s frame missed the cart. Follow the little flag above the wheels.';
}
function create({host,l,$,all,api,controls,active,animate,pause,finish}){
  const bells=[...l.bells],slots=l.slots.slice(0,bells.length);
  const axes=['Bell','Frame'];
  host.innerHTML='<div class="fk-world dy-room"><div class="ar-clue"><b>Festival parade · Fictional diaries</b>'+l.goal+
    '</div><div class="dy-spread">'+bells.map((_,i)=>'<section><h3>'+friends[i]+' · <span></span></h3>'+
    '<div class="dy-scene"><div class="dy-cart"><i></i><span></span></div><div class="dy-obstacle"></div><div class="dy-glass"></div></div>'+
    '<p></p>'+axes.map((name,j)=>'<label>'+name+'<input type="range" min="1" max="5" aria-label="'+friends[i]+' '+name.toLowerCase()+'" '+(!j&&l.stage<2?'disabled':'')+'><output></output></label>').join('')+
    '</section>').join('')+'</div></div>'+controls('Bind pages');
  const pages=all('section');
  const left=x=>(x-1)*20+'%';
  function draw(i){
    const page=pages[i],scene=page.querySelector('.dy-scene'),v=view(i,bells[i]);
    page.querySelector('h3 span').textContent='Bell '+bells[i];
    page.querySelector('p').textContent='“'+v.entry+'”';
    const cart=scene.querySelector('.dy-cart'),screen=scene.querySelector('.dy-obstacle');
    cart.style.left=left(v.slot);
    cart.querySelector('span').innerHTML=v.item?img(v.item[1],v.item[0]):'';
    screen.hidden=!v.blocked;screen.style.left=left(v.slot);
    screen.textContent=i?'Wall':'Hedge';
    const glass=scene.querySelector('.dy-glass');
    glass.style.left=left(slots[i]);
    glass.classList.toggle('focused',slots[i]===v.slot);
    page.querySelectorAll('input').forEach((bar,j)=>{
      bar.value=j?slots[i]:bells[i];
      bar.nextElementSibling.textContent=bar.value;
    });
  }
  pages.forEach((page,i)=>{
    draw(i);
    const scene=page.querySelector('.dy-scene');
    function slide(e){
      const rect=scene.getBoundingClientRect();
      const slot=Math.max(1,Math.min(5,1+Math.floor((e.clientX-rect.left)/rect.width*5)));
      if(slots[i]===slot||!active())return;
      slots[i]=slot;draw(i);api.touch();api.sound.tick();
    }
    scene.onpointerdown=e=>{
      if(!e.isPrimary||!active()||e.button!==0)return;
      scene.setPointerCapture(e.pointerId);slide(e);
    };
    scene.onpointermove=e=>{if(scene.hasPointerCapture(e.pointerId))slide(e)};
    page.querySelectorAll('input').forEach((bar,j)=>bar.oninput=()=>{
      if(!active())return;
      (j?slots:bells)[i]=+bar.value;api.touch();draw(i);
      if(j)api.sound.tick();else api.sound.tone(690,.33,'sine',.1);
    });
  });
  return {
    guide:'<span><kbd>Tab</kbd> Pick clock or frame</span><span><kbd>← →</kbd> Move</span>',
    demo(auto){
      animate($('.dy-glass'),[{translate:'0'},{translate:'-100% 0'},{translate:'0'}],940);
      if(!auto)api.say('The flag shows the cart’s position. Frame the flag even when the cargo is hidden.');
    },
    hint(show){
      const bell=l.valid.includes(bells[0])?bells[0]:l.valid[0];
      if(show)pages.forEach((p,i)=>{bells[i]=bell;slots[i]=view(i,bell).slot;draw(i)});
      api.say('Use bell '+bell+'. Center each frame on the flagged cart. A blocked view tells us nothing about its load.');
    },
    check(){
      const error=compare(l,bells,slots);
      if(error){api.miss(error);return}
      pages.forEach((page,i)=>animate(page,[{translate:'0'},{translate:(i?-5:5)+'px -7px'},{translate:'0'}],530));
      const answer=['Dot recorded bread in her diary.','Only Tally saw the apples. Dot’s view was blocked.',
        'Dot saw pots. Tally’s silence about the cargo does not contradict Dot.',
        'Two views confirm the '+view(0,bells[0]).item?.[0]+'.','Neither writer could see the cargo. Its contents remain unknown.'][l.stage];
      api.sound.place();pause(630,()=>finish(answer));
    }
  };
}
export function launchQuest(container,quest,callbacks){
  return mini(container,quest,callbacks,{round,create,unit:'Page',place:'Festival Square',skill:'Evidence and perspective',
    goal:'Compare two diaries',blurb:'Dot and Tally watched the same parade from opposite sides. These diary entries are fictional.',
    rules:['Move the gold frame over the flag in each view. Locked clocks are already set.','Slide the two clocks to compare the same bell. Treat a blocked view as missing evidence.'],
    instruction:'Drag each frame to the flag, or move its slider. Match the bells and bind the pages.',
    ending:'You compared two accounts, checked what each writer could see and left an unanswered question open.'});
}
