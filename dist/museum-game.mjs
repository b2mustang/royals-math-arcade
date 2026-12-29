import {mini} from './field-kit.mjs';
const seal=['◆','☾','✳','≋','✿','▰','✶','◉'];
const source='https://www.metmuseum.org/perspectives/cylinder-seals-tiny-treasures-that-leave-a-big-impression';
export function pattern(turn){return seal.map((_,i)=>seal[(i+turn)%seal.length]);}
export function round(_,rng){
  return ['turn','depth','proof','proof','last'].map((cue,i)=>{
    const turn=rng.int(1,7);
    return {name:['The first mark','Edge of the tablet','Worn clay','Broken seal','The last impression'][i],
      turn,row:i===0?1:rng.pick([0,2]),cue,mask:[[],[],[2,5],[0,1,4,7],[0,1,3,4,5,7]][i]};
  });
}
export function fits(l,turn,row){
  return row===l.row&&pattern(turn).every((x,i)=>l.mask.includes(i)||pattern(l.turn)[i]===x);
}
function create({host,l,api,$,all,controls,animate,finish,pause}){
  const line=(symbols,mask=[])=>symbols.map((s,i)=>'<b class="'+(mask.includes(i)?'worn':'')+'">'+(mask.includes(i)?'·':s)+'</b>').join('');
  host.innerHTML='<div class="fk-world mu-room"><div class="ar-clue"><b>Museum lab · Model cylinder seals</b>Rolling an engraved cylinder over soft clay leaves a repeating design. Recreate the surviving marks. <a href="'+source+'" target="_blank" rel="noopener noreferrer">The Met ↗</a></div>'+
    '<div class="mu-trays"><section>Old impression<div class="mu-clay"><div class="mu-line" style="top:'+l.row*30+'%">'+line(pattern(l.turn),l.mask)+'</div></div></section>'+
    '<section>Your clay<div class="mu-clay"><div class="mu-line"></div><div class="mu-roll"></div></div></section></div>'+
    '<div class="ar-rail"><label>Turn<input aria-label="Turn cylinder" type="range" min="0" max="7" value="0"><output></output></label>'+
    '<label>Height<input aria-label="Stamp height" type="range" min="0" max="2" value="1"><output></output></label></div></div>'+
    controls('Roll seal');
  const [turn,row]=all('input'),clay=all('.mu-line')[1],roll=$('.mu-roll');
  function draw(){
    const q=+turn.value,r=+row.value;
    clay.style.top=roll.style.top=r*30+'%';
    clay.innerHTML=line(pattern(q));roll.textContent=seal[q];clay.classList.remove('inked');
    turn.nextElementSibling.textContent=seal[q];row.nextElementSibling.textContent=['High','Mid','Low'][r];
  }
  function stamp(){
    const width=clay.clientWidth;
    animate(roll,[{transform:'translateX(0)'},{transform:'translateX('+width+'px) rotateY(720deg)'}],900);
    animate(clay,[{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0% 0 0)'}],900);
    clay.classList.add('inked');
  }
  turn.oninput=row.oninput=()=>{draw();api.touch();api.sound.tick()};
  draw();
  return {
    demo(auto){stamp();if(!auto)api.say('Turn changes the first symbol. Height changes the row. A dot is a worn spot, not evidence.')},
    hint(show){
      if(show){turn.value=l.turn;row.value=l.row;draw()}
      api.say('Look at mark '+(l.mask.includes(0)?3:1)+' and count across both impressions. Match its row, too.');
    },
    check(){
      const good=fits(l,+turn.value,+row.value);
      api.sound.clunk();stamp();
      pause(930,()=>{
        if(good){finish('Your seal fits every surviving mark. Its other marks are a reconstruction.');return}
        const j=pattern(+turn.value).findIndex((s,i)=>!l.mask.includes(i)&&s!==pattern(l.turn)[i]);
        if(j>=0)clay.children[j].classList.add('off');
        api.miss(+row.value!==l.row?'Shift the roller '+(+row.value>l.row?'up':'down')+' to match the old row.':'Compare mark '+(j+1)+'. Turn the cylinder and try again.');
      });
    }
  };
}
export function launchQuest(container,quest,callbacks){
  return mini(container,quest,callbacks,{round,create,unit:'Seal',goal:'Read the marks in the clay',
    place:'Museum Workshop',skill:'Evidence',blurb:'Explore a tool used in ancient Mesopotamia. These practice patterns are invented.',
    rules:['Slide Turn to rotate your replica. Use Height to move its track.','Roll the seal and compare both prints. Dots indicate missing evidence.'],
    instruction:'Align the surviving symbols, then roll the seal across the clay.',
    ending:'The impressions match! A replica can show how marks were made. It cannot tell us for certain who made them.'});
}
