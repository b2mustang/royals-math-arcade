// Explanations use the same integers as the question. No input is parsed from prose.
const gold = '#ffda74', blue = '#86e0ff', cream = '#fff6df';
const line = (x, y, X, Y, color = '#7a829e', extra = '') =>
  `<path d="M${x} ${y}L${X} ${Y}" stroke="${color}" stroke-width="2" ${extra}/>`;
const label = (x, y, value, color = cream, anchor = 'middle') =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" fill="${color}">${value}</text>`;
const reveal = (n, art) => `<g class="lesson-enter" style="--wait:${n * 70}ms">${art}</g>`;

function trail({a,b,d,op}) {
  const strip = (n,y,den,other) => {
    const w = 276 / den;
    let art = '';
    for (let i = 0; i < den; i++) {
      const fill = i < n ? (i >= other ? blue : gold) : '#474761';
      art += `<rect x="${16+i*w}" y="${y}" width="${w}" height="26" fill="${fill}" stroke="#221f39" rx="2"/>`;
    }
    return art + label(334,y+20,n+'/'+den);
  };
  const split = op === 'split', loss = op === 'remove';
  return strip(a,16,d,loss ? a-b : a) + reveal(3,
    strip(split ? 2*a : loss ? a-b : a+b,67,split ? 2*d : d,split ? 2*a : a));
}

function scale({a,b,k,op}) {
  const rate = op === 'raft', flags = op === 'flags', n = rate ? a : k;
  const dx = 286/n;
  let art = label(10,29,rate ? 's' : flags ? 'Gold' : 'cm',gold,'start')
    + label(10,91,rate ? 'm' : flags ? 'Blue' : 'km',blue,'start')
    + line(64,42,350,42,gold) + line(64,66,350,66,blue);
  for (let i=0; i<=n; i++) {
    const x = 64+i*dx;
    art += reveal(i,line(x,35,x,73,'#c6c8f5','stroke-dasharray="4 3"')
      + label(x,27,i*(flags?a:1),gold) + label(x,93,i*(op==='map'?a:b),blue));
  }
  if (flags) for (let i=0;i<n;i++) {
    const x = 64+(i+.5)*dx;
    art += reveal(i+1, line(x,40,x,68,cream)
      + `<path d="M${x} 42l13 5-13 5Z" fill="${gold}"/><path d="M${x} 55l13 5-13 5Z" fill="${blue}"/>`);
  }
  if (rate) art += `<g transform="translate(${64+dx} 54)"><g class="lesson-raft" style="--dx:-${dx}px"><path fill="${cream}" d="M-12 0H12L7 6H-7Z"/><path fill="${gold}" d="M0-15V-2H10Z"/></g></g>`;
  return art;
}

function summit({a,b,x,op}) {
  const f = u => op==='line' ? a*u+b : op==='vertex' ? (u-a)**2+b : u*u-b;
  const right = x+1, low = Math.min(0,f(0),f(x)), high = Math.max(f(0),f(right));
  const X = u => 53+u*282/right, Y = v => 84-(v-low)*64/(high-low);
  const px = X(x), py = Y(f(x));
  let curve = '';
  for (let i=0;i<=64;i++) {
    const u = right*i/64;
    curve += (i?'L':'M')+X(u).toFixed(2)+' '+Y(f(u)).toFixed(2);
  }
  return '<path d="M0 108L83 38L122 71L220 8L306 72L344 44L380 82V108Z" fill="#343257"/>'
    + line(53,9,53,88) + line(52,Y(0),350,Y(0))
    + `<path d="${curve}" stroke="${blue}" fill="none" stroke-width="3"/>`
    + label(361,Y(0)+5,'x') + label(11,17,'y') + label(px,103,x,gold)
    + line(px,Y(0),px,py,gold,'class="lesson-trace" pathLength="1"')
    + reveal(5,line(px,py,53,py,gold,'stroke-dasharray="4 3"')
      + `<circle cx="${px}" cy="${py}" r="5" fill="${gold}"/>`
      + label(45,py+6,f(x),gold,'end'));
}

export function lesson(model) {
  if (!model || !['trail','scale','summit'].includes(model.kind)) return '';
  const draw = {trail,scale,summit}[model.kind];
  return `<svg class="lesson" viewBox="0 0 376 110" aria-hidden="true">${draw(model)}</svg>`;
}
