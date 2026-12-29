import {mini,img} from './field-kit.mjs';

// Nominative labels. Keep the irregular change in liber/librī visible.
const nouns=[
  ['chest','arc','a','ae','parade/chest-closed.png'],
  ['lamp','lucern','a','ae','climb/castles/1-training-tower/lamp.png'],
  ['book','lib','er','rī','climb/castles/7-sunken-library/book-closed.png']
];
export function round(_,rng){
  const n=rng.int(2,3),last=rng.int(1,3);
  return [
    [0,[1],'first'],[1,[n],'second'],[0,[1,n],'split'],[2,[n,1],'both'],[rng.int(0,2),[last,4-last],'both']
  ].map(([kind,order,cue],i)=>{
    const total=order.reduce((a,b)=>a+b);
    return {name:['A single chest','Light the way','Two gates','Library day','Festival parade'][i],
      kind,order,cue,total,labels:order.map((n,j)=>i>=2&&j===(i%2)?n>1:n===1),
      start:order.length===1?total:order[0]%(total-1)+1};
  });
}
export function inspect(l,left,many){
  return l.order.map((count,i)=>{
    const load=i?l.total-left:left;
    return {load,number:many[i]===(load>1),route:load===count};
  });
}
function create({host,l,api,$,all,controls,pause,animate,finish,active}){
  const [noun,root,one,group,art]=nouns[l.kind],two=l.order.length===2;
  const many=l.labels.slice();
  let left=l.start;
  const words=n=>n+' '+noun+(n===1?'':'s');
  host.innerHTML='<div class="fk-world gt-road"><div class="fk-sign">One '+root+one+' · Many '+root+group+'</div>'+
    '<div class="gt-yard">'+l.order.map((count,i)=>'<section><strong>'+['West','East'][i]+' · needs '+words(count)+'</strong>'+
    '<div class="gt-lane"><div class="gt-train"></div><i></i></div>'+
    '<button data-fk="wheel"></button><small></small></section>').join('')+'</div>'+
    (two?'<div class="ar-rail"><label>Divider<input aria-label="Wagons to West" type="range" min="1" max="'+(l.total-1)+'" value="'+left+'"><output></output></label></div>':'')+
    '</div>'+controls('Send wagons');
  const wheels=all('button[data-fk=wheel]'),trains=all('.gt-train'),signs=all('small'),bar=$('input');
  const label=i=>root+(many[i]?group:one);
  function render(){
    if(bar){bar.value=left;$('output').textContent=left+' | '+(l.total-left)}
    inspect(l,left,many).forEach(({load},i)=>{
      trains[i].innerHTML=('<span>'+img(art,noun)+'</span>').repeat(load);
      wheels[i].innerHTML=root+'<b>'+(many[i]?group:one)+'</b>';
      wheels[i].setAttribute('aria-label','Turn '+['West','East'][i]+' label, now '+label(i));
      signs[i].textContent=words(load)+' loaded';
    });
  }
  if(two)bar.oninput=()=>{
    if(!active())return;
    const from=left;left=+bar.value;render();api.touch();api.sound.tick();
    const wagon=trains[left>from?0:1].lastElementChild;
    animate(wagon,[{transform:'translateX('+(left>from?'':'-')+'180%) rotate(-8deg)'},{transform:'none'}],350);
  };
  render();
  return {
    demo(auto){
      animate(wheels[0].querySelector('b'),[{transform:'rotateX(0)'},{transform:'rotateX(360deg)'}],850);
      animate(trains[0],[{translate:'0'},{translate:'15%'},{translate:'0'}],850);
      if(!auto)api.say('Turn the gold wheel to switch between '+root+one+' and '+root+group+'.');
    },
    action(_,button){
      const i=wheels.indexOf(button);many[i]=!many[i];render();api.sound.tick();
      animate(button.querySelector('b'),[{transform:'rotateX(110deg)'},{transform:'none'}],310);
    },
    hint(show){
      if(show){left=l.order[0];l.order.forEach((n,i)=>many[i]=n>1);render()}
      api.say('West needs '+words(l.order[0])+'. Use '+root+(l.order[0]>1?group:one)+' there.'+(two?' Then check East.':''));
    },
    check(){
      const lanes=inspect(l,left,many);
      const bad=lanes.findIndex(s=>!s.route||!s.number);
      lanes.forEach(({load,number,route},i)=>{
        const pass=route&&number,oneOnly=route&&!number&&load>1;
        const gate=trains[i].nextElementSibling;
        if(pass||oneOnly)animate(gate,[{translate:'0'},{translate:'0 -96%',offset:.23},{translate:'0 -96%',offset:.84},{translate:'0'}],1020);
        const move=pass?trains[i]:oneOnly?trains[i].lastElementChild:trains[i];
        const dx=pass||oneOnly?trains[i].parentElement.clientWidth:10;
        animate(move,[{translate:'0'},{translate:'0',offset:.18},{translate:dx+'px 0'}],840,{fill:pass&&bad<0?'forwards':'none'});
        signs[i].textContent=!route?'Check the divider':!number?(oneOnly?'Only one passed':'Needs a group'):'Gate opens!';
      });
      api.sound.whoosh();
      pause(1040,()=>{
        if(bad<0){finish(l.order.map((n,i)=>words(n)+' · '+label(i)).join(' / '));return}
        const s=lanes[bad],side=bad?'East':'West';
        api.miss(side+(s.route?' has '+words(s.load)+'. Turn its label.':' needs '+words(l.order[bad])+'. Slide the divider.'));
      });
    }
  };
}
export function launchQuest(container,quest,callbacks){
  return mini(container,quest,callbacks,{round,create,unit:'Load',goal:'Open the festival gates',
    place:'Festival Gate',skill:'Singular and plural',blurb:'One wagon carries one item. The label names the whole load.',
    instruction:'Turn a gold wheel to change a label. Match the number at each gate.',
    rules:['One chest is arca. More than one is arcae. Turn a wheel to change the word.','Use the divider to move loaded wagons between the two gates.'],
    ending:'The parade is through! One lamp is lucerna. A whole row of lamps is lucernae.'});
}
