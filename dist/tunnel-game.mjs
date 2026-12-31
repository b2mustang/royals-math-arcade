import {mini} from './field-kit.mjs';

// Each pulse moves horizontally by thrust and vertically by gust + wing.
// Coordinates use half a gate column per unit. Each trial starts at altitude 0.
const names=['Sink','Calm','Lift'];
const tests=[
  [[1]],
  [[1,-1,1]],
  [[0,1,0,-1]],
  [[1,0,-1,0,1]],
  [[0,1,1,0],[1,1,0,-1,-1]]
];
export function round(){
  return tests.map((patterns,k)=>{
    const goal=[[-1,1],[0,k>=2?2:1],[1,k>=3?2:1]].map(([g,t])=>[-g,t]);
    if(k===3)goal[2]=[0,2];
    if(k===4){goal[0]=[0,2];goal[1]=[1,2];goal[2]=[-1,2]}
    const tracks=patterns.map(list=>{
      let x=0,y=0;
      return list.map(g=>{const [a,t]=goal[g+1];x+=t;y+=g+a;return {g,x,y}});
    });
    return {tracks,goal,k,cue:'step'+k,intro:'Each gust adds its push to your wing. Match each gate’s distance with thrust.'};
  });
}
export function fly(track,rules){
  const trace=[{x:0,y:0}];
  let x=0,y=0;
  for(const {g,x:gx,y:gy} of track){
    const [a,t]=rules[g+1];x+=t;y+=a+g;
    const error=x!==gx?(x<gx?'short':'too far'):y!==gy?(y<gy?'low':'high'):'';
    trace.push({x,y,g,error});
    if(error)break;
  }
  return trace;
}
const plus=n=>n>0?'+'+n:String(n);
const title=g=>names[g+1]+' '+plus(g);
const plane='<g class="wt-plane" stroke="#482539" stroke-width="2" stroke-linejoin="round"><path fill="#e46730" d="M-22 -11L-9 -3L21 -2Q31 5 12 6L-15 3Z"/><path d="M8 1L-10 14H-18L-6 0M8 -3L-7 -16H-15L-4 -3" fill="#ffce54"/><path d="M24 -10V12" stroke="#fff"/></g>';
function create(ctx){
  const {l,host,$,all,api,controls,animate,pause,finish}=ctx;
  const gusts=[...new Set(l.tracks.flat().map(t=>t.g))],rules=[0,1,2].map(()=>[0,1]),ghost=[];
  let test=0;
  host.innerHTML='<div class="fk-world wt-world"><div class="wt-track"></div><div class="wt-key"></div>'+
    '<div class="wt-rules">'+gusts.map(g=>'<div data-g="'+g+'"><b>'+title(g)+'</b>'+
      ['Wing','Thrust'].map((part,i)=>'<span><button aria-label="'+names[g+1]+' '+part+' down" data-fk="tune" data-i="'+i+'" data-v="-1">−</button><output></output><button aria-label="'+names[g+1]+' '+part+' up" data-fk="tune" data-i="'+i+'" data-v="1">+</button></span>').join('')+'</div>').join('')+
    '</div><div class="gm-note" role="status"></div></div>'+controls('Fly');
  const note=$('.gm-note');
  function paint(msg){
    const track=l.tracks[test],dx=380/(track.at(-1).x+1),px=x=>35+dx*x,py=y=>136-y*27;
    const path=pts=>pts.map(({x,y})=>px(x)+','+py(y)).join(' ');
    $('.wt-track').innerHTML='<svg viewBox="0 0 460 259" aria-hidden="true">'+
      [0,1,2,3,4,-1,-2,-3,-4].map(y=>'<path stroke="#fff8" stroke-dasharray="5 5" d="M0 '+py(y)+'h460"/>').join('')+
      track.map(({x,y,g},j)=>'<g transform="translate('+px(x)+' '+py(y)+')"><path stroke="#622449" stroke-width="5" d="M0 15V150M0 -15V-41"/><path fill="#fff286" d="M0 -40h32l-7 8 7 9H0Z"/><text x="5" y="-26">'+(j+1)+'</text><ellipse rx="10" ry="17" stroke="#ffcf5d" stroke-width="5" fill="#163b5088"/><path class="wt-tail" stroke="#ff8d6f" stroke-width="6" d="M-7 0l-27 '+(g*14)+'"/></g>').join('')+
      (ghost[test]?'<polyline points="'+path(ghost[test])+'" stroke="#ebe7fa" fill="none" stroke-width="5" stroke-dasharray="8 6"/>':'')+
      '<polyline class="wt-path" fill="none" stroke="#75ffdb" stroke-width="5" points=""/>'+plane+'</svg>';
    const route=$('.wt-path'),glider=$('.wt-plane');
    const pts=[{x:0,y:0}];
    function move(p){
      const prev=pts.at(-1),pos=q=>'translate('+px(q.x)+'px,'+py(q.y)+'px)';
      glider.style.transform=pos(p);
      if(p!==prev){
        pts.push(p);
        animate(glider,[{transform:pos(prev)},{transform:pos(p)+' rotate('+((prev.y-p.y)*13)+'deg)'}],480);
      }
      route.setAttribute('points',path(pts));
    }
    move(pts[0]);
    all('[data-g]').forEach(row=>{
      const [a,t]=rules[+row.dataset.g+1];
      const [wing,thrust]=row.querySelectorAll('output');
      wing.textContent='Wing '+plus(a);thrust.textContent='Thrust '+t;
      row.classList.remove('co-error');
    });
    $('.wt-key').textContent='Test '+(test+1)+' · '+track.map(({g,x,y},i)=>{
      const from=track[i-1]||{x:0,y:0};
      return (i+1)+' '+names[g+1]+' →'+(x-from.x)+' '+(y===from.y?'level':y>from.y?'↑1':'↓1');
    }).join(' · ');
    note.textContent=msg||'Wing + gust = climb. Thrust = distance. One rule per gust.';
    return move;
  }
  function run(){
    const trace=fly(l.tracks[test],rules),move=paint('Testing flight '+(test+1)+'…');
    function tick(i){
      const pt=trace[i];
      move(pt);api.sound.whoosh();
      pause(545,()=>{
        if(pt.error){
          const msg='Gate '+i+' · '+pt.error+'. Adjust '+names[pt.g+1]+(/short|far/.test(pt.error)?' thrust.':' wing.');
          ghost[test]=trace;
          $('[data-g="'+pt.g+'"]').classList.add('co-error');
          note.textContent=msg;api.miss(msg,'The dashed line will show the last attempt.');return;
        }
        if(i+1<trace.length)return tick(i+1);
        if(test+1<l.tracks.length){test++;run();return}
        finish(l.tracks.length===2?'Both winds passed with the same program.':'Cleared '+i+' gate'+(i===1?'':'s')+'!');
      });
    }
    tick(1);
  }
  paint();
  return {
    action(a,b){
      if(a!=='tune')return;
      const g=+b.closest('[data-g]').dataset.g,i=+b.dataset.i,row=rules[g+1];
      row[i]=Math.max(i?1:-1,Math.min(i?2:1,row[i]+Number(b.dataset.v)));
      api.sound.tick();paint();
    },
    check(){test=0;run()},
    hint(show){
      if(show){l.goal.forEach((r,i)=>rules[i]=r.slice());paint()}
      api.say(gusts.map(g=>names[g+1]+' · wing '+plus(l.goal[g+1][0])+', thrust '+l.goal[g+1][1]).join(' / '));
    },
    demo(auto){
      animate($('.wt-plane'),[{translate:'0 0'},{translate:'44px -27px'},{translate:'0 0'}],990);
      if(!auto)api.say('Lift pushes up one. A wing of −1 cancels it. Read the arrows under the tunnel.');
    }
  };
}
export function launchQuest(c,q,cb){
  return mini(c,q,cb,{round,unit:'Flight',place:'Wind tunnel',skill:'Simulation and testing',goal:'Program a glider for changing winds.',
    blurb:'The same rule controls every matching gust.',
    rules:['Read each gate below the tunnel. →2 means thrust 2. ↑1 means climb one, ↓1 means descend one.',
      'Wing plus gust sets the climb. Change the rule beside a missed gate and fly again. The final program must pass two tests.'],
    ending:'Toby can fly through changing weather!',create});
}
