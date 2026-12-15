// Keys of the Kingdom story. Each chapter teaches new keys; each beat is one thing to type.
//   say    narration shown (and read aloud) while the player types
//   type   what to type: one string, or [Page version, Knight version]
//   start  scene commands when the beat begins
//   key    scene commands on every correct key
//   done   scene commands when the beat is typed
//   path   {actor: [startX, endX]} moves an actor as the player types
//   cam, zoom, light  [start, end] pairs that also follow typing progress
//   hold   seconds to watch the result before the next beat (default 1)
//   clip   story clip shown instead of the drawn scene (assets/keys/clips/NAME.mp4), played by typing
//   speakers  {actor: 'left' | 'right'}: screen edge for that actor's speech bubble over the clip
//          (by default, the side the actor stands on in the game world)
// A type of ' ' is a pause beat: press the space bar to go on.
// A chapter's film is a list of clips that play in order after the chapter title, before the
// first beat (space skips it).
// Scene commands are listed in keys-scene.mjs.

export const CHAPTERS = [
  {
    id:1, title:'The Farm Below the Heights', virtue:'Compassion',
    keys:'asdfghjkl; ', teaches:'Home row: A S D F J K L ; then G and H',
    art:['ch1-farm-dawn', 'ch1-farm-storm', 'ch1-ravine-storm', 'ch1-farm-sunset', 'leo-cub-idle', 'leo-cub-run', 'leo-cub-wave', 'leo-cub-reach',
      'leo-cub-carry', 'leo-cub-awe', 'lamb-stand', 'lamb-scared', 'barnabas-stand', 'barnabas-kneel', 'parents-wave', 'knights-marching', 'prop-scroll'],
    // Leo's paws land on the floor, his paw grabs his neckerchief from the wardrobe, he runs downstairs
    // waving to Mom and Dad, and steps out the front door to his lambs.
    film:['ch1-intro-1', 'ch1-intro-2', 'ch1-intro-3', 'ch1-intro-4'],
    beats:[
      // Dawn on the farm: the home row.
      {say:'Far below the castle of Kingdom Heights, night is ending at Meadowbrook Farm. Rest your pointer fingers on F and J. Feel the little bumps? Type the glowing keys to wake up the sun.',
        type:['f j f j', 'f j f j fj jf'],
        start:['bg ch1-farm-dawn', 'put leo leo-cub-idle 245', 'put lamb1 lamb-stand 640 472', 'put lamb2 lamb-stand 712 476', 'put lamb3 lamb-stand 790 470',
          'put lamb4 lamb-stand 588 478', 'look 720 1'],
        light:['night', 'dawn'], cam:[720, 430], zoom:[1, 1.5], key:['hop leo 6'], clip:'ch1-b01'},
      {say:'Leo yawns, stretches and bounces over to his lambs. Now rest your middle fingers on D and K.',
        type:['d k d k', 'd k d k dk kd'], start:['pose leo leo-cub-run'], path:{leo:[245, 380]}, cam:[430, 470],
        key:['hop leo 10', 'dust leo'], done:['pose leo leo-cub-idle'], clip:'ch1-b02'},
      {say:'Ring fingers rest on S and L. The lambs see Leo coming and bleat good morning!',
        type:['s l s l', 's l s l sl ls'], path:{leo:[380, 450]}, key:['hop lamb1 10', 'hop lamb3 10'], done:['say right Baa! Baa!'], clip:'ch1-b03'},
      {say:'Little fingers rest on A and the semicolon key. Now all eight fingers are home. You are ready!',
        type:['a ; a ;', 'a ; a ; a; ;a'], path:{leo:[450, 500]}, key:['sparkle leo 2'],
        done:['pop HOME ROW!', 'sparkle leo 14', 'sound fanfare'], hold:1.5, clip:'ch1-b04'},
      {say:'Leo brings the hungry lambs their breakfast: an armful of fresh alfalfa.',
        type:['alfalfa', 'alfalfa alfalfa'], path:{leo:[500, 540]}, key:['hop lamb4 6'],
        done:['hearts lamb4 5', 'hearts lamb1 4', 'say lamb4 Baa!'], clip:'ch1-b05'},

      // The knights march past.
      {say:'Trumpets ring out! The knights of Kingdom Heights are marching down the road. Leo runs to get his little blue flag.',
        type:'flag', start:['put knights knights-marching -360 458', 'walk knights 760 6', 'sound trumpet', 'pose leo leo-cub-run', 'look 520 1.35'],
        path:{leo:[540, 300]}, key:['dust leo'], done:['pose leo leo-cub-wave', 'face leo right', 'sparkle leo 8'], hold:1.4, clip:'ch1-b06'},
      {say:'Leo waves his flag high. The biggest knight, a huge bear in silver armor, waves back at him!',
        type:['glad', 'a glad lad'], key:['hop leo 14'], done:['say knights Ho there, young one!', 'hearts leo 6'], hold:1.8, clip:'ch1-b07', speakers:{knights:'right'}},
      {say:'The knights march on toward the mountain. Leo swings his flag like a sword. Stretch your pointer fingers over to G and H!',
        type:['f g f g j h j h', 'f g f g j h j h fg jh gh'], start:['walk knights 1750 7'], key:['slash leo'],
        done:['say leo Someday, I will be a knight!', 'sparkle leo 10'], hold:2, clip:'ch1-b08', speakers:{leo:'left'}},

      // The storm.
      {say:'Suddenly, dark clouds roll over the hills. The wind howls. Lightning flashes!',
        type:['flash', 'flash flash'], start:['hide knights', 'pose leo leo-cub-idle', 'light storm 3', 'wind on', 'look 560 1.3'], key:['shake 2'],
        done:['bg ch1-farm-storm', 'lightning', 'rain on', 'pose lamb1 lamb-scared', 'pose lamb2 lamb-scared', 'pose lamb3 lamb-scared', 'pose lamb4 lamb-scared',
          'walk lamb1 140 2.2', 'walk lamb2 1190 2.6', 'walk lamb3 930 2.4', 'walk lamb4 1400 1.8'], hold:2.6, clip:'ch1-b09'},
      {say:'The frightened lambs scatter! Leo dashes after the first one.',
        type:['dash', 'dash dash'], start:['hide lamb4', 'pose leo leo-cub-run', 'speed on', 'follow leo'], path:{leo:[300, 180]}, key:['dust leo'],
        done:['speed off', 'pose leo leo-cub-idle', 'pop DASH!', 'pose lamb1 lamb-stand', 'hearts lamb1 3', 'walk lamb1 470 3'], clip:'ch1-b10'},
      {say:'Another lamb is running all the way down the road!',
        type:['dash', 'dash dash'], start:['pose leo leo-cub-run', 'speed on', 'follow leo'], path:{leo:[180, 1150]}, key:['dust leo'],
        done:['speed off', 'pose leo leo-cub-idle', 'pop DASH!', 'pose lamb2 lamb-stand', 'hearts lamb2 3', 'walk lamb2 500 4'], clip:'ch1-b11'},
      {say:'The last one is hiding in the wildflowers.',
        type:['dash', 'dash dash'], start:['pose leo leo-cub-run', 'speed on', 'follow leo'], path:{leo:[1150, 965]}, key:['dust leo'],
        done:['speed off', 'pose leo leo-cub-idle', 'pop DASH!', 'pose lamb3 lamb-stand', 'hearts lamb3 3', 'walk lamb3 530 3'], clip:'ch1-b12'},
      {say:'Leo guides the lambs into the barn and counts them. One, two, three... The littlest lamb is missing! Shh. Leo listens.',
        type:['shh', 'shh shh'], start:['pose leo leo-cub-run', 'look 560 1.35'], path:{leo:[965, 620]},
        done:['pose leo leo-cub-idle', 'face leo right', 'hide lamb1', 'hide lamb2', 'hide lamb3', 'say right Baa! Baa!', 'say leo That way!'], hold:2, clip:'ch1-b13', speakers:{leo:'right'}},

      // The ravine.
      {say:'The cry comes from the ravine. The littlest lamb is stuck on a crumbling ledge! Press the space bar to go on.',
        type:' ', start:['bg ch1-ravine-storm', 'clear', 'put leo leo-cub-idle 110', 'put lamb4 lamb-scared 784 476', 'face lamb4 left',
          'look 770 2.1 400', 'letterbox on', 'say lamb4 Baa!'],
        done:['look 420 1.3', 'letterbox off'], hold:1.2, clip:'ch1-b14'},
      {say:'The ledge is slippery. Leo creeps forward, one careful step at a time.',
        type:['f j d k s l a ;', 'f j d k s l a ; ; a l s k d j f'], start:['pose leo leo-cub-run', 'look - 1.45', 'follow leo'],
        path:{leo:[110, 640]}, key:['dust leo'], done:['pose leo leo-cub-idle', 'rocks leo', 'shake 4'], clip:'ch1-b15'},
      {say:'Leo lies flat and stretches out his paw. Reach... reach...',
        type:['j k l ;', 'j k l ; ; l k j'], start:['pose leo leo-cub-reach', 'look 720 1.8 420'], path:{leo:[640, 690]}, key:['shake 1'],
        done:['hide lamb4', 'pose leo leo-cub-carry', 'pop GOT IT!', 'sparkle leo 12', 'shake 6'], hold:1.4, clip:'ch1-b16'},
      {say:'Crack! The ledge is crumbling! Hurry back along the whole home row!',
        type:['a s d f g h j k l', 'a s d f g h j k l ; l k j h g f d s a'], start:['speed on', 'look - 1.4', 'follow leo'],
        path:{leo:[690, 160]}, key:['rocks leo', 'shake 2'], done:['speed off', 'face leo right', 'pop SAFE!', 'sparkle leo 10'], hold:1.5, clip:'ch1-b17'},
      {say:'Leo carries the littlest lamb home to the others. Now they are all safe.',
        type:['all', 'all all'], start:['bg ch1-farm-storm', 'clear', 'put leo leo-cub-carry 300', 'put lamb1 lamb-stand 520 476',
          'put lamb2 lamb-stand 590 480', 'put lamb3 lamb-stand 650 474', 'light storm 0.1', 'rain on', 'wind off', 'look 470 1.5'],
        path:{leo:[300, 440]},
        done:['pose leo leo-cub-idle', 'put lamb4 lamb-stand 470', 'face lamb4 right', 'hearts lamb4 8', 'say lamb4 Baa!',
          'walk lamb1 455 2.6', 'walk lamb2 465 3', 'walk lamb3 475 3.2', 'walk lamb4 460 3.4'], hold:1.6, clip:'ch1-b18', speakers:{lamb4:'left'}},

      // Sir Barnabas.
      {say:'The rain stops. Someone was watching: the bear knight from the road! “A knight keeps his paws ready on the home keys,” he says. “Show me, young one.”',
        type:['asdf jkl;', 'asdf jkl; asdf jkl;'],
        start:['hide lamb1', 'hide lamb2', 'hide lamb3', 'hide lamb4', 'rain off', 'light clear 3', 'face leo right',
          'put barnabas barnabas-stand 1150', 'face barnabas left', 'walk barnabas 740 3', 'look 590 1.3'],
        key:['sparkle leo 1'], done:['say barnabas Well done!'], clip:'ch1-b19', speakers:{barnabas:'right'}},
      {say:'He kneels and holds out a scroll with the royal seal. “I am Sir Barnabas. You have a knight’s heart, Leo. Come to Kingdom Heights and train as a page!” Press the space bar.',
        type:' ', start:['pose barnabas barnabas-kneel', 'put scroll prop-scroll 660 390', 'front scroll', 'glow scroll on', 'sparkle scroll 12', 'look 560 1.6 330'],
        done:['walk scroll 480 1.2', 'sparkle scroll 10', 'sound chime'], hold:1.4, clip:'ch1-b20'},
      {say:'But first, Leo must ask his mom and dad.',
        type:'ask dad', start:['hide scroll', 'pose leo leo-cub-run', 'look 380 1.4'], path:{leo:[440, 250]}, key:['dust leo'], hold:.6, clip:'ch1-b21'},

      // Sunset.
      {say:'At sunset, Mom and Dad listen to the whole story. Mom wipes away a happy tear. “Yes,” says Dad. “Go and become a knight.” Leo laughs and hugs them both.',
        type:['ha ha', 'ha ha ha ha'], start:['bg ch1-farm-sunset', 'clear', 'light sunset 1.5', 'put parents parents-wave 180 458',
          'put leo leo-cub-idle 430', 'face leo left', 'look 360 1.3'],
        key:['hop leo 10'], done:['hearts parents 10', 'hearts leo 6'], hold:1.4, clip:'ch1-b22'},
      {say:'That night, Leo plants his little blue flag by the gate, facing the mountain.',
        type:['flag', 'flag flag'], start:['light dusk 3', 'hide parents', 'pose leo leo-cub-run', 'look 560 1.3'], path:{leo:[430, 640]},
        done:['pose leo leo-cub-idle', 'face leo right', 'flagpole 700', 'sparkle leo 8'], hold:1.2, clip:'ch1-b23'},
      {say:'High on the mountain, the castle glows. “Tomorrow,” Leo whispers, “the climb begins.” Press the space bar to finish the chapter.',
        type:' ', start:['pose leo leo-cub-awe', 'light night 5', 'look 740 1.25 285'], done:['sparkle leo 16', 'sound fanfare'], hold:2.2, clip:'ch1-b24'}
    ]
  },
  {id:2, title:'The Road Up the Mountain', virtue:'Resilience', teaches:'Top row', soon:true},
  {id:3, title:'Page of the Great Hall', virtue:'Humility', teaches:'Bottom row', soon:true},
  {id:4, title:'The Squire’s Trials', virtue:'Integrity', teaches:'Capital letters', soon:true},
  {id:5, title:'The Night at the Gate', virtue:'Courage', teaches:'Punctuation', soon:true},
  {id:6, title:'The Knighting', virtue:'All the keys', teaches:'The Knight’s Oath', soon:true}
];

// The text to type for a difficulty: 'page' or 'knight'.
export function typeFor(beat, level) {
  return Array.isArray(beat.type) ? beat.type[level === 'knight' ? 1 : 0] : beat.type;
}
