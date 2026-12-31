// A cable car on a sloping track. One coordinate system per viewport so the
// animals and mechanisms stay full size as the length of the cable changes.
import {drawHero, rig} from './climb-hero.mjs';
import {bones, BONE} from './skeleton.mjs';
import {drawDot, drawTally, loadCompanions} from './companions.mjs';
import {loadPainting, frameMeter, painting} from './painted-art.mjs';

const ink = '#251932', brass = '#ffbb42', light = '#ffeb94', iron = '#384265';
const tau = Math.PI * 2;
const mix = (a,b,k) => a + (b-a)*k;
const ease = k => k*k*(3-2*k);

function kit(c) {
  function paint(fill, width) {
    c.fillStyle = fill; c.fill();
    if (width) { c.lineWidth = width; c.strokeStyle = ink; c.stroke(); }
  }
  function box(x,y,w,h,r,color,line = 0) {
    c.beginPath(); c.roundRect(x,y,w,h,r); paint(color,line);
  }
  function disk(x,y,r,color,line = 0) {
    c.beginPath(); c.arc(x,y,r,0,tau); paint(color,line);
  }
  function bar(x,y,X,Y,w,color) {
    c.beginPath(); c.moveTo(x,y); c.lineTo(X,Y);
    c.strokeStyle = color; c.lineWidth = w; c.stroke();
  }
  function wheel(x,y,r,theta) {
    c.save(); c.translate(x,y); c.scale(r/40,r/40); c.rotate(theta);
    disk(0,0,40,'#ab5624',4); disk(0,0,36,brass); disk(0,0,30,iron,3);
    for(let i=0;i<8;i++) {
      c.rotate(tau/8);
      bar(0,0,0,28,6,'#8794b1'); disk(0,35,2.2,light);
    }
    disk(0,0,13,'#f69932',3); disk(0,0,7,light); disk(0,0,4,ink);
    c.restore();
  }
  function lantern(x,y,on) {
    if (on) {
      const glow = c.createRadialGradient(x,y,2,x,y,36);
      glow.addColorStop(0,'#fff788ed'); glow.addColorStop(1,'#ff921800');
      disk(x,y,36,glow);
    }
    box(x-10,y-13,20,26,5,on ? '#ffb031' : '#675470',3);
    box(x-6,y-9,12,17,4,on ? '#ffffb9' : '#9588a0');
    for(const yy of [-15,11]) box(x-12,y+yy,24,5,2,brass,2);
  }
  function wood(x,y,w,h) {
    box(x,y,w,h,3,'#71392e',4); box(x+2,y+2,w-4,h-6,2,'#ba623c');
    if (w>h) {
      bar(x+4,y+3,x+w-4,y+3,3,'#ffb65c');
      for (let i=x+14;i<x+w-6;i+=38) disk(i,y+h*.55,2.8,ink);
    } else {
      bar(x+3,y+4,x+3,y+h-6,3,'#efa254');
      for (let i=y+14;i<y+h-10;i+=50) bar(x+10,i,x+10,i+24,2,'#914731');
    }
  }
  return {box,disk,bar,wheel,lantern,wood};
}

function operator(c,tools,x,y,angle,t,quiet,working) {
  // Solve a two-link arm for a crank pin in world space. Leo's shoulder
  // follows his weight shift, while the grip always follows the same circle.
  const p = rig({time:t, quiet, rank:1});
  p.lean = .14 + working*.055*Math.sin(angle);
  p.hipX = 5 + working*3*Math.cos(angle);
  p.hipY = -104 + working*2*Math.sin(angle);
  p.twist = .55; p.fa = 12; p.fe = 68;
  bones(p);
  const cx = 29, cy = -119, r = 15, arm = p.arms[0];
  const dx = cx + r*Math.cos(angle)-arm.sx, dy = cy + r*Math.sin(angle)-arm.sy;
  const {upper:a,fore:b} = BONE;
  const bend = Math.acos(Math.min(1,Math.max(-1,(dx*dx+dy*dy-a*a-b*b)/(2*a*b))));
  p.sa = (Math.atan2(dx,dy) + p.lean+p.bend - Math.atan2(b*Math.sin(bend),a+b*Math.cos(bend)))*360/tau;
  p.se = bend*360/tau; p.sw = 0;
  bones(p);
  const {bar,disk} = tools;
  const world = c.getTransform();
  drawHero(c,x,y,256,{weapon(ctx) {
    // The rig supplies this transform between Leo's forearm and fist.
    const grip = world.inverse().multiply(ctx.getTransform());
    ctx.save(); ctx.setTransform(world);
    bar(x+73,y-105,x+cx,y+cy,14,ink);
    bar(x+73,y-105,x+cx,y+cy,8,'#e08e35');
    disk(x+cx,y+cy,10,brass,3);
    bar(x+cx,y+cy,grip.e,grip.f,10,ink);
    bar(x+cx,y+cy,grip.e,grip.f,5,light);
    disk(grip.e,grip.f,7,'#ab522c',2);
    ctx.restore();
  }},p);
}

export function scene(canvas,api,index) {
  const c = canvas.getContext('2d'), tools = kit(c), meter = frameMeter(canvas);
  const {box,disk,bar,wheel,lantern,wood} = tools;
  let raf, gone = false, paused = true, t = 0, previous, W = 1024;
  let step = 0, cargo, labelOnly, motion, mistake = 0, lights = index;
  const quiet = api.reduced, H = 320;
  const resize = new ResizeObserver(size);
  resize.observe(canvas);
  function size() {
    if (gone || !canvas.clientHeight) return;
    W = H*canvas.clientWidth/canvas.clientHeight;
    const resolution = Math.min(2,devicePixelRatio || 1,2048/canvas.clientWidth);
    canvas.width = Math.round(canvas.clientWidth*resolution);
    canvas.height = Math.round(canvas.clientHeight*resolution);
    c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
    c.lineCap = c.lineJoin = 'round';
    paint();
  }
  Promise.all([loadCompanions(),loadPainting('leo/lion.webp'),loadPainting('leo/suit-leather.webp')])
    .then(()=>{if (!gone) paint();});

  function paint() {
    const progress = motion && motion.duration ? Math.min(1,(t-motion.start)/motion.duration) : 1;
    const moving = motion ? Math.sin(progress*Math.PI) : 0;
    const k = motion ? mix(motion.from,step,ease(progress)) : step;
    const end = step === 3;
    const x = Math.max(90,W*.16), y = H-33, post = x+73;
    const start = post + Math.max(123,(W-post)*.22);
    const finish = W-87;
    const stretch = [0,.23,.47,1,1];
    const n = Math.floor(k);
    const travel = (finish-start)*mix(stretch[n],stretch[n+1],k-n);
    const slope = -52/(W-post);
    const cx = start+travel, cy = 64+slope*(cx-post);
    const length = Math.hypot(travel,travel*slope);
    const theta = length/10;
    c.clearRect(0,0,W,H);
    // The timber landing and its bearings.
    for (let i=0;i<2;i++) {
      const px = i ? post : x-64;
      wood(px-9,y,18,65);
      bar(px,y+30,px+(i?-34:34),y,10,ink);
      bar(px,y+30,px+(i?-34:34),y,6,'#ac613c');
    }
    wood(-6,y,post+68,22); wood(post-12,48,24,y-48);
    wood(post-28,57,56,15);
    bar(post,64,W+10,12,7,ink); bar(post,63,W+10,11,2,'#d1a789');
    bar(post-12,64,post-23,y-105,5,ink);
    bar(post+12,64,post+23,y-105,5,ink);
    wheel(post,64,21,-length/21);
    drawTally(c,post,46,44,{t,quiet,happy:!!motion,face:1});
    // Drum and brake.
    wood(post-29,y-104,58,101);
    wheel(post,y-105,41,theta);
    box(post-20,y-57,40,31,9,'#ffe998',3);
    for (const side of [-1,1]) {
      disk(post+side*8,y-45,2.7,ink);
      if (mistake) bar(post+side*4,y-49,post+side*12,y-53,3,ink);
    }
    c.beginPath(); c.arc(post,y-(mistake?31:41),6,mistake?Math.PI:0,mistake?tau:Math.PI);
    c.strokeStyle = ink; c.lineWidth = 2.5; c.stroke();
    operator(c,tools,x,y,theta,t,quiet,moving);
    // A pendulum pinned to the rolling trolley. Dot rides behind the front rail.
    c.save(); c.translate(cx,cy); c.rotate(slope);
    for(const offset of [-20,20]) wheel(offset,0,11,length/11);
    box(-29,5,58,10,5,iron,3); c.rotate(-slope);
    c.rotate(quiet ? 0 : .017*Math.sin(t*2.4)+moving*.087*Math.sin(progress*tau));
    for (const side of [-1,1]) bar(side*11,12,side*47,51,8,ink);
    box(-61,52,122,162,14,'#662845',5);
    box(-52,62,104,115,8,'#ffe2a9');
    box(-49,64,98,105,6,'#ffb264');
    drawDot(c,mistake?'scared':motion||end?'cheer':'stand',0,196,129,{t,quiet});
    box(-67,163,134,57,11,'#a02440',4);
    box(-63,166,126,38,7,'#e74642'); box(-69,161,138,9,4,brass,3);
    box(-69,44,138,17,7,'#af2740',4); box(-65,46,130,5,2,'#ff895a');
    box(-57,216,114,10,4,brass,3);
    for(const side of [-1,1]) {
      disk(side*49,193,5,brass,2);
      lantern(side*65,138,step>=(side<0?1:2));
    }
    const pic = cargo && painting('winch/'+cargo+'.webp');
    if(labelOnly) {
      box(-33,175,66,36,6,light,3);
      c.fillStyle=ink; c.font='bold 20px sans-serif'; c.textAlign='center'; c.fillText(cargo,0,200,62);
    } else if(pic) {
      box(-25,169,50,50,7,light,3); c.drawImage(pic,-21,173,42,42);
    } else {
      disk(0,193,18,brass,3);
      c.fillStyle = ink; c.font = 'bold 24px sans-serif'; c.textAlign='center'; c.fillText('?',0,201);
    }
    c.restore();
    const rowX = Math.max(post+74,W*.54);
    const gap = Math.min(52,(W-rowX-24)/4);
    for(let i=0;i<5;i++) {
      const sx = rowX+gap*i;
      bar(sx,H,sx,H-33,5,ink);
      lantern(sx,H-26,i<lights);
    }
    if (!quiet) for(let i=0;i<17;i++) {
      const u = (t*10+i*47)%H;
      disk((W*.43+i*191+11*Math.sin(t+i))%W,H-u,1.7+Math.sin(i+t),'#ffef97bb');
    }
  }
  function frame(ms) {
    const start = performance.now();
    const delta = previous == null ? 0 : Math.min(.08,(ms-previous)/1000);
    previous = ms; t += delta;
    mistake = Math.max(0,mistake-delta);
    if (step===3 && motion && t-motion.start >= motion.duration) lights = index+1;
    const hold = step===3 && !quiet ? .52 : 0;
    const done = motion && t-motion.start >= motion.duration+hold ? motion.done : null;
    if (done) motion = null;
    paint();
    meter?.(ms,start);
    done?.();
    if (!gone && !paused && (!quiet || motion || mistake)) raf=requestAnimationFrame(frame);
  }
  function wake() {
    cancelAnimationFrame(raf); previous = null;
    if (!paused && !gone) raf = requestAnimationFrame(frame);
  }
  return {
    lock(value) {paused=value; wake();},
    miss() {mistake=.9; wake();},
    move(to,word,done,textOnly=false) {
      motion = {from:step,start:t,duration:quiet?0:to===3?1.35:.85,done};
      step = to; cargo = word; labelOnly=textOnly; if(!textOnly) loadPainting('winch/'+word+'.webp').then(()=>{if(!gone) paint();});
      wake();
    },
    // A timed delivery can finish while a hidden tab is skipping frames.
    settle() {
      if(gone||!motion)return;
      motion=null;
      if(step===3)lights=index+1;
      paint();
    },
    destroy() {gone = true; cancelAnimationFrame(raf); resize.disconnect();}
  };
}
