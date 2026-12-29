import {mini} from './field-kit.mjs';

// Inclusive calendar years touched by construction. These are not claims about
// the same day, or about one city's builders influencing another city's plans.
const paris={city:'Paris',title:'Eiffel Tower',from:1887,to:1889,url:'https://www.toureiffel.paris/en/the-monument/history'};
const london={city:'London',title:'Tower Bridge',from:1886,to:1894,url:'https://www.towerbridge.org.uk/stories/timeline-the-construction-of-tower-bridge'};
const mumbai={city:'Mumbai',title:'Victoria Terminus',from:1878,to:1888,url:'https://whc.unesco.org/en/list/945'};
const nyc={city:'New York',title:'Brooklyn Bridge',from:1870,to:1883,url:'https://s-media.nyc.gov/agencies/lpc/lp/2449.pdf#page=18'};
export function round(_,rng){
  const scenes=[
    ['A tower is finished','Find the year Paris finished its tower while London was building.',[{...paris,title:'Tower finished',from:1889},london]],
    ['Across the ocean','Set both construction spans. Photograph any shared year.',[mumbai,nyc]],
    ['Between projects','Photograph a gap year after Brooklyn Bridge and before the Eiffel Tower.',[nyc,paris]],
    ['Faded copies','Practice copies have faded ends. Find a year both solid bands confirm.',[{...mumbai,fadeEnd:true},{...london,fadeStart:true}]],
    ['Two snapshots','Set both spans. Photograph two different years of shared construction.',[london,paris]]
  ];
  return scenes.map(([name,task,places],stage)=>{
    const pair=rng.shuffle(places),low=Math.min(...pair.map(p=>p.from))-1,high=Math.max(...pair.map(p=>p.to))+1;
    return {name,task,stage,places:pair,low,high,editable:stage===1||stage===4,shots:stage===4?2:1,
      intro:task,cue:'one-year',welcomeOnly:true,start:rng.pick([low,high])};
  });
}
const certain=p=>[p.from+Number(!!p.fadeStart),p.to-Number(!!p.fadeEnd)];
const inside=([a,b],year)=>a<=year&&year<=b;
export function exposure(l,spans,year,taken=[]){
  const wrong=spans.findIndex(([a,b],i)=>a!==l.places[i].from||b!==l.places[i].to);
  if(wrong>=0)return {wrong,message:'Adjust '+l.places[wrong].city+' to the dates on its plaque. Keep the other span.'};
  if(taken.includes(year))return {message:'That photograph is already in the album. Turn to a different shared year.'};
  const [a,b]=l.places.map(certain).sort((x,y)=>x[0]-y[0]);
  if(l.stage===2)return year>a[1]&&year<b[0]?{ok:true}:{message:'Look between the end of one project and the start of the other.'};
  if(spans.every(s=>inside(s,year))&&l.stage===3&&![a,b].every(s=>inside(s,year)))return {message:'A faded edge cannot confirm that year. Keep both pointers in solid ink.'};
  return [a,b].every(s=>inside(s,year))?{ok:true}:{message:'One or both records miss this year. Turn the drum until both windows light up.'};
}
function monument(city){
  if(city==='Paris')return '<path d="M118 16V7M77 114Q109 65 115 16H121Q128 70 159 114H144Q118 74 92 114Z" fill="#543545" stroke="#472936" stroke-width="3"/>'+
    '<path d="M89 92L130 67L108 50L125 38M145 92L104 67L126 50L112 38" fill="none" stroke="#da9866" stroke-width="2"/><path stroke="#542d2c" stroke-width="5" d="M85 85H151M99 61H137M110 27H126"/>';
  if(city==='Mumbai')return '<path fill="#b76341" d="M12 115V65L39 47L63 65H177L201 47L228 65V115Z"/><path fill="#7c4142" d="M87 113V47H153V113Z"/>'+
    '<path fill="#e5905d" d="M94 48Q95 23 120 17Q145 23 146 48ZM115 20V10L120 3L125 10V20Z"/>'+
    [32,67,173,208].map(x=>'<path transform="translate('+x+' 0)" fill="#ffd08c" d="M-9 115V57L0 28L9 57V115Z"/>').join('')+
    '<path fill="#351e38" d="M105 115V90Q120 64 135 90V115Z"/><circle cx="120" cy="60" r="9" fill="#fff0be"/><path d="M120 54V60H126" fill="none" stroke="#371c2b" stroke-width="2"/>'+
    [20,36,53,68,86,154,172,187,204,220].map(x=>'<path transform="translate('+x+' 0)" fill="#603338" d="M-5 104V85L0 78L5 85V104Z"/>').join('');
  const tower=city==='London';
  return '<path fill="none" stroke="'+(tower?'#286c98':'#4e3943')+'" stroke-width="3" d="M0 93Q34 87 62 35Q120 131 178 35Q206 87 240 93"/>'+
    (tower?'<path stroke="#4680a2" stroke-width="9" d="M66 49H174"/><path stroke="#fff5dc" stroke-width="3" d="M66 49H174"/>':'')+
    [62,178].map(x=>'<g transform="translate('+x+' 0)"><path fill="'+(tower?'#d4ad84':'#a96c54')+'" d="M-17 116V35H17V116Z"/>'+
      (tower?'<path fill="#31476d" d="M-19 36L-15 10L-9 29L0 5L9 29L15 10L19 36Z"/><path stroke="#875644" stroke-width="5" d="M-18 59H18M-18 83H18"/>':'')+
      '<path fill="#432e40" d="M-12 91V55L-7 43L-2 55V91ZM2 91V55L7 43L12 55V91Z"/></g>').join('')+
    '<path stroke="#493043" stroke-width="7" d="M0 94H240"/><path stroke="#ffdf9f" stroke-width="2" d="M0 90H240"/>';
}
function heightAt(p,year){
  const start=p.city==='Paris'?paris.from:p.from;
  const progress=Math.min(1,Math.max(0,(year-start+1)/(p.to-start+1)));
  return Math.round((1-progress)*116);
}
function windowArt(p,snap){
  const id=p.city.replace(' ','')+(snap||'');
  return '<svg class="yg-scene" viewBox="0 0 240 136" aria-hidden="true" preserveAspectRatio="xMidYMid slice">'+
    '<circle fill="#fff2af" cx="46" cy="29" r="17"/><path class="yg-cloud" d="M151 27Q154 17 168 20Q182 6 196 20Q213 16 220 27Z" fill="#fff3d5"/>'+
    '<path fill="#895473" opacity=".62" d="M0 115V73H18V86H35V75H50V95H98V80H170V90H195V66H204V93H217V87H240V115Z"/>'+
    '<clipPath id="build'+id+'"><rect class="yg-rise" y="'+(snap?heightAt(p,snap):0)+'" width="240" height="128"/></clipPath>'+
    '<g clip-path="url(#build'+id+')">'+monument(p.city)+'</g>'+
    '<path fill="#224968" d="M0 114H240V136H0Z"/><path stroke="#62d6c6" stroke-width="2" d="M4 119H65M47 127H110M124 123H187M183 130H232"/>'+
    '<g class="yg-boat"><path fill="#512838" d="M0 118H41L34 125H9Z"/><path fill="#fff5bd" d="M22 116V98L7 116Z"/></g></svg>';
}
function create({host,l,api,$,all,active,animate,pause,finish,controls}){
  let year=l.start;
  const spans=l.places.map(p=>l.editable?[l.low,l.high]:[p.from,p.to]),taken=[];
  const range=(label,value)=>'<input type="range" aria-label="'+label+'" min="'+l.low+'" max="'+l.high+'" value="'+value+'">';
  const pct=t=>(t-l.low)*100/(l.high-l.low)+'%';
  host.innerHTML='<div class="fk-world yg-room"><div class="ar-clue"><b>Construction years · '+(l.stage===3?'Simulated damage':'World gallery')+'</b>'+l.task+'</div>'+
    '<div class="yg-cases">'+l.places.map((p,i)=>{
      const [a,b]=certain(p);
      return '<section><b>'+p.city+'</b><div class="yg-pane">'+windowArt(p)+'</div><strong>'+p.title+'</strong>'+
        '<a target="_blank" rel="noopener" href="'+p.url+'">'+a+(a===b?'':'–'+b)+(l.stage===3?' clear':'')+' ↗</a><small></small></section>';
    }).join('')+'</div>'+
    '<div class="yg-console"><div class="yg-crank"><button data-fk="back" aria-label="Previous year">−</button><output></output>'+
    '<button data-fk="forward" aria-label="Next year">+</button>'+range('Year drum',year)+'</div>'+
    l.places.map((p,i)=>'<div class="yg-row"><div class="yg-track"><b>'+p.city+'</b><div class="yg-axis"><i></i><em></em><u></u></div></div>'+
      (l.editable?'<div class="yg-edits">'+['Start','End'].map((title,j)=>'<label>'+title+' <b></b>'+range(p.city+' '+title.toLowerCase(),spans[i][j])+'</label>').join('')+'</div>':'')+'</div>').join('')+
    '<div class="yg-album"></div></div></div>'+controls('Photograph');
  const drum=$('.yg-crank input'),panes=all('.yg-cases section'),rows=all('.yg-row');
  function paint(){
    $('output').textContent=year;drum.value=year;
    $('[data-fk=back]').disabled=year===l.low;$('[data-fk=forward]').disabled=year===l.high;
    l.places.forEach((p,i)=>{
      const pane=panes[i],row=rows[i],s=spans[i],lit=inside(certain(p),year),faded=!lit&&inside([p.from,p.to],year);
      pane.querySelector('.yg-rise').setAttribute('y',heightAt(p,year));
      pane.classList.toggle('lit',lit);
      pane.querySelector('small').textContent=lit?(p.from===p.to?'✓ Finished':'✓ In record'):faded?'? Faded':year<p.from?'Earlier':'Later';
      const band=row.querySelector('i'),ink=row.querySelector('em');
      const position=(el,[a,b])=>{el.style.left=pct(a);el.style.right=pct(l.high-b+l.low)};
      position(band,s);position(ink,l.stage===3?certain(p):s);
      row.querySelector('u').style.left=pct(year);
      row.querySelectorAll('input').forEach((el,j)=>{el.value=s[j];el.previousElementSibling.textContent=s[j]});
    });
    if(!taken.length)$('.yg-album').textContent=l.shots>1?'Album · Two empty frames':
      l.stage===3?'Stripes mark faded years. Use solid ink only.':'One clock · '+l.low+' to '+l.high;
  }
  function crank(n){
    if(!active())return;
    year=Math.min(l.high,Math.max(l.low,n));api.touch();api.sound.tick();paint();
    animate($('output'),[{transform:'rotateX(-45deg)'},{transform:'none'}],180);
  }
  drum.oninput=()=>crank(+drum.value);
  rows.forEach((row,i)=>{
    row.querySelectorAll('input').forEach((input,j)=>input.oninput=()=>{
      if(!active())return;
      const s=spans[i];s[j]=j?Math.max(+input.value,s[0]):Math.min(+input.value,s[1]);
      row.classList.remove('miss');api.touch();api.sound.tick();paint();
    });
    const axis=row.querySelector('.yg-axis');
    function point(e){
      const r=axis.getBoundingClientRect();
      crank(Math.round(l.low+(l.high-l.low)*(e.clientX-r.left)/r.width));
    }
    axis.onpointerdown=e=>{if(active()&&e.button===0){axis.setPointerCapture(e.pointerId);point(e)}};
    axis.onpointermove=e=>{if(axis.hasPointerCapture(e.pointerId))point(e)};
  });
  paint();
  return {
    guide:'<span><kbd>Tab</kbd> Choose slider</span><span><kbd>← →</kbd> One year</span>',
    action(name){crank(year+(name==='back'?-1:1))},
    demo(auto){
      all('.yg-axis u').forEach(el=>animate(el,[{left:'0%'},{left:'100%'},{left:pct(year)}],1650));
      animate($('output'),[{scale:1},{scale:1.15},{scale:1}],870);
      if(!auto)api.say('Tap either timeline or move the year drum. Both markers travel together.');
    },
    hint(show){
      const exact=l.places.map(p=>[p.from,p.to]);
      let date=l.low;
      while(date<=l.high&&!exposure(l,exact,date,taken).ok)date++;
      if(show){
        spans.splice(0,2,...exact);year=date;rows.forEach(r=>r.classList.remove('miss'));paint();
      }
      api.say((l.editable?'Copy both plaques first. ':'')+'Try '+date+(l.stage===2?', between the two projects.':', inside both clear records.'));
    },
    check(){
      const result=exposure(l,spans,year,taken);
      if(!result.ok){
        if(result.wrong!==undefined)rows[result.wrong].classList.add('miss');
        animate($('output'),[{rotate:'-5deg'},{rotate:'5deg'},{rotate:'0deg'}],360);
        api.miss(result.message,'Tap either timeline to move both pointers.');return;
      }
      const album=$('.yg-album');
      if(!taken.length)album.replaceChildren();
      taken.push(year);paint();api.sound.clunk();
      const photo=document.createElement('span');
      photo.className='yg-print';
      photo.innerHTML=l.places.map(p=>windowArt(p,year)).join('')+'<b>'+year+'</b>';
      photo.setAttribute('aria-label',l.places.map(p=>p.city).join(' and ')+', '+year);
      album.append(photo);
      animate(photo,[{opacity:0,translate:'0 -28px',rotate:'-6deg'},{opacity:1,translate:'0 0',rotate:'0deg'}],520);
      panes.forEach(el=>animate(el,[{filter:'brightness(1)'},{filter:'brightness(2.3)'},{filter:'brightness(1)'}],500));
      pause(570,()=>{
        if(taken.length<l.shots){api.fresh();api.say(year+' saved. Keep your spans and wind to a second shared year.');return}
        finish(l.stage===2?year+' lies in the gap. The projects never overlapped.':
          taken.join(' and ')+' · Both records cover '+(l.shots===1?'this year.':'these years.')+' Shared dates alone cannot prove cause.');
      });
    }
  };
}
export function launchQuest(container,quest,callbacks){
  return mini(container,quest,callbacks,{round,create,unit:'Exhibit',place:'Time Gallery',skill:'Shared dates',goal:'Photograph two places',
    blurb:'Wind the same clock for two cities. The little models show the building years in broad steps.',
    rules:['Use the dates under each model to set any Start and End sliders. Follow the two pointers.',
      'Move the shared year with the drum, the arrows or a timeline. Photograph the requested year.'],
    instruction:'Compare construction dates across cities.',ending:'You found shared years, a gap and the limits of a faded record.'});
}
