import {mini} from './field-kit.mjs';

const plants=['Pea','Plum','Pear'];
const art=['<circle cx="32" cy="34" r="24" fill="#9bea57"/>','<ellipse cx="32" cy="35" rx="20" ry="26" fill="#cb94ff"/>','<path fill="#ffcb49" d="M23 16Q32 3 41 16C42 28 56 31 56 43Q56 62 32 62T8 43C8 31 22 28 23 16Z"/>'];
function sprout(p){
  return '<svg aria-hidden="true" viewBox="0 0 64 66"><g stroke="#442537" stroke-width="3">'+art[p]+
    '<path fill="#77d654" d="M32 13Q11 11 13 2Q25 1 32 13Q45 -2 54 5Q49 14 32 13Z"/><path d="M22 32v5m20 -5v5m-14 4q4 6 8 0" fill="none" stroke-linecap="round"/><path stroke="white" d="M17 27l3 -3"/></g></svg>'+plants[p];
}
const jobs=[
  [[0,1,1],[['Replace',2,2]]],
  [[1,2,0],[['Insert',1,0]]],
  [[0,2,1,0],[['Remove',2]]],
  [[2,1,0],[['Insert',0,1],['Replace',3,2]]],
  [[0,2,1,0],[['Remove',1],['Replace',2,2],['Insert',1,1]]]
];
export function execute(row,[op,i,p]){
  if(i<0||i>=row.length+(op==='Insert'?1:0))return null;
  const next=row.slice();
  next.splice(i,op==='Insert'?0:1,...(op==='Remove'?[]:[p]));
  return next;
}
export function round(){
  return jobs.map(([start,plan],k)=>({start,plan,k,target:plan.reduce(execute,start),cue:'step'+k,
    intro:'Make the shipment in '+plan.length+' command'+(plan.length>1?'s':'')+'. Select a tool and a plant, then tap the numbered tray.'}));
}
const label=([op,i,p])=>op+' ['+i+'] '+(plants[p]||'');
function create(ctx){
  const {l,host,$,all,controls,api,animate,pause,finish}=ctx;
  const program=[],ops=['Replace','Insert','Remove'];
  let row=l.start,pc=0,op=ops[Math.min(l.k,2)],plant=0;
  host.innerHTML='<div class="fk-world co-green"><div class="fk-sign">Order · '+l.target.map(p=>'<span>'+sprout(p)+'</span>').join('')+'</div>'+
    '<div class="co-bed"><div class="co-claw"></div><div class="co-trays"></div></div>'+
    '<div class="bk-kit">'+ops.map(a=>'<button data-fk="op">'+a+'</button>').join('')+'</div><div class="bk-kit">'+plants.map((p,i)=>'<button data-fk="seed" data-n="'+i+'">'+sprout(i)+'</button>').join('')+'</div>'+
    '<div class="co-code bk-kit"></div><div class="gm-note" role="status"></div></div>'+
    controls('Run','<button data-fk="step">Step</button><button data-fk="rewind">Rewind</button><button data-fk="undo">Undo</button>');
  const belt=$('.co-trays'),claw=$('.co-claw'),note=$('.gm-note');
  function draw(msg){
    all('[data-fk=op]').forEach(b=>b.setAttribute('aria-pressed',b.textContent===op));
    all('[data-fk=seed]').forEach(b=>{b.disabled=op==='Remove';b.setAttribute('aria-pressed',!b.disabled&&+b.dataset.n===plant)});
    belt.innerHTML=[...row,...(op==='Insert'?[null]:[])].map((p,i)=>'<button data-fk="tray" data-n="'+i+'"><b>['+i+']</b>'+(p===null?'End':sprout(p))+'</button>').join('');
    $('.co-code').innerHTML=Array.from({length:l.plan.length},(_,j)=>program[j]?'<button data-fk="cut" data-n="'+j+'">'+(j<pc?'✓ ':'')+label(program[j])+' ×</button>':'<span>'+(j+1)+' · empty</span>').join('');
    note.textContent=msg||'Step '+pc+' / '+program.length+' · '+(program.length===l.plan.length?'Run the belt or tap a command to remove it.':op+' '+(op==='Remove'?'a tray':plants[plant])+' at which index?');
  }
  function reset(to=0){
    row=l.start;pc=0;
    while(pc<to){const next=execute(row,program[pc]);if(!next)break;row=next;pc++}
    draw();
  }
  function run(single=false){
    if(pc===program.length){
      if(program.length<l.plan.length){draw('Add another command. The belt starts at index 0.');return}
      const i=Array.from({length:Math.max(row.length,l.target.length)},(_,j)=>j).find(j=>row[j]!==l.target[j]);
      if(i===undefined){finish('Shipped · '+row.map(n=>plants[n]).join(' → '));return}
      belt.children[i]?.classList.add('co-error');
      drawError('Check index '+i+'. '+(l.target[i]===undefined?'Remove the extra tray.':'The order needs '+plants[l.target[i]]+'.'));
      return;
    }
    const cmd=program[pc],next=execute(row,cmd),[tool,index]=cmd;
    if(!next){drawError('Step '+(pc+1)+' points past the last tray. Tap that command to remove it.');return}
    claw.style.left=(index+.5)*100/Math.max(index+1,belt.children.length)+'%';
    animate(claw,[{translate:'-50% 0'},{translate:'-50% 35px'},{translate:'-50% 0'}],520);
    api.sound.whoosh();
    pause(310,()=>{
      row=next;pc++;draw(label(cmd)+' · '+(tool==='Insert'?'Higher indices move right.':tool==='Remove'?'The gap closes.':'Other indices stay put.'));
      for(let j=index;j<row.length;j++){
        const from=j===index&&tool!=='Remove'?'0 -36px':tool==='Remove'?'95% 0':'-95% 0';
        if(tool!=='Replace'||j===index)animate(belt.children[j],[{translate:from},{translate:'0 0'}],390);
      }
      api.sound.place();
      pause(490,()=>{if(!single||pc===l.plan.length)run(single);else draw()});
    });
  }
  function drawError(msg){note.textContent=msg;api.miss(msg,'Remove a command or rewind to inspect the belt.') }
  draw();
  return {
    action(a,b){
      const i=+b.dataset.n;
      if(a==='op')op=b.textContent;
      if(a==='seed')plant=i;
      if(a==='step')return run(true);
      if(a==='rewind')return reset();
      if(a==='cut'||a==='undo'){
        const j=a==='undo'?program.length-1:i;
        if(j>=0)program.splice(j,1);
        return reset(Math.min(pc,j));
      }
      if(a==='tray'){
        if(program.length===l.plan.length)return draw('Tap a command to remove it first.');
        program.push([op,i,plant]);api.sound.tick();
        if(program.length<l.plan.length)return draw('Use Step to see the new indices before adding the next command.');
      }
      draw();
    },
    check(){run()},
    hint(show){
      if(show){program.splice(0,program.length,...l.plan);reset()}
      api.say(l.plan.map(label).join(' → '));
    },
    demo(auto){
      animate(claw,[{left:'12%'},{left:'50%',top:'24px'},{left:'12%'}],1000);
      if(!auto)api.say('Choose the tool, then tap a tray to add a command. Insert places a plant before that tray.');
    }
  };
}
export function launchQuest(c,q,cb){
  return mini(c,q,cb,{round,unit:'Shipment',place:'Greenhouse',skill:'List operations',goal:'Program five Cropling shipments.',
    blurb:'Reading from left to right, the first tray has index zero.',
    rules:['Choose Replace, Insert or Remove. Pick a plant if needed. Tap the tray to add that command. Insert places a tray before the one you tap.',
      'Step runs one command. Tap a command to remove it or rewind to replay the same program.'],
    ending:'The greenhouse has filled every order!',create});
}
