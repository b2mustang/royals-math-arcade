import {buildCourse} from './crown-course.mjs';

export const GATE_WINDUP_SECONDS = 2;
const GATE_CONTACT_SECONDS = GATE_WINDUP_SECONDS + 0.35;
export const GATE_BLAST_SECONDS = GATE_CONTACT_SECONDS + 0.8;
export const GATE_IMPACT_PHASE = GATE_CONTACT_SECONDS / GATE_BLAST_SECONDS;

const FOOT_RADIUS=5;
const RUN_SPEED=150;
const JUMP_SPEED=302;
const GRAVITY=810;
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
  const sites=s.stations[s.collected].choices;
  s.pickups=q.choices.map((value,index)=>({...sites[index],value}));
  s.nextTargetX=sites[1].x;
}
export function createLevel(level=1) {
  if(!Number.isInteger(level)||level<1||level>3)throw new RangeError('Crown Count has levels 1 through 3.');
  const course=buildCourse(level);
  const s={
    level,...course,doorPhase:0,nearDoor:false,charged:false,complete:false,
    collected:0,cleanMatches:0,effectTime:0,feedback:'',message:'',camera:0,cooldown:0,
    player:{
      x:32,y:course.groundY,vx:0,vy:0,facing:1,grounded:true,support:null,
      jumpGrace:0,queuedJump:0,jumping:false,
      takeoff:{x:32,y:course.groundY,support:null}
    },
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
    // Return to the ledge where this jump started so the child can rethink and retry.
    p.x=p.takeoff.x;p.y=p.takeoff.y;p.support=p.takeoff.support;
    p.vx=0;p.vy=0;p.grounded=true;p.jumping=false;p.queuedJump=0;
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
function overPlatform(x,platform) {
  return x+FOOT_RADIUS>platform.x && x-FOOT_RADIUS<platform.x+platform.width;
}
function movePlayer(s,input,dt) {
  const p=s.player;
  const dir=clamp(input.direction||0,-1,1);
  if(p.grounded) {
    p.takeoff.x=p.x;p.takeoff.y=p.y;p.takeoff.support=p.support;
    p.jumpGrace=.08;
  } else p.jumpGrace=Math.max(0,p.jumpGrace-dt);
  p.queuedJump=input.jump ? .1 : Math.max(0,p.queuedJump-dt);
  p.vx=dir*RUN_SPEED;
  if(dir)p.facing=dir;
  p.x=clamp(p.x+p.vx*dt,14,s.doorX-32);

  if(p.queuedJump>0 && p.jumpGrace>0 && !s.cooldown) {
    p.vy=-JUMP_SPEED;p.grounded=false;p.jumping=true;p.support=null;
    p.jumpGrace=0;p.queuedJump=0;
  } else if(p.support && !overPlatform(p.x,p.support)) {
    p.support=null;p.grounded=false;
  }
  if(p.grounded)return;

  const oldY=p.y;
  p.vy+=GRAVITY*dt;
  p.y+=p.vy*dt;
  if(p.vy<=0)return;
  // Only descending feet land. Pick the highest crossed surface if two ledges overlap.
  let landingY=s.groundY, support=null;
  for(const platform of s.platforms) {
    if(platform.y>=oldY && platform.y<=p.y && platform.y<landingY && overPlatform(p.x,platform)) {
      landingY=platform.y;support=platform;
    }
  }
  if(p.y>=landingY) {
    p.y=landingY;p.vy=0;p.grounded=true;p.jumping=false;p.support=support;
  }
}
export function stepWorld(s,input,dt,viewportWidth) {
  if(s.complete)return s;
  const p=s.player;
  s.effectTime=Math.max(0,s.effectTime-dt);
  if(!s.effectTime)s.feedback='';
  s.cooldown=Math.max(0,s.cooldown-dt);
  if(s.doorPhase>0) {
    s.doorPhase=Math.min(1,s.doorPhase+dt/GATE_BLAST_SECONDS);
    s.complete=s.doorPhase===1;
    return s;
  }
  movePlayer(s,input,dt);
  if(p.jumping && !p.grounded && !s.cooldown) {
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
