// Match every school level touched by the grade range on a game card.
const bands=[['Elementary',-1,5],['Middle school',6,8],['High school',9,12]];
export const grades=bands.map(([name])=>name);
const number=label=>label==='Pre-K'?-1:label==='K'?0:Number(label);
export function schoolLevels(game){
  const [first,last=first]=game.grades.split('–').map(number);
  const levels=bands.filter(([,lo,hi])=>first<=hi&&last>=lo).map(([name])=>name);
  return levels.length?levels:[game.level];
}
