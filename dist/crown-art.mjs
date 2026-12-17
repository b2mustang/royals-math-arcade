import {GATE_IMPACT_PHASE} from './crown-engine.mjs';

// The scene is drawn in low-resolution world pixels. Each layer tracks the camera at its own speed.
const themes=[
  {top:'#61c5e4',sky:'#cceecf',sun:'#fff4a6',cloud:'#ffffe9',cloudShade:'#bcdfdf',far:'#9dbfc3',snow:'#e5f0da',ridge:'#75aba8',leaf:'#42846c',leafLight:'#69a16b',near:'#276454',grass:'#aaca55',grassEdge:'#619444',earth:'#6e5a57',brick:'#9b7862',edge:'#c89a6b',flag:'#285fbd'},
  {top:'#739cdd',sky:'#ffe2aa',sun:'#ffdf89',cloud:'#fff2c9',cloudShade:'#d8c9c1',far:'#ab9aaa',snow:'#e3cfbc',ridge:'#8694a7',leaf:'#537e7c',leafLight:'#80946c',near:'#3b6467',grass:'#b5bd67',grassEdge:'#879659',earth:'#54546a',brick:'#73768a',edge:'#a3a3a9',flag:'#325ab7'},
  {top:'#433c85',sky:'#ed9caa',sun:'#fff4d6',cloud:'#e1bfd4',cloudShade:'#b9a0c2',far:'#9685ad',snow:'#d9b9d4',ridge:'#776e9f',leaf:'#55577c',leafLight:'#727295',near:'#373e65',grass:'#91a181',grassEdge:'#607463',earth:'#4c435c',brick:'#685c72',edge:'#9b8392',flag:'#9a58bb'}
];
const cap=Math.round;
function rect(c,color,x,y,w,h) {c.fillStyle=color;c.fillRect(cap(x),cap(y),cap(w),cap(h));}
function poly(c,color,points) {
  c.fillStyle=color;c.beginPath();c.moveTo(cap(points[0]),cap(points[1]));
  for(let i=2;i<points.length;i+=2)c.lineTo(cap(points[i]),cap(points[i+1]));
  c.closePath();c.fill();
}
function tiles(origin,spacing,width,draw) {
  const start=Math.floor(origin/spacing)-1;
  for(let n=start;n<=Math.ceil((origin+width)/spacing);n++)draw(cap(n*spacing-origin),n);
}
function wave(n){return Math.sin(n*37.31+18)*.5+.5;}
function cloud(c,x,y,k,t) {
  c.save();c.translate(cap(x),cap(y));c.scale(k,k);
  poly(c,t.cloudShade,[0,12,5,12,5,8,13,8,13,3,20,3,20,0,29,0,29,3,34,3,34,7,42,7,42,9,49,9,49,13,55,13,55,15,0,15]);
  poly(c,t.cloud,[0,12,5,12,5,9,14,9,14,4,21,4,21,1,28,1,28,4,32,4,32,9,40,9,40,11,46,11,46,13,0,13]);
  c.restore();
}
function pine(c,x,base,h,dark,light) {
  const w=h*.26;
  rect(c,dark,x-1,base-h*.28,3,h*.28);
  for(let j=0;j<3;j++) {
    const top=base-h+j*h*.18, span=w*(.55+j*.23);
    poly(c,dark,[x,top,x+span,top+h*.44,x+4,top+h*.43,x+1,top+h*.46,x-span,top+h*.44]);
    poly(c,light,[x,top,x-2,top+h*.25,x+1,top+h*.29,x-span,top+h*.44]);
  }
}
function tower(c,t,x,y,w,h) {
  rect(c,t.ridge,x,y,w,h);rect(c,t.far,x+2,y,w*.53,h);
  rect(c,t.snow,x-1,y-1,w+2,2);
  poly(c,t.flag,[x-3,y-1,x+w*.5,y-w*.8,x+w+3,y-1]);
  poly(c,t.ridge,[x+w*.5,y-w*.8,x+w+3,y-1,x+w*.55,y-1]);
  rect(c,t.leaf,x+w/2,y-w*.8-7,1,8);
  poly(c,'#e9b849',[x+w/2+1,y-w*.8-7,x+w/2+9,y-w*.8-5,x+w/2+1,y-w*.8-3]);
  for(let yy=y+5;yy<y+h-3;yy+=12)rect(c,t.leaf,x+w*.38,yy,2,4);
}
function castle(c,t,x,y) {
  poly(c,t.ridge,[x-27,y+13,x-10,y,x+53,y-2,x+82,y+12,x+90,y+22,x-33,y+25]);
  rect(c,t.far,x+3,y-17,47,22);
  for(let k=0;k<8;k++)rect(c,t.far,x+3+k*6,y-20,4,5);
  rect(c,t.ridge,x+21,y-4,8,9);
  tower(c,t,x+8,y-30,10,30);tower(c,t,x+22,y-40,12,40);
  tower(c,t,x+34,y-24,9,24);tower(c,t,x-3,y-20,10,24);tower(c,t,x+48,y-23,11,25);
}
function horizon(c,s,w,t,time){
  const grad=c.createLinearGradient(0,0,0,168);grad.addColorStop(0,t.top);grad.addColorStop(1,t.sky);
  c.fillStyle=grad;c.fillRect(0,0,w,240);
  const sx=w*.77-s.camera*.025;
  poly(c,t.sun,[sx-11,28,sx-8,23,sx+6,23,sx+12,29,sx+12,39,sx+6,45,sx-7,45,sx-13,39,sx-13,29]);
  if(s.level===3) {
    rect(c,t.top,sx+2,22,10,14);
    tiles(s.camera*.025,19,w,(x,n)=>{const y=9+cap(wave(n)*54);rect(c,t.sun,x+7,y,1,n%5===0?3:1);});
  }
  tiles(s.camera*.09+time*.7,133,w,(x,n)=>cloud(c,x+8,12+wave(n)*36,n%2===0?1.2:.75,t));
  tiles(s.camera*.14,95,w,(x,n)=>{
    const y=72+wave(n)*20;
    poly(c,t.far,[x-22,147,x+15,y+26,x+30,y+10,x+38,y+12,x+48,y,x+79,y+32,x+91,y+35,x+119,147]);
    poly(c,t.snow,[x+22,y+20,x+30,y+10,x+38,y+12,x+48,y,x+58,y+10,x+63,y+16,x+50,y+10,x+47,y+13,x+42,y+12,x+36,y+19,x+33,y+16]);
  });
  tiles(s.camera*.21,85,w,(x,n)=>poly(c,t.ridge,[x-32,159,x+2,127,x+23,120-wave(n)*15,x+38,122-wave(n)*14,x+59,139,x+108,154,x+108,171,x-32,171]));
  tiles(s.camera*.2,360,w,(x)=>castle(c,t,x+158,128));
  rect(c,t.ridge,0,151,w,32);
  tiles(s.camera*.42,14,w,(x,n)=>pine(c,x,163+(n%3),20+wave(n)*28,t.leaf,t.leafLight));
  rect(c,t.leaf,0,160,w,35);
  tiles(s.camera*.60,32,w,(x,n)=>pine(c,x+12,187,25+wave(n)*25,t.near,t.leaf));
  rect(c,t.near,0,184,w,11);
}
function path(c,s,w,t) {
  const y=s.groundY;
  rect(c,t.earth,0,y,w,240-y);
  for(let j=0;j<3;j++) {
    const top=y+7+j*13, shift=j%2?17:0;
    tiles(s.camera+shift,33,w,(x,n)=>{
      const k=cap(wave(n+7*j)*6);
      rect(c,t.brick,x+1,top,30,11);rect(c,t.edge,x+2,top,28-k,2);
      rect(c,t.earth,x+2+k,top+8,3,1);rect(c,t.earth,x+24-k,top+5,2,1);
      rect(c,t.edge,x+15+k,top+4,3,1);
    });
  }
  rect(c,t.grassEdge,0,y,w,6);rect(c,t.grass,0,y,w,2);
  tiles(s.camera,13,w,(x,n)=>{const h=1+cap(wave(n)*3);rect(c,t.grassEdge,x+3,y+4,4,h);rect(c,t.grass,x+9,y-2,2,3);});
  tiles(s.camera,69,w,(x,n)=>{
    rect(c,t.grass,x+8,y-4,1,4);rect(c,t.grass,x+11,y-6,1,6);
    rect(c,n%2?'#ffe286':'#b1bbff',x+10,y-7,3,2);
  });
}
// The bright first row of pixels marks the exact landing height on every material.
function ledge(c,platform,cam) {
  const {kind,width:w}=platform;
  c.save();
  c.translate(cap(platform.x-cam),cap(platform.y));
  if(kind==='turf') {
    poly(c,'#453f38',[0,0,w,0,w,7,w-4,10,w-9,10,w-12,13,8,13,5,10,1,9]);
    poly(c,'#976042',[2,4,w-2,4,w-3,7,w-9,8,w-13,11,9,11,6,8,2,8]);
    rect(c,'#43643b',1,2,w-2,4);
    for(let x=4;x<w-8;x+=12) {
      rect(c,'#789b49',x,3,6,3);
      rect(c,'#ce9960',x+2,8,3,1);
    }
    rect(c,'#b5d85a',0,0,w,2);
    rect(c,'#e4efa3',1,0,w-2,1);
  } else if(kind==='timber') {
    rect(c,'#432f33',0,0,w,8);
    for(let x=1;x<w-1;x+=13) {
      const plank=Math.min(12,w-1-x);
      rect(c,'#bf8147',x,1,plank,5);
      rect(c,'#f0bd76',x,0,plank,2);
      rect(c,'#774a36',x,5,plank,1);
    }
    for(const anchor of [5,w-10]) {
      rect(c,'#583b32',anchor,6,5,6);
      rect(c,'#d4a057',anchor,1,4,7);
      rect(c,'#50414a',anchor+1,3,2,2);
    }
  } else if(kind==='stone') {
    rect(c,'#393947',0,0,w,8);
    for(let x=1;x<w-1;x+=17) {
      const block=Math.min(16,w-x-1);
      rect(c,'#9a9aaa',x,2,block,4);
      rect(c,'#737487',x,5,block,2);
    }
    for(let x=4;x<w-8;x+=25) {
      rect(c,'#505364',x,8,7,4);
      rect(c,'#7f8290',x+1,8,4,3);
    }
    rect(c,'#e1d9bc',0,0,w,2);
  } else {
    rect(c,'#3e305c',0,0,w,6);
    rect(c,'#8579af',1,2,w-2,3);
    for(let x=2;x<w-7;x+=13) {
      const end=Math.min(w-2,x+12);
      const tip=7+Math.round(wave(platform.x+x)*5);
      poly(c,'#614986',[x,5,end,5,x+5,tip]);
      poly(c,'#b78bd3',[x+1,5,x+5,5,x+5,tip-1]);
    }
    rect(c,'#73d3d0',0,0,w,2);
    rect(c,'#d3fff3',1,0,w-2,1);
  }
  c.restore();
}

function gem(c,x,y,value,time) {
  y=cap(y+Math.sin(time*3+x*.09)*1.3);
  c.save();c.translate(cap(x),y);
  c.globalAlpha=.24;rect(c,'#ffef8e',-17,-13,34,26);c.globalAlpha=1;
  poly(c,'#51372b',[-14,-10,-11,-13,10,-13,14,-9,14,9,10,13,-10,13,-14,9]);
  poly(c,'#f1a62b',[-12,-9,-10,-11,9,-11,12,-8,12,8,9,11,-10,11,-12,8]);
  rect(c,'#ffe49a',-9,-11,17,2);rect(c,'#bd651f',-9,9,18,2);
  rect(c,'#24385b',-9,-8,18,16);
  poly(c,'#ffe27c',[-7,-14,-8,-19,-3,-16,0,-21,3,-16,8,-19,7,-14]);
  rect(c,'#a35f28',-7,-14,14,1);
  digits(c,String(value),0,0,2);
  const flick=Math.sin(time*4+x);
  if(flick>.1){rect(c,'#fff7c8',16,-9,5,1);rect(c,'#fff7c8',18,-11,1,5);}
  c.restore();
}
const numerals=['111101101101111','010110010010111','111001111100111','111001111001111','101101111001001','111100111001111','111100111101111','111001001001001','111101111101111','111101111001111'];
function digits(c,text,x,y,size){
  const w=(text.length*4-1)*size;
  [...text].forEach((ch,n)=>{
    const bits=numerals[Number(ch)];
    for(let i=0;i<15;i++)if(bits[i]==='1')rect(c,'#fff8db',x-w/2+(n*4+i%3)*size,y-5*size/2+Math.floor(i/3)*size,size,size);
  });
}
function gate(c,s,x,reducedMotion) {
  const y=s.groundY;
  c.save();c.translate(cap(x),y);
  const stone='#737b88', light='#c4c0aa', dark='#424856';
  poly(c,dark,[-23,0,-23,-48,-20,-54,-14,-61,-7,-65,7,-65,14,-61,20,-54,23,-48,23,0]);
  poly(c,stone,[-21,0,-21,-47,-18,-52,-12,-59,-6,-62,6,-62,12,-59,18,-52,21,-47,21,0]);
  poly(c,'#151a30',[-15,0,-15,-43,-12,-49,-6,-53,6,-53,12,-49,15,-43,15,0]);
  for(let i=0;i<5;i++) for(const side of [-1,1]) {
    const left=side<0?-23:15;
    rect(c,stone,left,-8-i*9,8,8);rect(c,light,left,-8-i*9,8,2);
  }
  for(const [bx,by] of [[-20,-52],[-15,-58],[-8,-62],[2,-62],[10,-58],[16,-52]])rect(c,light,bx,by,6,3);
  if(s.doorPhase<GATE_IMPACT_PHASE) {
    poly(c,'#7d4e2b',[-14,0,-14,-42,-10,-48,-5,-51,5,-51,10,-48,14,-42,14,0]);
    for(let j=0;j<5;j++){const h=42+(2-Math.abs(j-2))*4;rect(c,'#bc7d42',-13+j*5.5,-h,4,h);rect(c,'#dc9c51',-13+j*5.5,-h+3,1,h-8);}
    rect(c,'#484956',-14,-31,28,4);rect(c,'#484956',-14,-10,28,4);rect(c,s.charged?'#ffde69':'#baa880',-4,-28,8,9);
    rect(c,'#614c30',-1,-25,2,3);
    if(s.charged){rect(c,'#ffef91',-13,-46,2,38);rect(c,'#ffef91',11,-46,2,38);}
  } else if(!reducedMotion) {
    const p=(s.doorPhase-GATE_IMPACT_PHASE)/(1-GATE_IMPACT_PHASE);
    for(let k=0;k<18;k++){
      const dx=((k%5)-2)*5+p*(wave(k)*66-33),dy=-5-(k%9)*5-40*Math.sin(p*Math.PI)+p*p*54;
      if(p<.88 && dy<0)rect(c,k%3?'#bd8043':'#ffd97a',dx,dy,5-k%3,3+k%4);
    }
  }
  c.restore();
}
// This side-view lion is assembled from pixel silhouettes so his cape, boots and shield can move separately.
function leo(c,s,x,time) {
  const p=s.player, moving=p.grounded&&Math.abs(p.vx)>1;
  const stride=moving?Math.sin(time*16):0, bob=moving?Math.abs(stride):0;
  let shadowY=s.groundY, left=p.x-9, right=p.x+9;
  for(const platform of s.platforms) {
    const end=platform.x+platform.width;
    if(platform.y>=p.y && platform.y<shadowY && p.x+5>=platform.x && p.x-5<=end) {
      shadowY=platform.y;
      left=Math.max(p.x-9,platform.x);
      right=Math.min(p.x+9,end);
    }
  }
  rect(c,'#495647',left-s.camera,shadowY,Math.max(0,right-left),1);
  c.save();c.translate(cap(x),cap(p.y-bob));c.scale(p.facing||1,1);
  const ink='#3b2c37', gold='#f7ba43', cream='#ffe1a0', blue='#2f56a0';
  poly(c,ink,[-5,-22,-10,-19,-13,-10,-18,-8,-16,-5,-8,-6,-3,-12]);
  poly(c,blue,[-5,-20,-9,-18,-11,-10,-15,-8,-10,-8,-5,-12]);
  for(const [base,offset] of [[-5,stride*4],[2,-stride*4]]) {
    const lift=p.grounded?Math.max(0,-offset)/2:base<0?4:1;
    rect(c,ink,base+offset,-10-lift,6,9);rect(c,'#8c99b1',base+offset+1,-9-lift,4,5);
    rect(c,ink,base+offset,-4-lift,8,4);rect(c,gold,base+offset+1,-3-lift,6,2);
  }
  poly(c,ink,[-7,-22,5,-22,8,-17,6,-8,-5,-8,-8,-12]);
  poly(c,'#a7b5cd',[-6,-20,4,-21,6,-17,4,-11,-4,-10,-6,-13]);
  rect(c,'#e0e5e5',-4,-19,7,3);rect(c,'#6c7790',-5,-13,9,2);
  rect(c,ink,-6,-10,12,3);rect(c,gold,-1,-10,4,3);
  poly(c,ink,[-8,-29,-10,-32,-6,-33,-5,-37,0,-35,5,-35,9,-32,10,-27,14,-25,13,-21,7,-19,2,-19,-2,-17,-4,-20,-10,-18,-8,-23,-12,-21]);
  poly(c,'#a85c25',[-8,-29,-8,-31,-4,-31,-4,-35,0,-33,5,-33,8,-31,8,-23,3,-21,-2,-19,-3,-23,-8,-21,-6,-26,-10,-24]);
  poly(c,'#de8c2e',[-7,-30,-2,-32,-3,-34,3,-32,7,-32,7,-27,0,-24,-5,-23,-4,-27,-8,-25]);
  poly(c,gold,[-2,-31,2,-33,7,-32,9,-29,8,-27,13,-26,13,-23,9,-20,4,-21,0,-24,-2,-27]);
  rect(c,ink,-4,-33,5,5);rect(c,gold,-3,-33,4,4);rect(c,'#c67a31',-2,-32,2,2);
  rect(c,'#fff7d2',6,-29,3,2);rect(c,ink,8,-29,1,2);rect(c,'#7b4b28',5,-31,4,1);
  poly(c,cream,[2,-25,6,-26,10,-26,13,-25,12,-23,9,-21,5,-21,2,-23]);
  rect(c,ink,11,-26,3,2);rect(c,'#714524',7,-22,4,1);
  poly(c,ink,[-7,-20,2,-18,1,-10,-3,-6,-9,-11,-10,-18]);
  poly(c,gold,[-7,-19,1,-17,0,-11,-3,-8,-8,-12,-9,-17]);
  poly(c,blue,[-7,-17,-1,-16,-2,-12,-3,-10,-7,-13]);
  rect(c,'#fff2b3',-6,-16,1,3);rect(c,'#fff2b3',-5,-15,2,1);rect(c,'#fff2b3',-3,-16,1,3);
  c.restore();
  if(s.feedback==='correct'&&s.effectTime>1)for(let n=0;n<4;n++){
    const dx=Math.sin(n*1.57+time*3)*15,dy=Math.cos(n*1.57+time*3)*14;
    rect(c,'#ffe16d',x+dx,p.y-22+dy,3,2);
  }
}
function impact(c,s) {
  const elapsed=(s.doorPhase-GATE_IMPACT_PHASE)/(1-GATE_IMPACT_PHASE);
  if(elapsed<0 || elapsed>=.58)return;
  const fade=1-elapsed/.58;
  const gateX=s.doorX-s.camera, pawX=s.player.x-s.camera+10, y=s.groundY-25;
  const reach=gateX-pawX;
  c.save();
  c.translate(pawX,y);
  c.globalAlpha=fade;
  poly(c,'#db912c',[0,1,reach*.32,-4,reach*.26,-8,reach,-5,reach+5,0,reach,5,reach*.53,4,reach*.6,7]);
  poly(c,'#fff3a0',[0,0,reach*.46,-2,reach*.4,-4,reach+3,-2,reach+1,2,reach*.64,2,reach*.69,4]);
  c.translate(reach,0);
  for(let i=0;i<9;i++) {
    const angle=i*Math.PI*2/9;
    const dx=Math.cos(angle),dy=Math.sin(angle);
    const inner=7+elapsed*55,outer=inner+fade*(i%2?12:21);
    poly(c,i%2?'#ffe171':'#fff7d3',[dx*inner-dy*2,dy*inner+dx*2,
      dx*outer,dy*outer,dx*inner+dy*2,dy*inner-dx*2]);
  }
  c.restore();
}
export function drawWorld(c,s,{width,height,reducedMotion=false},time){
  const t=themes[s.level-1],cam=s.camera;
  c.save();c.imageSmoothingEnabled=false;
  horizon(c,s,width,t,time);
  // Short rail sections give the otherwise continuous walkway a visible scrolling reference.
  tiles(cam*.84,142,width,(x)=>{
    for(const dx of [15,42]){rect(c,'#6b5944',x+dx,179,4,16);rect(c,'#b39062',x+dx,178,4,2);}
    rect(c,'#947550',x+14,182,34,3);rect(c,'#715c47',x+14,188,34,2);
  });
  path(c,s,width,t);
  for(const platform of s.platforms) {
    if(platform.x+platform.width>cam && platform.x<cam+width)ledge(c,platform,cam);
  }
  if(s.doorX-cam<width+26)gate(c,s,s.doorX-cam,reducedMotion);
  for(const pickup of s.pickups)if(pickup.x-cam>-20&&pickup.x-cam<width+20)gem(c,pickup.x-cam,pickup.y,pickup.value,time);
  leo(c,s,s.player.x-cam,time);
  if(!reducedMotion && s.doorPhase>=GATE_IMPACT_PHASE)impact(c,s);
  c.restore();
}
