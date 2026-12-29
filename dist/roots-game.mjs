import {mini} from './field-kit.mjs';

const trunks={water:['aqua','water'],carry:['portāre','carry'],lead:['dūcere','lead'],sun:['sōl','sun']};
export const branches={
  aquatic:['water','living in water'],aquarium:['water','tank for water life'],
  portable:['carry','easy to carry'],transport:['carry','carry across'],import:['carry','bring goods in'],export:['carry','send goods out'],
  aque:['water','water'],duct:['lead','channel that leads'],
  solar:['sun','from the sun'],solstice:['sun','sun seems to pause'],solo:['alone','one performer']
};
const name=k=>trunks[k][0]+' · '+trunks[k][1];
export function round(_,rng){
  const carry=rng.shuffle(['transport','portable','import','export']);
  return [
    ['Beneath the soil','Brush all three patches. Graft the water word.',['water'],['aquatic']],
    ['A travelling branch','Find the two words about carrying. Leave the other in the basket.',['carry'],[...carry.slice(0,2),'aquarium']],
    ['An ancient waterway','Cut aqueduct into two roots. One means water and the other means to lead.',rng.shuffle(['water','lead']),['aque','duct']],
    ['The sun impostor','Prune the branch that doesn’t come from the Latin word for sun.',['sun'],['solar','solstice','solo']],
    ['The door in the roots','Grow two branches per tree. Sort by meaning to open the vault.',rng.shuffle(['carry','water']),[...carry.slice(2),'aquarium','aquatic']]
  ].map(([title,task,trees,words],stage)=>({
    name:title,task,trees,words:rng.shuffle(words),stage,cue:'root-raiders',welcomeOnly:true,
    intro:task, soil:stage===0?3:0, seam:stage===2?2:4
  }));
}
export function examine(l,grafts,soil,seam){
  if(soil)return {message:'Sweep over every patch of soil to uncover the root.'};
  if(seam!==4)return {message:'Find the seam just before the part that means “lead.”'};
  for(const w of l.words){
    const family=branches[w][0],tree=grafts[w];
    if(tree&&tree!==family)return {bad:w,message:w==='solo'?'Solo comes from sōlus, meaning alone. Prune that branch.':
      w+' means “'+branches[w][1]+'.” Lift it off '+trunks[tree][0]+' and try again.'};
  }
  const need=l.words.find(w=>l.trees.includes(branches[w][0])&&!grafts[w]);
  return need?{need,message:'A channel is still dry. Check the basket for another related meaning.'}:{ok:true};
}
const bee='<svg class="rr-bee" viewBox="0 0 62 52" aria-hidden="true"><g fill="#e4fdff" stroke="#67bed2" stroke-width="2"><ellipse cx="19" cy="15" rx="10" ry="15" transform="rotate(-45 19 15)"/><ellipse cx="34" cy="14" rx="8" ry="13" transform="rotate(24 34 14)"/></g><ellipse cx="27" cy="32" rx="22" ry="15" fill="#ffc832" stroke="#401831" stroke-width="3"/><path fill="none" stroke="#401831" stroke-width="6" d="M19 19Q10 32 19 45M32 18Q24 31 32 46"/><circle cx="45" cy="31" r="13" fill="#442337"/><circle cx="50" cy="28" r="3" fill="white"/></svg>';
function tree(k,last){
  const crown='M150 179Q132 129 150 93Q161 64 147 18 M150 108Q116 62 67 62L32 34 M150 111Q184 59 227 70L270 36';
  const roots='M150 165C130 221 80 187 25 237M150 172C156 204 208 184 268 236M150 170Q173 215 116 248';
  return '<section class="rr-tree" data-tree="'+k+'"><svg class="rr-oak" aria-hidden="true" viewBox="0 0 300 250" preserveAspectRatio="none">'+
    '<g stroke-linecap="round" fill="none"><path d="'+roots+'" stroke="#693423" stroke-width="17"/><path d="'+roots+'" stroke="#d38c42" stroke-width="8"/>'+
    '<path d="'+crown+'" stroke="#532637" stroke-width="28"/><path d="'+crown+'" stroke="#ac5833" stroke-width="21"/><path d="'+crown+'" stroke="#efa255" stroke-width="7"/>'+
    '<path class="rr-flow" pathLength="1" d="M32 237Q109 197 150 179Q132 129 150 93Q161 64 147 18" stroke="#71feff" stroke-width="8"/></g>'+
    '<g fill="#74bd46" stroke="#225539" stroke-width="3">'+[36,150,264].map((x,j)=>'<path transform="translate('+x+' '+(j===1?25:48)+')" d="M0 0Q-23 5 -27 -24Q0 -26 0 0Q3 -25 27 -23Q23 2 0 0"/>').join('')+'</g></svg>'+
    '<div class="rr-bough"></div><button class="rr-trunk" data-fk="trunk" data-root="'+k+'">'+name(k)+'</button>'+
    (last?'<i class="rr-keyhole" aria-hidden="true">✦</i>':'')+'</section>';
}
function create({host,l,api,active,$,all,animate,controls,pause,finish}){
  const grafts={},covered=new Set(Array.from({length:l.soil},(_,i)=>i));
  let selected,drag,seam=l.seam,split=l.stage!==2;
  if(l.stage===3)for(const w of l.words)grafts[w]='sun';
  host.innerHTML='<div class="fk-world rr-room"><div class="ar-clue"><b>Bee garden · Latin roots</b>'+l.task+'</div>'+
    '<div class="rr-forest">'+bee+l.trees.map(k=>tree(k,l.stage===4)).join('')+
    (l.soil?'<div class="rr-dirt">'+[1,2,3].map(n=>'<button data-fk="dig" aria-label="Brush soil '+n+'">✦</button>').join('')+'</div>':'')+
    (l.stage===4?'<div class="rr-door" aria-hidden="true">✧</div>':'')+'</div>'+
    '<div class="rr-tray"><div class="rr-word"><output></output><input type="range" aria-label="Cut position" min="2" max="6" value="2"><button data-fk="cut">Split</button></div>'+
    '<div class="rr-basket"></div><div class="rr-note" role="status"></div></div></div>'+controls('Pump water');
  const soil=all('[data-fk=dig]'),trees=all('.rr-tree'),basket=$('.rr-basket');
  const leaves=l.words.map(w=>{
    const b=document.createElement('button');
    b.className='rr-leaf';b.dataset.fk='leaf';b.dataset.word=w;
    b.innerHTML='<b>'+w+'</b><small>'+branches[w][1]+'</small>';
    return b;
  });
  function paint(){
    const buried=covered.size>0;
    if(soil.length){
      soil.forEach((b,i)=>{b.classList.toggle('cleared',!covered.has(i));b.tabIndex=covered.has(i)?0:-1});
      $('.rr-dirt').hidden=!buried;
    }
    $('.rr-word').hidden=split;
    $('.rr-word output').textContent='aqueduct'.slice(0,seam)+' | '+'aqueduct'.slice(seam);
    trees.forEach(el=>{
      el.classList.toggle('buried',buried);
      el.querySelector('button').disabled=buried||!split;
    });
    leaves.forEach(b=>{
      const w=b.dataset.word,k=grafts[w];
      const parent=k?$('[data-tree="'+k+'"] .rr-bough'):basket;
      if(b.parentNode!==parent)parent.append(b);
      b.hidden=!split;b.disabled=buried;
      b.setAttribute('aria-pressed',String(selected===w));
      b.setAttribute('aria-label',(k?'Prune ':'Graft ')+w+' · '+branches[w][1]+(k?' from '+trunks[k][0]:''));
    });
    $('.rr-note').textContent=buried?'Soil patches left · '+covered.size:!split?'Slide the cut to the join between the two parts.':
      selected?'Plant '+selected+' on a trunk.':l.stage===3?'Tap a branch to remove it. Tap a loose word to put it back.':'Drag a word to a trunk or tap both. Tap a graft to lift it.';
  }
  function dig(b){
    if(!covered.delete(soil.indexOf(b)))return;
    api.touch();api.sound.tick();
    animate(b,[{transform:'scale(1)'},{transform:'scale(.5) translateY(25px)',opacity:0}],230);paint();
    if(!covered.size)api.say('Aqua means water. Bring it a word from its family.');
  }
  function move(w,k){
    const b=leaves[l.words.indexOf(w)],before=b.getBoundingClientRect();
    if(k===grafts[w])return;
    if(k&&Object.values(grafts).filter(t=>t===k).length>=(l.trees.length===1?3:2)){
      api.say('That tree is full. Lift a branch before adding another.');return;
    }
    if(k)grafts[w]=k;else delete grafts[w];
    selected=null;b.classList.remove('rr-dry');api.touch();api.sound.place();paint();
    const after=b.getBoundingClientRect();
    animate(b,[{transform:'translate('+(before.x-after.x)+'px,'+(before.y-after.y)+'px)'},{transform:'none'}],300);
    b.focus({preventScroll:true});
    if(k)api.say(w+' joined '+name(k)+'.');
    else api.say('Lifted '+w+'. The other grafts are safe.');
  }
  const forest=$('.rr-forest');
  function clearDrag(){drag?.ghost?.remove();drag=null}
  for(const b of [...soil,...leaves]){
    b.onpointerdown=e=>{
      if(!active()||drag||!e.isPrimary||e.button!==0)return;
      b.setPointerCapture(e.pointerId);
      drag={id:e.pointerId,x:e.clientX,y:e.clientY};
    };
    b.onpointermove=e=>{
      if(!active()||drag?.id!==e.pointerId)return;
      if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<5)return;
      drag.moved=true;
      if(soil.includes(b)){
        dig(b);
        const next=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-fk=dig]');
        if(next&&soil.includes(next))dig(next);
        return;
      }
      if(!drag.ghost){
        const ghost=drag.ghost=b.cloneNode(true);ghost.classList.add('rr-ghost');ghost.setAttribute('aria-hidden','true');ghost.tabIndex=-1;host.append(ghost);
      }
      drag.ghost.style.left=e.clientX+'px';drag.ghost.style.top=e.clientY+'px';
    };
    b.onpointerup=e=>{
      if(drag?.id!==e.pointerId)return;
      const moved=drag.moved;clearDrag();
      if(!active()||!moved)return;
      const suppress=ev=>{if(ev.detail)ev.stopImmediatePropagation()};
      b.addEventListener('click',suppress,{once:true,capture:true});
      setTimeout(()=>b.removeEventListener('click',suppress,true),350);
      if(soil.includes(b))return;
      const to=document.elementFromPoint(e.clientX,e.clientY),tree=to?.closest('.rr-tree');
      if(tree&&trees.includes(tree))move(b.dataset.word,tree.dataset.tree);
      else if(to?.closest('.rr-tray')&&grafts[b.dataset.word])move(b.dataset.word,null);
    };
    b.onlostpointercapture=clearDrag;
  }
  $('.rr-word input').oninput=e=>{if(active()){seam=+e.target.value;api.touch();api.sound.tick();paint()}};
  function pump(){
    const result=examine(l,grafts,covered.size,split?4:seam);
    if(!split&&seam===4){api.say('Tap Split, then plant the two pieces.');return}
    all('.rr-flow').forEach(el=>animate(el,[{strokeDashoffset:1},{strokeDashoffset:result.ok?0:.55}],650));
    if(!result.ok){
      if(result.bad){
        const b=leaves[l.words.indexOf(result.bad)];b.classList.add('rr-dry');
        animate(b,[{rotate:'-5deg'},{rotate:'6deg'},{rotate:'0deg'}],420);
      }
      api.miss(result.message,'Use each word’s meaning to find its Latin family.');return;
    }
    api.sound.whoosh();forest.classList.add('rr-live');
    animate($('.rr-bee'),[{left:'8%',top:'15%'},{left:'47%',top:'-3%'},{left:'84%',top:'22%'}],1050);
    for(const b of leaves)if(grafts[b.dataset.word])animate(b,[{scale:.87},{scale:1.07},{scale:1}],520,{delay:340});
    if(l.stage===4){
      animate($('.rr-door'),[{rotate:'0deg',scale:1},{rotate:'180deg',scale:1.2},{rotate:'360deg',scale:1}],820,{delay:500});
      $('.rr-door').textContent='★';
    }
    pause(l.stage===4?1350:950,()=>finish(['Aquatic comes from aqua, water.','Portāre means to carry. The cargo can travel in or out.',
      'An aqueduct leads water from one place to another.','Solar and solstice share sōl. Solo comes from sōlus, alone.',
      'Both water and carrying have living branches. The garden vault is open!'][l.stage]));
  }
  paint();
  return {
    action(action,b){
      if(action==='dig')dig(b);
      if(action==='cut'){
        if(seam!==4){api.miss('That cut breaks a root. Leave duct together at the end.','Try cutting after the e.');return}
        split=true;api.sound.clunk();paint();api.say('Aque is the water part. Duct comes from dūcere, to lead.');
      }
      if(action==='leaf'){
        const w=b.dataset.word;
        if(grafts[w])move(w,null);
        else if(l.stage===3)move(w,'sun');
        else{selected=selected===w?null:w;api.sound.click();paint()}
      }
      if(action==='trunk'){
        if(selected)move(selected,b.dataset.root);
        else api.say('Pick a branch first. '+name(b.dataset.root)+'.');
      }
    },
    demo(auto){
      const target=covered.size?soil.find((b,i)=>covered.has(i)):!split?$('.rr-word output'):leaves[0];
      animate(target,[{scale:1},{scale:1.12,filter:'brightness(1.55)'},{scale:1}],850);
      if(!split)animate($('.rr-word input'),[{scale:1},{scale:1.1},{scale:1}],580);
      if(covered.size){
        soil.forEach((el,i)=>{if(covered.has(i))animate(el,[{opacity:1},{opacity:.35},{opacity:1}],520,{delay:i*240})});
      }else if(split&&l.stage!==3){
        const loose=leaves.find(el=>!grafts[el.dataset.word]&&l.trees.includes(branches[el.dataset.word][0]));
        if(loose){
          const a=loose.getBoundingClientRect(),b=trees[l.trees.indexOf(branches[loose.dataset.word][0])].querySelector('button.rr-trunk').getBoundingClientRect();
          const ghost=loose.cloneNode(true);ghost.classList.add('rr-ghost');ghost.setAttribute('aria-hidden','true');ghost.tabIndex=-1;
          ghost.style.left=a.x+a.width/2+'px';ghost.style.top=a.y+a.height/2+'px';
          if(!api.reduced){
            host.append(ghost);
            const demo=animate(ghost,[{opacity:.7},{left:b.x+b.width/2+'px',top:b.y+b.height/2+'px',opacity:.35}],950);
            demo.onfinish=()=>ghost.remove();
          }
        }
      }
      if(!auto)api.say($('.rr-note').textContent);
    },
    hint(show){
      if(show){
        covered.clear();split=true;seam=4;selected=null;
        l.words.forEach(w=>{const k=branches[w][0];if(l.trees.includes(k))grafts[w]=k;else delete grafts[w]});
        leaves.forEach(b=>b.classList.remove('rr-dry'));paint();
      }
      api.say(l.stage===3?'Solo is from sōlus, alone. Lift it off the sun tree.':
        l.words.filter(w=>l.trees.includes(branches[w][0])).map(w=>w+' → '+trunks[branches[w][0]][0]).join(' · '));
    },
    check:pump,stop:clearDrag
  };
}
export function launchQuest(container,quest,callbacks){
  return mini(container,quest,callbacks,{round,create,unit:'Tree',place:'The Root Vault',skill:'Latin in English',goal:'Wake the garden',
    blurb:'The bees need flowers. Send water along the roots by growing English branches on Latin trunks.',
    rules:['Brush away the soil. Drag a word to its trunk, or tap the word and then the trunk.',
      'Tap a branch to prune it. Pump water when every related word is growing.'],
    instruction:'Match by meaning, then pump water.',ending:'You uncovered Latin roots, rescued a sun tree and opened the vault.'});
}
