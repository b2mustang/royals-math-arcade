const integer = (low, high) => low + Math.floor(Math.random() * (high - low + 1));

function shuffled(items) {
  const order = [...items];
  for (let i = order.length - 1; i > 0; i--) {
    const j = integer(0, i);
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}
function question(prompt, visual, value, explanation, wrong, model) {
  const answer = String(value);
  const alternatives = [...new Set(wrong.map(String))].filter(n => n !== answer);
  if (alternatives.length < 3) throw new Error('Three different distractors are required');
  return {prompt, visual, answer, explanation, model, choices:shuffled([answer,...shuffled(alternatives).slice(0,3)])};
}
function numbers(value) {
  const near = [value-3,value-2,value-1,value+1,value+2,value+3].filter(n => n >= 0);
  return near.length >= 3 ? near : [value-2,value-1,value+1,value+2];
}
function count(i) {
  const a = integer(2,8), b = integer(1,6);
  if (i % 2 === 0) {
    return question('Leo found two groups of crowns. How many crowns did he find?',a+' + '+b+' = ?',a+b,
      'Start with '+a+' and count on '+b+' more. There are '+(a+b)+' crowns altogether.',numbers(a+b),
      {kind:'crowns',left:a,right:b});
  }
  return question('Leo gives some crowns to his team. How many does he keep?',(a+b)+' − '+b+' = ?',a,
    'Start with '+(a+b)+' crowns. Cross out '+b+' and you have '+a+' left.',numbers(a),
    {kind:'takeaway',left:a,right:b});
}
function climb(i) {
  const a=integer(2,9), b=integer(2,8), total=a*b;
  if (i%2===0) return question('Each tower flies '+b+' flags. How many flags fly on '+a+' towers?',a+' × '+b+' = ?',total,
    'There are '+a+' equal groups of '+b+'. Multiplying gives '+total+' flags.',numbers(total),{kind:'array',left:a,right:b});
  return question('Split '+total+' flags evenly among '+a+' towers. How many go on each tower?',total+' ÷ '+a+' = ?',b,
    a+' equal groups of '+b+' make '+total+', so each tower gets '+b+' flags.',numbers(b));
}
function treasure(i) {
  const d=[4,6,8,10,12][integer(0,4)];
  const a=integer(1,d-2), b=integer(1,d-a);
  if (i===0) {
    const scaled=2*d;
    return question('Which numerator makes these two fractions equal?',a+'/'+d+' = ?/'+scaled,2*a,
      'Doubling the denominator splits each piece in two. Double the numerator too: '+a+'/'+d+' = '+(2*a)+'/'+scaled+'.',
      numbers(2*a),{kind:'trail',op:'split',a,d});
  }
  if(i%3===1) return question('What fraction of the treasure map is shaded?', '',a+'/'+d,
    'The map has '+d+' equal parts. '+(a===1?'One shaded part represents ':a+' shaded parts represent ')+a+'/'+d+'.',
    Array.from({length:d+1},(_,n)=>n+'/'+d),{kind:'fraction',left:a,right:d});
  const subtract=i===2, n=subtract?a+b:a, result=subtract?a:a+b;
  return question(subtract?'Remove part of the marked trail. What fraction remains?':'Join the two marked sections. What fraction of the trail do they cover?',
    n+'/'+d+(subtract?' − ':' + ')+b+'/'+d+' = ?',result+'/'+d,
    'Each piece is 1/'+d+' of the trail. '+(subtract?'Subtract':'Add')+' the numerators and keep the denominator: '+result+'/'+d+'.',
    [result+1,result+2,result+3,Math.max(0,result-1)].map(v=>v+'/'+d),{kind:'trail',op:subtract?'remove':'join',a:n,b,d});
}
function ratio(i) {
  const a=integer(2,7), b=integer(2,9), k=integer(2,6);
  if(i%3===0) return question('A raft travels '+(a*b)+' meters in '+a+' seconds. At that speed, how many meters does it travel in one second?',
    (a*b)+' m ÷ '+a+' s',b,'Divide the distance by the time. '+(a*b)+' ÷ '+a+' = '+b+' meters per second.',numbers(b),{kind:'scale',op:'raft',a,b});
  if(i%3===1) return question('For every '+a+' gold flags, the bridge has '+b+' blue flags. How many blue flags go with '+(a*k)+' gold flags?',
    a+' : '+b+' = '+(a*k)+' : ?',b*k,'Multiply both sides of the ratio by '+k+'. That gives '+(a*k)+' gold flags and '+(b*k)+' blue flags.',numbers(b*k),{kind:'scale',op:'flags',a,b,k});
  return question('A map uses '+a+' kilometers for each centimeter. How far apart are two bridges that are '+k+' centimeters apart on the map?',
    '1 cm = '+a+' km',a*k,'Each of '+k+' centimeters represents '+a+' kilometers. Multiply '+k+' × '+a+' to get '+(a*k)+' kilometers.',numbers(a*k),{kind:'scale',op:'map',a,k});
}
function forge(i) {
  const a=integer(2,8), x=integer(-5,10), b=integer(2,12);
  const add=i%2===0, c=a*x+(add?b:-b);
  return question('Find the value of x to unlock the forge.',a+'x '+(add?'+':'−')+' '+b+' = '+c,x,
    (add?'Subtract ':'Add ')+b+(add?' from':' to')+' both sides to get '+a+'x = '+a*x+'. Divide both sides by '+a+' to get x = '+x+'.',[x-2,x-1,x+1,x+2]);
}
function summit(i) {
  const a=integer(2,6), x=integer(2,7), b=integer(1,9);
  if(i%3===0) return question('Evaluate the function at x = '+x+'.','f(x) = '+a+'x + '+b,a*x+b,
    'Substitute '+x+' for x. Multiply '+a+' × '+x+', then add '+b+' to get '+(a*x+b)+'.',numbers(a*x+b),{kind:'summit',op:'line',a,x,b});
  if(i%3===1) return question('At what value of x does this parabola reach its lowest point?','f(x) = (x − '+a+')² + '+b,a,
    'The square is smallest when x − '+a+' = 0. The vertex is ('+a+', '+b+'), so x = '+a+'.',numbers(a),{kind:'summit',op:'vertex',a,x:a,b});
  return question('The path follows a parabola. What is f('+x+')?','f(x) = x² − '+b,x*x-b,
    'Square '+x+' first to get '+x*x+'. Subtract '+b+' to get '+(x*x-b)+'.',[x*x-b-2,x*x-b-1,x*x-b+1,x*x-b+2],{kind:'summit',op:'square',x,b});
}
const generators={'crown-count':count,'castle-climb':climb,'treasure-trail':treasure,'ratio-rush':ratio,'equation-forge':forge,'function-summit':summit};
export function makeRound(id) {
  const generate=generators[id];
  if(!generate) throw new RangeError('Unknown quest');
  const result=[], seen=new Set();
  for(let i=0;i<5;i++) {
    let item, signature, attempts=0;
    do {
      item=generate(i);
      signature=[item.prompt,item.visual,item.answer].join('|');
    } while(seen.has(signature) && ++attempts<50);
    seen.add(signature);
    result.push(item);
  }
  return result;
}
