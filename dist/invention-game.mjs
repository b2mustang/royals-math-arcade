import {mini} from './field-kit.mjs';

const source='https://collection.sciencemuseumgroup.org.uk/objects/co1031/early-pendulum-clock-by-salomon-coster-c-1657-spring-driven-pendulum-clocks-verge-escapements';
const notes=[
  'Clockmakers already used gears before pendulum clocks. Connect the brass crank to the blue wheel.',
  'A pair of gears reverses direction. Make the blue wheel turn clockwise like the crank.',
  'Clock hands need different speeds. Make the blue wheel turn twice per crank turn.',
  'In 1656 Christiaan Huygens built a pendulum clock. Fit a pendulum to pace the ticks and close both gaps.',
  'In 1657 Salomon Coster made clocks using Huygens’s design. Restore the pendulum and both gears for two clockwise turns.'
];
export function round(_,rng){
  return ['fit','turn','speed','repair','repair'].map((cue,i)=>({
    name:['Older clockwork','Reverse the motion','Double time','A steadier tick','Coster’s workshop'][i],cue,stage:i,
    middle:i===3,start:[rng.int(1,4),rng.int(1,4)],target:[-1,1,-2,1,2][i]
  }));
}
// A gear's angular displacement is inversely proportional to its tooth count.
// Each gap breaks transmission to every wheel beyond it.
export function model({middle,small,gaps}){
  const teeth=middle?[24,16,small?12:24]:[24,small?12:24];
  const x=[28],turns=[1];
  for(let i=1;i<teeth.length;i++){
    x.push(x[i-1]+teeth[i-1]+teeth[i]+gaps[i-1]*5);
    turns.push(gaps[i-1]||!turns[i-1]?0:(i%2?-1:1)*24/teeth[i]);
  }
  return {teeth,x,turns};
}
export function problem(l,state){
  const {turns}=model(state),out=turns.at(-1);
  if(!out)return 'Slide '+(turns[1]?'the second':'the first')+' axle left until its teeth meet the next wheel.';
  if(Math.sign(out)!==Math.sign(l.target))return 'The blue wheel goes backward. Add a middle gear to reverse it again.';
  if(out!==l.target)return 'The blue wheel turns just once. Fit a smaller wheel with half as many teeth.';
  if(l.stage>=3&&!state.pendulum)return 'The gears run but the tick is uneven. Hang the pendulum.';
  return '';
}
function gear(r,i,last,x){
  let path='';
  for(let t=0;t<r;t++)for(const [p,dr] of [[-.37,-1.65],[-.2,1.65],[.2,1.65],[.37,-1.65]]){
    const a=(t+p+(i%2)*.5)*Math.PI*2/r;
    path+=(path?'L':'M')+((r+dr)*Math.cos(a)).toFixed(2)+' '+((r+dr)*Math.sin(a)).toFixed(2);
  }
  return '<g transform="translate('+x+' 30)"><g class="ir-cog">'+
    '<path d="'+path+'Z" fill="url(#'+(last?'ir-blue':'ir-gold')+')" stroke="#482224" stroke-width=".5"/>'+
    '<circle r="'+(r-4)+'" fill="#19253e" stroke="#ffefad" stroke-width=".65"/>'+
    Array.from({length:6},(_,j)=>'<path d="M0 0V-'+(r-3)+'" stroke="'+(last?'#45adbb':'#bf7032')+'" stroke-width="2.6" transform="rotate('+j*60+')"/>').join('')+
    '<path d="M0 0V-'+(r-2)+'" stroke="#fff4cb" stroke-width="2.3"/><circle cy="-'+(r-4)+'" r="2.5" fill="white"/>'+
    '<circle r="4" fill="#ffcf72" stroke="#613321"/><circle r="1.6" fill="#53272d"/></g></g>';
}
function create({host,l,api,$,all,controls,animate,finish,pause,active}){
  const s={middle:l.middle,small:false,pendulum:false,gaps:l.start.slice()};
  const links=l.stage===1||l.stage===4,size=l.stage===2||l.stage===4,time=l.stage>=3;
  host.innerHTML='<div class="fk-world ir-shop"><div class="ar-clue"><b>Model clock · '+(time?'The Hague':'Gear workshop')+'</b>'+notes[l.stage]+
    (time?' <a href="'+source+'" target="_blank" rel="noopener noreferrer">Science Museum ↗</a>':'')+'</div>'+
    '<div class="ir-bench"><svg viewBox="0 0 205 61" aria-label="Model gears" role="img"><defs>'+
    ['gold','blue'].map((id,i)=>'<linearGradient id="ir-'+id+'" x2=".3" y2="1"><stop stop-color="'+(i?'#acf6f3':'#ffdd88')+'"/><stop offset="1" stop-color="'+(i?'#178aad':'#b35223')+'"/></linearGradient>').join('')+
    '</defs><g class="ir-parts"></g></svg><div class="ir-result" aria-live="polite"></div></div>'+
    '<div class="ar-rail">'+[1,2].map(i=>'<label>Axle '+i+'<input type="range" aria-label="Axle '+i+'" min="0" max="4" value="'+s.gaps[i-1]+'"><output></output></label>').join('')+'</div>'+
    '<div class="ir-tools">'+(links?'<button data-fk="middle"></button>':'')+(size?'<button data-fk="small"></button>':'')+(time?'<button data-fk="pendulum"></button>':'')+'</div></div>'+controls('Turn crank');
  const sliders=all('input'),display=$('.ir-result');
  function draw(){
    const {teeth,x}=model(s);
    sliders.forEach((el,i)=>{
      el.parentElement.hidden=i===1&&!s.middle;
      el.value=s.gaps[i];el.nextElementSibling.textContent=s.gaps[i]?'Gap '+s.gaps[i]:'Fit';
    });
    for(const el of all('.ir-tools button')){
      const k=el.dataset.fk;
      el.textContent=({middle:['Add middle gear','Lift middle gear'],small:['Fit small wheel','Fit large wheel'],pendulum:['Hang pendulum','Lift pendulum']})[k][+s[k]];
    }
    const offset=(time?168:205)/2-(x.at(-1)+teeth.at(-1)-4)/2;
    $('.ir-parts').innerHTML=teeth.map((r,i)=>gear(r,i,i===teeth.length-1,x[i]+offset)).join('')+
      (time?'<g transform="translate(186 9)"><g class="ir-bob" opacity="'+(s.pendulum?'1':'.23')+'"><path d="M0 0V39" stroke="#e9ac54" stroke-width="2"/><circle r="3" fill="#fff6c3"/><circle cy="39" r="7" fill="url(#ir-gold)" stroke="#ffe7ac"/></g></g>':'');
    display.textContent=teeth.join(' → ')+' teeth'+(time?' · '+(s.pendulum?'Pendulum fitted':'Empty hook'):'');
  }
  sliders.forEach((el,i)=>el.oninput=()=>{
    if(active()){s.gaps[i]=+el.value;draw();api.touch();api.sound.tick()}
  });
  draw();
  function crank(demo){
    const {turns}=model(s),out=turns.at(-1);
    const ms=demo?790:1620;
    all('.ir-cog').forEach((wheel,i)=>{
      const steps=time&&!s.pendulum?[0,.07,.67,.76,1]:[0,.25,.5,.75,1];
      animate(wheel,steps.map(p=>({transform:'rotate('+turns[i]*p*360+'deg)'})),ms,{easing:'linear'});
    });
    if(s.pendulum)animate($('.ir-bob'),[0,15,0,-15,0,15,0,-15,0].map(a=>({transform:'rotate('+a+'deg)'})),ms);
    if(!demo)display.textContent='Blue wheel · '+(out?Math.abs(out)+(out>0?' clockwise':' counterclockwise')+(time?(s.pendulum?' · steady':' · uneven'):''):'stopped');
  }
  return {
    demo(auto){crank(true);if(!auto)api.say('The white dots mark each turn. A gap stops the next wheel.')},
    action(k){s[k]=!s[k];api.sound.place();draw();animate($('.ir-parts'),[{opacity:.4},{opacity:1}],220)},
    hint(show){
      if(show){s.gaps=[0,0];s.middle=l.target>0;s.small=Math.abs(l.target)===2;s.pendulum=time;draw()}
      api.say(problem(l,s)||'Ready to test. Turn the crank.');
    },
    check(){
      const issue=problem(l,s);api.sound.clunk();crank(false);
      pause(1700,()=>{
        if(issue){api.miss(issue);return}
        finish(['The gears pass motion in opposite directions.','An extra gear reversed the motion again.','Half as many teeth, twice as many turns!','Huygens used a swinging pendulum to regulate a clock.','Coster helped turn a design into working clocks.'][l.stage]);
      });
    }
  };
}
export function launchQuest(container,quest,callbacks){
  return mini(container,quest,callbacks,{round,create,unit:'Build',place:'Clockmakers’ Hall',skill:'Innovation over time',
    goal:'Build a pendulum clock',blurb:'Try a simplified gear model, then explore how a scientist and a clockmaker improved timekeeping.',
    instruction:'Slide each axle to close the gaps. Turn the crank to test the gears.',
    rules:['Follow the white dots. The crank drives the first wheel. Each new gear reverses the turn.','Add or lift parts as you work. Watch how a pendulum steadies the model’s tick.'],
    ending:'In 1656 Huygens built a pendulum clock. In 1657 Coster made clocks using the design. Both built on older clockwork.'});
}
