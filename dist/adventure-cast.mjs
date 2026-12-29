// Reuse the arcade's jointed characters for brief reactions. A new cue
// replaces the old canvas, so a finished scene cannot keep animating.
import {drawHero} from './climb-hero.mjs';
import {drawTally,drawDot} from './companions.mjs';
import {fennel,marigold} from './goose-folk.mjs';
import {loadPainting} from './painted-art.mjs';

const sheets={Leo:['leo/lion','leo/suit-linen'],Dot:['crew/dot'],Tally:['crew/tally'],Fennel:['crew/fennel'],Goose:['crew/marigold']};
export function actor(name,mood='stand'){
  return '<canvas class="ad-actor" aria-hidden="true" width="224" height="224" data-actor="'+name+'" data-mood="'+mood+'"></canvas>';
}
export function animateCast(root,quiet){
  for(const canvas of root.querySelectorAll('canvas[data-actor]')){
    const {actor:name,mood}=canvas.dataset;
    const c=canvas.getContext('2d');
    const stride=['tiptoes','creeps','stomps','follow'].includes(mood);
    Promise.all(sheets[name].map(path=>loadPainting(path+'.webp'))).then(()=>{
      const start=performance.now();
      function draw(now){
        if(!canvas.isConnected)return;
        const t=(now-start)/1000, run=(!quiet&&stride&&t<1.05) ? .75 : 0;
        c.clearRect(0,0,224,224);
        const params={t,quiet,face:1,run,phase:t*12};
        if(name==='Leo')drawHero(c,103,210,192,{...params,time:t,weapon(){}});
        if(name==='Dot')drawDot(c,mood,112,210,187,params);
        if(name==='Tally')drawTally(c,112,210,160,{...params,fly:run>0});
        if(name==='Fennel')fennel(c,107,210,183,params);
        if(name==='Goose')marigold(c,106,208,160,params);
        if(!quiet&&t<1.3)requestAnimationFrame(draw);
      }
      draw(start);
    });
  }
}
