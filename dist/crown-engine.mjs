const FLOOR=195;
const RUN_SPEED=150;
const JUMP_SPEED=302;
const GRAVITY=810;
const STATION_GAP=[285,315,345];
const STEP=74;
const choose=(lo,hi)=>lo+Math.floor(Math.random()*(hi-lo+1));
const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));

function question(level,index) {
  const limit=level===1?10:20;
  const subtract=(index+level)%2===0;
  const a=choose(1,level===1?7:level===2?13:16);
  const b=choose(1,limit-a);
  const first=subtract?a+b:a;
  const answer=subtract?a:a+b;
  const choices=[answer];
  const candidates=[-1,1,-2,2,-3,3].map(d=>answer+d).filter(n=>n>=0 && n<=limit);
  while(choices.length<3)choices.push(candidates.splice(choose(0,candidates.length-1),1)[0]);
  for(let i=choices.length-1;i>0;i--) {
    const j=choose(0,i);
    [choices[i],choices[j]]=[choices[j],choices[i]];
  }
  return {
    equation:first+(subtract?' − ':' + ')+b+' = ?',answer,choices,
    hint:'Start at '+first+' and count '+(subtract?'back ':'on ')+b+'.'
  };
}
function startStation(s) {
  const q=s.questions[s.collected];
  s.equation=q.equation;
  s.answer=q.answer;
  s.retried=false;
  const first=105+STATION_GAP[s.level-1]*s.collected;
  s.pickups=q.choices.map((value,index)=>({x:first+index*STEP,y:122,value}));
  s.nextTargetX=first+STEP;
}
export function createLevel(level=1) {
  if(!Number.isInteger(level)||level<1||level>3)throw new RangeError('Crown Count has levels 1 through 3.');
  const doorX=105+STATION_GAP[level-1]*4+2*STEP+164;
  const s={
    level,groundY:FLOOR,doorX,doorPhase:0,nearDoor:false,charged:false,complete:false,
    collected:0,cleanMatches:0,effectTime:0,feedback:'',message:'',camera:0,cooldown:0,
    player:{x:32,y:FLOOR,vx:0,vy:0,facing:1,grounded:true},
    questions:Array.from({length:5},(_,i)=>question(level,i))
  };
  startStation(s);
  return s;
}
function touchUpgrade(s,pick) {
  if(pick.value!==s.answer) {
    s.retried=true;
    s.feedback='wrong';s.effectTime=2.8;
    s.message=pick.value+' is a different number. '+s.questions[s.collected].hint;
    s.cooldown=.42;
    const p=s.player;
    p.vx=0;p.vy=0;p.y=s.groundY;p.grounded=true;
    p.x=clamp(p.x-14*p.facing,14,s.doorX-32);
    return;
  }
  const solved=s.equation.replace('?',String(s.answer));
  if(!s.retried)s.cleanMatches++;
  s.collected++;s.feedback='correct';s.effectTime=1.65;
  s.message=solved+'. Power collected!';
  if(s.collected===5){
    s.charged=true;s.pickups=[];s.nextTargetX=s.doorX;
    s.message='All five upgrades! Take your crown power to the gate.';
  } else startStation(s);
}
export function stepWorld(s,input,dt,viewportWidth) {
  if(s.complete)return s;
  const p=s.player;
  s.effectTime=Math.max(0,s.effectTime-dt);
  if(!s.effectTime)s.feedback='';
  s.cooldown=Math.max(0,s.cooldown-dt);
  if(s.doorPhase>0) {
    s.doorPhase=Math.min(1,s.doorPhase+dt/.85);
    s.complete=s.doorPhase===1;
    return s;
  }
  const dir=clamp(input.direction||0,-1,1);
  p.vx=dir*RUN_SPEED;
  if(dir)p.facing=dir;
  if(input.jump && p.grounded && !s.cooldown) {
    p.vy=-JUMP_SPEED;p.grounded=false;
  }
  p.x=clamp(p.x+p.vx*dt,14,s.doorX-32);
  if(!p.grounded) {
    p.vy+=GRAVITY*dt;
    p.y+=p.vy*dt;
    if(p.y>=s.groundY){p.y=s.groundY;p.vy=0;p.grounded=true;}
  }
  if(!p.grounded && !s.cooldown) {
    const touched=s.pickups.find(pick=>Math.abs(p.x-pick.x)<=23 && p.y-31<=pick.y+12 && p.y>=pick.y-12);
    if(touched)touchUpgrade(s,touched);
  }
  s.nearDoor=s.doorX-p.x<=73;
  if(input.blast && s.charged && s.nearDoor) {
    s.doorPhase=.001;p.vx=0;p.vy=0;p.y=s.groundY;p.grounded=true;p.facing=1;
  } else if(input.blast && s.charged) {
    s.message='Move closer to the gate to use your crown blast.';s.effectTime=1.6;
  } else if(input.blast && s.nearDoor) {
    s.message='The gate needs five upgrades. Go back for the matching number.';s.effectTime=2;
  }
  const cameraTarget=clamp(p.x-viewportWidth*.31,0,Math.max(0,s.doorX+64-viewportWidth));
  s.camera+=(cameraTarget-s.camera)*(1-Math.exp(-11*dt));
  return s;
}
