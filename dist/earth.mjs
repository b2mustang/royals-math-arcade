import {rings} from './land-rings.mjs';
let texture,lookup;
export function earth(){
  if(texture)return texture;
  const m=document.createElement('canvas');m.width=1440;m.height=720;
  const ctx=m.getContext('2d');
  ctx.fillStyle='#1675ac';ctx.fillRect(0,0,1440,720);
  ctx.beginPath();
  for(const ring of rings){
    ring.forEach(([lon,lat],i)=>ctx[i?'lineTo':'moveTo'](720+lon*4,360-lat*4));ctx.closePath();
  }
  ctx.strokeStyle='#68d7dd';ctx.lineWidth=7;ctx.stroke();
  ctx.strokeStyle='#fff0a2';ctx.lineWidth=3;ctx.stroke();
  ctx.fillStyle='#77b86c';ctx.fill('evenodd');
  ctx.fillStyle='#ffffff24';
  for(let i=0;i<1440;i+=120)ctx.fillRect(i,0,2,720);
  for(let i=0;i<720;i+=120)ctx.fillRect(0,i,1440,2);
  texture=m;
  // Inverse orthographic projection. Turning the globe only shifts the
  // longitude sampled on each scanline, so the geometry is cached.
  const points=[];
  for(let j=0;j<360;j++)for(let i=0;i<360;i++){
    const u=(i-179.5)/180,v=(j-179.5)/180,z=1-u*u-v*v;
    if(z<=0)continue;
    const row=Math.floor(360+Math.asin(v)*720/Math.PI);
    points.push(360*j+i,row*1440,Math.round(Math.atan2(u,Math.sqrt(z))*720/Math.PI)+720);
  }
  lookup={points:new Int32Array(points),pixels:new Uint32Array(ctx.getImageData(0,0,1440,720).data.buffer)};
  return texture;
}
export function globe(el,lon,l,outline){
  const ctx=el.getContext('2d'),im=ctx.createImageData(360,360),pixels=new Uint32Array(im.data.buffer);
  const {points,pixels:map}=lookup,shift=Math.round(4*lon);
  for(let i=0;i<points.length;i+=3){
    pixels[points[i]]=map[points[i+1]+(points[i+2]+shift+1440)%1440];
  }
  ctx.putImageData(im,0,0);
  const g=ctx.createRadialGradient(129,118,48,180,180,182);
  g.addColorStop(0,'#fff6b629');g.addColorStop(.76,'#07274b19');g.addColorStop(1,'#041633a1');
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(180,180,180,0,Math.PI*2);ctx.fill();
  if(!l)return;
  if(!outline){
    ctx.strokeStyle='#ffeb96';ctx.lineWidth=3;ctx.setLineDash([7,8]);
    ctx.beginPath();ctx.moveTo(180,1);ctx.lineTo(180,358);ctx.stroke();
    ctx.setLineDash([]);
  }
  // Project the same coastal region as the local chart. Hide it on the far side.
  const a=(l.lon-lon)*Math.PI/180,b=l.lat*Math.PI/180;
  if(Math.cos(a)<=0)return;
  const u=180+179*Math.cos(b)*Math.sin(a),v=180-179*Math.sin(b);
  ctx.beginPath();ctx.arc(u,v,outline?15:10,0,2*Math.PI);
  ctx.fillStyle='#c83621';ctx.fill();
  ctx.strokeStyle='#ffffcf';ctx.lineWidth=5;ctx.stroke();
}
