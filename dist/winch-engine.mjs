// Every route pairs two one-letter changes with a short direction. The other
// letter always makes a pronounceable real word, so a miss can be read back.
export const clues = {
  fin:'It sticks out of the water.', red:'What color is the apple?', big:'The opposite of small.',
  map:'It shows the way.', mat:'Roll it out on the floor.', tap:'Touch it once.',
  cat:'It says meow.', cap:'Wear it at a ball game.', hat:'A cowboy wears it.',
  bag:'Pack it for school.', bat:'Hit a ball with it.', fan:'It blows cool air.',
  hen:'It lays eggs.', pen:'Write with it.', net:'Catch a butterfly.',
  jet:'It flies fast.', bed:'Sleep on it.', pig:'It says oink.',
  pin:'It has a sharp point.', bin:'Put trash in it.', wig:'Hair you can put on.'
};

// First word, two targets, two alternate letters, ticket, second picture.
export const stations = [
  ['Lantern Depot', [
    ['mat','map','tap','d','c','Tap the map.','mat'],
    ['hat','mat','map','c','d','Tap the mat.','map'],
    ['tap','cap','cat','m','n','Get the cap.','cat']
  ]],
  ['Pine Bend', [
    ['map','cap','cat','t','n','Pet the cat.','cap'],
    ['cat','hat','bat','m','r','Get the bat.','hat'],
    ['bad','bag','bat','n','d','Pack the bag.','bat']
  ]],
  ['Feather Falls', [
    ['pet','pen','hen','g','t','Get the pen.','hen'],
    ['wet','net','jet','p','s','Get the net.','jet'],
    ['ten','hen','pen','m','d','Find the hen.','pen']
  ]],
  ['Windy Ridge', [
    ['pit','pin','pig','g','t','Feed the pig.','pin'],
    ['dig','wig','pig','b','f','Get the wig.','pig'],
    ['big','bin','pin','t','t','Tap the bin.','pin']
  ]],
  ['Summit Fair', [
    ['fun','fan','fin','i','u','Get the fan.','hat'],
    ['bad','bed','red','i','f','Find the bed.','pen'],
    ['bag','big','pig','u','w','Find the pig.','bag']
  ]]
];

export function swap(word, index, tile) {
  return word.slice(0, index) + tile + word.slice(index + 1);
}

export function makeStop(index, version, random) {
  const [name, variants] = stations[index];
  const [a,b,c,d,e,sentence,other] = variants[version];
  function change(from, target, alternate) {
    const at = [...from].findIndex((letter,i) => letter !== target[i]);
    return {from, target, at, choices:random.shuffle([target[at],alternate]),
      position:['first','middle','last'][at], clue:clues[target]};
  }
  const target = sentence.split(' ').pop().slice(0,-1);
  return {name, index, version, intro:'Pick a letter for the glowing tile. Then press Lift.',
    tasks:[change(a,b,d), change(b,c,e), {sentence, target, choices:random.shuffle([target,other])}]};
}

// Use the next version on a return visit or a crown retry, even without storage.
export function makeRoute(versions, random) {
  return stations.map(([,variants], index) => makeStop(index, ((versions[index] ?? -1) + 1) % variants.length, random));
}
