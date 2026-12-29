import {mini} from './field-kit.mjs';

// First/second-declension adjectives. The four cells in each row are
// nominative singular/plural, then accusative singular/plural.
const genders=['feminine','masculine','neuter'];
const nouns=[
  ['rose','roses','rosa','rosae','rosam','rosās'],
  ['book','books','liber','librī','librum','librōs'],
  ['gift','gifts','dōnum','dōna','dōnum','dōna']
];
const forms=[['a','ae','am','ās'],['us','ī','um','ōs'],['um','a','um','a']];
const colors=[['aure','golden','gold'],['alb','white','snow'],['caerule','blue','sea']];
const positions=['top','upper right','right','lower right','bottom','lower left','left','upper left'];
const wrap=n=>(n%8+8)%8;
export function ending(tile){return forms[tile.gender][tile.form]}
export function aligned(tile,turn){return wrap(tile.slot+turn)===0}
export function round(_,rng){
  const layouts=[[[0,0]],[[1,0]],[[rng.int(0,2),1]],[[rng.int(0,1),2]],[[2,1],[rng.int(0,1),3]]];
  return layouts.map((layout,i)=>{
    const slot=rng.int(1,7),inks=rng.shuffle([0,1,2]);
    return {name:['First light','The bookbinder','A row of tiles','What I see','The twin seams'][i],
      cue:['turn','gender','plural','object','pair'][i],
      tiles:layout.map(([gender,form],k)=>{
        const ink=i===0?0:i===1?1:i===2?2:inks[k];
        const ring=[...new Set(forms.map(row=>row[form]))];
        if(form>=2)ring.push(forms[gender][form-2]);
        const choices=rng.shuffle([...new Set(ring)]);
        const initial=choices.findIndex(e=>e!==forms[gender][form]);
        return {gender,form,ink,slot:wrap(slot+k*4),choices,initial};
      })};
  });
}
export function tileText(t){
  const [root,color]=colors[t.ink],noun=nouns[t.gender];
  const object=t.form>=2,plural=t.form%2;
  return {root,color,word:noun[t.form+2],meaning:(object?'I see ':'')+(plural?'':'a ')+color+' '+noun[plural],
    grammar:genders[t.gender]+' · '+(plural?'plural':'singular')+' · '+(object?'object (accusative)':'label (nominative)')};
}
function create({host,l,api,$,all,animate,controls,pause,finish,active}){
  let step=0,turn=0,dial=l.tiles[0].initial,drag;
  const tile=()=>l.tiles[step];
  const multiple=l.tiles.length>1;
  host.innerHTML='<div class="fk-world mo-room"><div class="mo-table">'+
    '<div class="mo-press"><div class="mo-arrow" aria-hidden="true">▼</div><div class="mo-sun">'+
    l.tiles.map(t=>'<div class="mo-sector" style="--slot:'+t.slot*45+'deg"></div>').join('')+
    '<div class="mo-hub">✦</div></div>'+
    '<div class="mo-line"><button data-fk="left" aria-label="Turn sun left">↶</button><output></output><button data-fk="right" aria-label="Turn sun right">↷</button></div></div>'+
    '<section class="mo-slate"><b class="mo-name"></b><div class="mo-meaning"></div><div class="mo-grammar"></div>'+
    '<div class="mo-line"><button data-fk="prev" aria-label="Previous ending">‹</button><div class="mo-tile"><span></span><strong></strong></div><button data-fk="next" aria-label="Next ending">›</button></div>'+
    '<div class="mo-model"></div><div class="mo-rule"></div></section></div></div>'+controls('Slide tile');
  const sun=$('.mo-sun'),piece=$('.mo-tile'),gaps=all('.mo-sector'),label=$('.mo-press output');
  const update=()=>{
    const t=tile(),txt=tileText(t);
    sun.style.transform='rotate('+turn*45+'deg)';
    label.textContent='Gap · '+positions[wrap(t.slot+turn)];
    gaps.forEach((g,i)=>{g.classList.toggle('marked',i===step);g.hidden=i<step});
    $('.mo-name').textContent=(multiple?'Tile '+(step+1)+' of 2 · ':'')+txt.word;
    $('.mo-meaning').textContent=txt.meaning;
    $('.mo-grammar').textContent=txt.grammar;
    piece.dataset.ink=colors[t.ink][2];
    piece.querySelector('span').textContent=txt.root;
    piece.querySelector('strong').textContent=t.choices[dial];
    $('.mo-model').textContent=(t.form>=2?'Videō ':'')+txt.word+' '+txt.root+t.choices[dial]+(t.form>=2?'.':'');
    $('.mo-rule').innerHTML=genders.map((g,i)=>'<span>'+g+'<b>–'+forms[i][t.form]+'</b></span>').join('');
  };
  function move(delta){turn+=delta;api.sound.tick();update()}
  const angle=e=>{const b=sun.getBoundingClientRect();return Math.atan2(e.clientY-b.y-b.height/2,e.clientX-b.x-b.width/2)};
  sun.onpointerdown=e=>{
    if(!e.isPrimary||!active()||e.button!==0)return;
    drag={id:e.pointerId,angle:angle(e),sum:turn};sun.setPointerCapture(e.pointerId);api.touch();
  };
  sun.onpointermove=e=>{
    if(e.pointerId!==drag?.id||!active())return;
    const a=angle(e),d=a-drag.angle;
    drag.sum+=Math.atan2(Math.sin(d),Math.cos(d))*4/Math.PI;drag.angle=a;
    if(Math.round(drag.sum)!==turn)move(Math.round(drag.sum)-turn);
  };
  sun.onlostpointercapture=()=>{drag=null};
  function action(name){
    piece.classList.remove('cracked');
    if(name==='left'||name==='right'){move(name==='left'?-1:1);return}
    const n=tile().choices.length;
    dial=(dial+n+(name==='prev'?-1:1))%n;
    update();api.sound.tick();
    animate(piece.querySelector('strong'),[{transform:'rotateX(-95deg)'},{transform:'none'}],240);
  }
  function hint(show){
    const t=tile();
    if(show){turn=-t.slot;dial=t.choices.indexOf(ending(t));piece.classList.remove('cracked');update()}
    api.say('Turn the marked gap to the top. For '+tileText(t).grammar+', carve –'+ending(t)+'.');
  }
  function check(){
    const t=tile(),txt=tileText(t);
    if(!aligned(t,turn)){
      animate(label,[{translate:'-6px'},{translate:'6px'},{translate:'0'}],300);
      api.miss('The marked gap is at the '+positions[wrap(t.slot+turn)]+'. Turn it to the gold arrow.');return;
    }
    const good=t.choices[dial]===ending(t);
    const a=piece.getBoundingClientRect(),b=sun.getBoundingClientRect();
    const target='translate('+(b.left+b.width/2-a.left-a.width/2)+'px,'+(b.top+b.height*.15-a.top-a.height/2)+'px) scale(.43)';
    animate(piece,[{transform:'none'},{transform:target,offset:.65},{transform:good?target:'none',opacity:good?0:1}],620);
    api.sound.place();
    pause(640,()=>{
      if(!good){
        piece.classList.add('cracked');
        api.miss('The seam cracked. Look up the '+genders[t.gender]+' ending under the tile.','Turn the ending with the small arrows.');return;
      }
      gaps[step].hidden=true;api.sound.whoosh();
      animate(sun,[{filter:'brightness(1.7)'},{filter:'brightness(1)'}],560);
      const message=$('.mo-model').textContent.replace(/[.]$/,'')+' · '+txt.meaning;
      if(step===l.tiles.length-1){finish(message);return}
      step++;dial=tile().initial;api.fresh();update();api.say(message+'. One more seam!');
    });
  }
  update();
  return {
    demo(auto){
      animate(sun,[{rotate:'0deg'},{rotate:'45deg'},{rotate:'0deg'}],1050);
      animate(piece,[{translate:'0'},{translate:'0 -9px'},{translate:'0'}],520,{delay:700});
      if(!auto)api.say('Turn the sun until the bright gap meets the arrow. Change the ending with ‹ and ›.');
    },
    action,hint,check,
    guide:'<span><kbd>← →</kbd> Turn sun</span><span><kbd>↑ ↓</kbd> Carve ending</span><span><kbd>Enter</kbd> Fit tile</span>',
    key(e){
      const k={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'next',ArrowDown:'prev'}[e.key];
      if(!k)return false;
      api.touch();action(k);return true;
    }
  };
}
export function launchQuest(container,quest,callbacks){
  return mini(container,quest,callbacks,{round,create,unit:'Panel',place:'The Sun Court',goal:'Restore the sun mosaic',
    skill:'Adjective agreement',blurb:'The word for a color changes to agree with the thing it describes.',
    rules:['Drag the sun or use its curved arrows to line up the bright gap at the top.','Read the noun’s gender, number and role. Use the ending guide to carve its color, then slide in the tile.'],
    instruction:'Turn the bright gap to the top. Carve the matching color ending and slide in the tile.',
    ending:'The mosaic is whole. You changed the colors to match the gender, number and case of their nouns.'});
}
