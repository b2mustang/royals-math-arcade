import {mini,img,carry} from './field-kit.mjs';

const library='https://www.loc.gov/collections/wilbur-and-orville-wright-papers/articles-and-essays/the-wilbur-and-orville-wright-timeline-1846-to-1948/';
const park='https://www.nps.gov/daav/learn/kidsyouth/wilburandorville.htm';
// These are exhibit symbols. The trail connects experiments, not flight paths.
const places=['Dayton','Outer Banks','Huffman Prairie'];
const points=[[16,44],[80,55],[48,22]];
export const exhibits=[
  {year:1900,title:'Kite test',site:1,note:'Near Kitty Hawk on the Outer Banks, the brothers often flew their glider as a kite.'},
  {year:1901,title:'Tunnel',site:0,note:'In Dayton, the Wrights built a wind tunnel to test wing shapes.'},
  {year:1902,title:'Glider',site:1,note:'Back on the Outer Banks, they tested their glider in the Kill Devil Hills.'},
  {year:1903,title:'Flyer',site:1,note:'On the Outer Banks, Orville piloted the first powered flight of the day. It lasted 12 seconds.'},
  {year:1905,title:'Circuits',site:2,note:'At Huffman Prairie near Dayton, Wilbur flew around the field many times in one flight.'}
];
export function round(_,rng){
  return [[0],[1,3],[0,1,2],[4,3,1,0],[0,1,2,3,4]].map((order,i)=>{
    const tray=rng.shuffle(order);
    if(i&&tray[0]===order[0])tray.push(tray.shift());
    return {order,tray,name:['The wind at Kitty Hawk','From workshop to coast','The return trip','Turn back time','Wings over the prairie'][i],
      cue:['pin','early','return','reverse','show'][i],reverse:i===3};
  });
}
export function place(l,trail,id,site){
  if(trail.length>=l.order.length||trail.includes(id))return 'used';
  if(id!==l.order[trail.length])return 'date';
  return exhibits[id].site===site?'fit':'place';
}
function symbol(i){
  const wing='<path d="M8 12L55 5 77 9 30 17Z M8 29L55 22 77 26 30 34Z" fill="#ffe8aa" stroke="#532e26" stroke-width="2"/>'+
    '<path d="M13 13V28M29 17V33M50 9V23M70 10V27M26 23L5 21V15" fill="none" stroke="#633821" stroke-width="2"/>';
  const sign=[
    wing+'<path d="M36 20Q25 40 11 42" fill="none" stroke="#782c32" stroke-width="2"/>',
    '<path d="M8 8H64L76 16V39H19L8 31Z" fill="#af693a" stroke="#46232b" stroke-width="2"/><path d="M21 16H75V39H21Z" fill="#673e32"/><circle cx="46" cy="27" r="11" fill="#b5ecdf"/><path d="M46 16V38M35 27H57" stroke="#426280" stroke-width="4"/>',
    wing+'<path d="M65 18L81 15V30L65 23Z" fill="#a54327" stroke="#552c19"/>',
    wing+'<path d="M43 20h13M43 7V34M56 7V33" stroke="#5b3430" stroke-width="3"/><circle cx="43" cy="20" r="4" fill="#aa3a16"/>',
    '<ellipse cx="42" cy="32" rx="39" ry="11" fill="none" stroke="#217756" stroke-width="3" stroke-dasharray="6 2"/><g transform="translate(19 -2) scale(.72)">'+wing+'</g>'
  ][i];
  return '<img draggable="false" alt="" src="data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 84 46">'+sign+'</svg>')+'">';
}
function create({l,host,api,$,all,controls,active,animate,pause,finish,later}){
  let pick=l.tray[0],trail=[];
  const direction=l.reverse?'Latest first':'Earliest first';
  host.innerHTML='<div class="fk-world wf-hall"><div class="ar-clue"><b>Wilbur &amp; Orville Wright · '+direction+' · <a href="'+library+'" target="_blank" rel="noopener noreferrer">Papers ↗</a> · <a href="'+park+'" target="_blank" rel="noopener noreferrer">NPS ↗</a></b><span></span></div>'+
    '<div class="wf-map"><svg viewBox="0 0 600 200" preserveAspectRatio="none" aria-hidden="true">'+
    '<path d="M0 0H531L522 38 496 47 523 68 504 84 495 121 473 153 486 174 415 200H0Z" fill="#f1d392" stroke="#91603d" stroke-width="5"/>'+
    '<path d="M466 176Q541 149 531 90M0 104L93 86 125 101 211 65 263 80 275 52 302 0M206 200L245 159 328 151 353 118 502 112" fill="none" stroke="#996e4b" stroke-width="3" stroke-dasharray="6 4"/>'+
    '<polyline fill="none" stroke="#98354a" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>'+
    '<span class="wf-key">Event map · Not to scale</span>'+
    points.map(([x,y],i)=>'<button data-fk="site" style="left:'+x+'%;top:'+y+'%">'+places[i]+'<small>'+(i===1?'North Carolina':'Ohio')+'</small></button>').join('')+
    '<div class="wf-light" hidden></div></div><div class="wf-route" aria-live="polite"></div>'+
    '<label class="wf-film" hidden>Review<input type="range" min="0" max="'+(l.order.length-1)+'" aria-label="Review exhibits"><output></output></label>'+
    '<div class="wf-trunk">'+img('climb/props/chest-open.png')+l.tray.map(i=>'<button data-fk="item" data-id="'+i+'">'+symbol(i)+'<b>'+exhibits[i].year+'</b><small>'+exhibits[i].title+'</small></button>').join('')+'</div></div>'+
    controls('Play tour','<button data-fk="undo">Undo</button>');
  const cards=all('[data-fk="item"]'),sites=all('[data-fk="site"]'),light=$('.wf-light'),record=$('.ar-clue span');
  const film=$('.wf-film'),scrub=film.querySelector('input');
  const caption=i=>exhibits[i].year+' · '+exhibits[i].note;
  function route(ids){
    $('polyline').setAttribute('points',ids.map(i=>{const [x,y]=points[exhibits[i].site];return x*6+','+y*2}).join(' '));
  }
  function update(){
    cards.forEach(card=>{
      card.disabled=trail.includes(+card.dataset.id);
      card.setAttribute('aria-pressed',String(+card.dataset.id===pick));
    });
    $('.wf-route').textContent=trail.length?trail.map(i=>exhibits[i].year).join(' → '):'Open trunk · '+direction;
    $('[data-fk="undo"]').disabled=!trail.length;
    record.textContent=pick==null?'All exhibits pinned. Play the tour to follow the experiments.':caption(pick);
    film.hidden=trail.length!==l.order.length||trail.length===1;
    scrub.value=trail.length-1;
    if(!film.hidden){
      scrub.nextElementSibling.textContent=exhibits[trail.at(-1)].year;
      scrub.setAttribute('aria-valuetext',String(exhibits[trail.at(-1)].year));
    }
    route(trail);
  }
  function spot(i){
    const [x,y]=points[exhibits[i].site];
    light.hidden=false;light.innerHTML=symbol(i);
    light.style.left=x+'%';light.style.top='calc('+y+'% + '+(sites[exhibits[i].site].offsetHeight/2+9)+'px)';
    animate(light.querySelector('img'),[{translate:'-6px 4px'},{translate:'0 -7px'},{translate:'6px 0'}],680);
  }
  scrub.oninput=()=>{
    if(!active())return;
    const i=trail[+scrub.value];
    spot(i);record.textContent=caption(i);api.sound.tick();
    api.say('Reviewing '+exhibits[i].year+' · '+places[exhibits[i].site]+'.');
    scrub.nextElementSibling.textContent=exhibits[i].year;
    scrub.setAttribute('aria-valuetext',String(exhibits[i].year));
    route(trail.slice(0,+scrub.value+1));
  };
  function pin(i,site){
    if(!active()||i==null)return;
    api.touch();const result=place(l,trail,i,site);
    if(result==='used')return;
    if(result!=='fit'){
      pick=i;update();
      animate(sites[site],[{translate:'-6px 0'},{translate:'6px 0'},{translate:'0 0'}],300);
      api.miss(result==='date'?'Check the dates still in the trunk. '+direction+'.':'Read the place in the exhibit note and move the model there.');
      return;
    }
    trail.push(i);spot(i);api.sound.place();api.fresh();
    pick=l.tray.find(j=>!trail.includes(j));update();
    api.say(exhibits[i].year+' · '+places[site]+'. '+(pick==null?'Ready to play!':'Select the next date.'));
  }
  cards.forEach(c=>carry(c,host,'[data-fk="site"]',site=>pin(+c.dataset.id,sites.indexOf(site))));
  function check(){
    if(trail.length<l.order.length){api.say('Pin each exhibit before playing the tour. '+direction+'.');return}
    film.hidden=true;
    const timeline=trail.slice().sort((a,b)=>a-b);
    const show=i=>{spot(timeline[i]);record.textContent=caption(timeline[i]);route(timeline.slice(0,i+1));api.sound.tick()};
    if(api.reduced){route(timeline);finish('Your exhibit follows the Wright brothers through '+timeline.map(i=>exhibits[i].year).join(', ')+'.');return}
    show(0);timeline.slice(1).forEach((_,i)=>later(()=>show(i+1),(i+1)*1750));
    pause(timeline.length*1750,()=>finish('Exhibit complete! '+caption(timeline.at(-1))));
  }
  update();
  return {
    demo(auto){
      animate(cards[0],[{translate:'0'},{translate:'0 -14px'},{translate:'0'}],700);
      if(!auto)api.say('Read a dated exhibit, then drag it or tap a place. '+direction+'.');
    },
    action(k,b){
      if(k==='item'){pick=+b.dataset.id;update();api.sound.tick();return}
      if(k==='site'){pin(pick,sites.indexOf(b));return}
      if(k==='undo'&&trail.length){pick=trail.pop();if(trail.length)spot(trail.at(-1));else light.hidden=true;update()}
    },
    hint(show){
      if(show){trail=l.order.slice();pick=undefined;update();spot(trail.at(-1))}
      const i=l.order[trail.length];
      api.say(i===undefined?'Ready to play the tour.':exhibits[i].year+' goes at '+places[exhibits[i].site]+'.');
    },check
  };
}
export function launchQuest(container,quest,callbacks){
  return mini(container,quest,callbacks,{round,create,unit:'Trail',place:'Flight Hall',skill:'Historical biography',
    goal:'Curate a flight exhibit',blurb:'Follow the Wright brothers between their Ohio workshops and North Carolina experiments. The trail connects events in their lives.',
    instruction:'Select a dated model, read its note and pin it to a place. Watch for the order above.',
    rules:['Drag a model to the event map, or tap a model and then its place. More than one event can share a place.','The fourth trail goes backward. Play the finished tour to see the events in time order.'],
    ending:'The Wright brothers tested shapes, built gliders and practiced powered flight over many years. You followed the evidence from place to place.'});
}
