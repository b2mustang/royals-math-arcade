// Each word has one unambiguous picture, recording and initial sound.
// Group by spoken onset, not by the shape of the first letter.
export const beds = [
  ['Poppy Path','m',['map','mat']],
  ['Foxglove Field','f',['fin','fan']],
  ['Honey Hill','h',['hen','hat']],
  ['Bluebell Bend','b',['bat','bag','bed','bin']],
  ['Peony Pond','p',['pig','pin','pen']],
  ['Clover Corner','k',['cap','cat']]
];
export function makeGarden(rng) {
  return rng.shuffle(beds).slice(0,5).map(([name,onset,pool],index)=>{
    const pair = rng.shuffle(pool).slice(0,2);
    const other = rng.pick(rng.pick(beds.filter(b=>b[1] !== onset))[2]);
    return {name,index,pair,choices:rng.shuffle([...pair,other]),intro:'Which two start with the same sound?'};
  });
}
