import {mini,img} from './field-kit.mjs';
import {actor,animateCast} from './adventure-cast.mjs';

const town=[['Oak','architect/day/tree.png'],['Cottage','workshop/house.png'],['Fountain','architect/day/fountain.png']];
const harbor=[['Poem','goose/feather.png'],['Arrival','forge/crate.png'],['Dedication','climb/items/torch.png']];
const source='https://www.nps.gov/stli/learn/historyculture/liberty-island-a-chronology.htm';
export function round(_,rng){
  const a=rng.int(1,3),b=rng.int(3,5),c=rng.int(6,8),d=rng.int(2,4);
  return [
    ['Town plans','set',[a,a+3,a+6],'The oak was planted in year '+a+'. The cottage came in year '+(a+3)+'. The fountain opened in year '+(a+6)+'.'],
    ['The builder’s note','watch',[b+2,b,b+4],'The cottage opened in year '+b+'. Two years later, the oak went in. The fountain opened two years after that.'],
    ['Counting back','gap',[c-5,c,c-2],'The cottage opened in year '+c+'. The fountain is two years older. The oak is three years older than the fountain.'],
    ['A torn page','range',[d,d+1,d+4],'The oak went in during year '+d+'. The fountain opened in year '+(d+4)+'. The cottage came strictly between those two dates.'],
    ['Statue of Liberty','record',[1883,1885,1886],'Emma Lazarus wrote a poem in 1883. The statue arrived in New York two years later, packed in pieces. The dedication followed one year after arrival.']
  ].map(([name,cue,solution,clue],index)=>{
    const real=index===4,first=real?1880:1;
    const ranges=solution.map((y,i)=>[y,y+(index===3&&i===1?2:0)]);
    const start=ranges.map(([lo,hi])=>hi<first+8?hi+2:lo-2);
    return {name,cue,clue,real,first,ranges,start,records:real?harbor:town};
  });
}
export function misplaced(l,years){
  return l.ranges.findIndex(([a,b],i)=>years[i]<a||years[i]>b);
}
function create({host,l,api,$,all,controls,animate,finish,active}){
  let years=[...l.start,l.first+4],timer;
  const end=l.first+9;
  host.innerHTML='<div class="fk-world ar-world"><div class="ar-clue"><b>'+
    (l.real?'Museum records · Statue of Liberty':'Story town · Fictional records')+'</b>'+l.clue+
    (l.real?' <a href="'+source+'" target="_blank" rel="noopener noreferrer">NPS records ↗</a>':'')+'</div>'+
    '<div class="ar-village">'+l.records.map(([name,path])=>'<figure>'+img(path,name)+'<figcaption>'+name+'</figcaption></figure>').join('')+'</div>'+
    '<div class="ar-panel">'+actor('Tally')+'<div class="ar-rail">'+[...l.records.map(r=>r[0]),'View'].map((name,i)=>
      '<label>'+name+'<input type="range" aria-label="'+name+' year" min="'+l.first+'" max="'+end+'" value="'+years[i]+'"><output></output></label>').join('')+
    '</div></div></div>'+controls('Restore','<button data-fk="run">Run years</button>');
  const bars=all('input'),pieces=all('figure');
  const play=$('[data-fk="run"]');
  function draw(){
    bars.forEach((r,i)=>{r.value=years[i];r.nextElementSibling.textContent=years[i]});
    pieces.forEach((el,i)=>{
      const on=years[3]>=years[i];
      if(on&&!el.classList.contains('ar-on'))animate(el.querySelector('img'),
        [{transform:'translateY(12px) scale(.4)',opacity:0},{transform:'translateY(-6px)'},{transform:'none'}],420);
      el.classList.toggle('ar-on',on);
      el.querySelector('figcaption').textContent=l.records[i][0]+' · '+years[i];
    });
  }
  function stop(){clearInterval(timer);timer=null;play.textContent='Run years'}
  function run(){
    if(timer){stop();return}
    years[3]=l.first;draw();play.textContent='Pause';
    timer=setInterval(()=>{
      if(!active()){stop();return}
      years[3]++;draw();
      if(years.slice(0,3).includes(years[3]))api.sound.tick();
      if(years[3]>=end)stop();
    },650);
  }
  bars.forEach((r,i)=>r.oninput=()=>{
    if(!active())return;
    stop();api.touch();years[i]=+r.value;
    if(i<3)years[3]=years[i];
    draw();api.say('Viewing year '+years[3]+'. Move View to look earlier or later.');
  });
  draw();
  return {
    guide:'<span><kbd>Tab</kbd> Select record</span><span><kbd>←</kbd> <kbd>→</kbd> Move one year</span><span><kbd>Enter</kbd> Restore</span>',
    begin:()=>animateCast(host,api.reduced),stop,
    action:run,
    demo(auto){
      if(timer)stop();
      if(!auto)api.say('Watch how the View marker reveals each event. Drag a date to change the replay.');
      if(!api.reduced)run();
      else {years[3]=years[0];draw()}
    },
    hint(show){
      stop();
      if(show){years=[...l.ranges.map(r=>r[0]),end];draw();return}
      const i=misplaced(l,years);
      if(i<0){api.say('All records fit. Press Restore.');return}
      const [a,b]=l.ranges[i];bars[i].focus();
      api.say(l.records[i][0]+' belongs in '+(a===b?'year '+a:'years '+a+' through '+b)+'.');
    },
    check(){
      stop();
      const i=misplaced(l,years);
      if(i<0){
        years[3]=end;draw();finish(l.real?'The dedication followed the arrival in New York.':'The archive matches every record!');return;
      }
      const late=years[i]>l.ranges[i][1];
      years[3]=late?l.ranges[i][1]:years[i];draw();
      bars[i].focus();
      animate(pieces[i],[{transform:'translateY(0)'},{transform:'translateY(-9px)'},{transform:'translateY(0)'}],440);
      api.miss(l.records[i][0]+(late?' is missing in year ':' appeared too early in year ')+years[3]+'. Move its marker '+(late?'left.':'right.'),'Each tick is one year.');
    }
  };
}
export function launchQuest(container,quest,callbacks){
  return mini(container,quest,callbacks,{round,create,unit:'Page',goal:'Restore the archive clock',
    skill:'Chronology',place:'Midnight Archive',blurb:'Repair four imaginary town records, then try a real museum timeline.',
    rules:['Slide each record to its year. Pale pictures have not appeared yet.','Run the years or move View by hand. Press Restore when the clues all fit.'],
    instruction:'Each marker sets a date. View shows what has happened by that year.',
    ending:'The archive clock is ticking again! You rebuilt the history of a town and a monument.'});
}
