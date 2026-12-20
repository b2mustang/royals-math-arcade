import {makeRoom, count, parse} from './orders-engine.mjs';

// The Jester's Mix-up: every room starts with the jester's program, which almost works. "bug" is his program, "show"
// is the fix, and "fixes" is how many changes the fix takes: the crown number. Programs use Royal Orders' short form.
const asPair = p => typeof p === 'string' ? {main:p, spell:''} : {main:p.main, spell:p.spell || ''};
function trick(r) {
  const bug = asPair(r.bug), fix = asPair(r.show), size = k => Math.max(count(parse(bug[k])), count(parse(fix[k])));
  return makeRoom({slots:size('main') + 2, spellSlots:r.cards.includes('cast') ? size('spell') + 1 : 0, ...r, bug, show:fix});
}
const ALL = ['step', 'left', 'right', 'jump', 'swing', 'open'];

export const JESTER_CHAPTERS = [
  {name:'Mixed-up Moves', skill:'Sequences', grades:'2–3', blurb:'The jester has mixed up Leo’s orders. Run them, find the card that goes wrong, and fix it.',
    rooms:[
      trick({name:'The Wrong Turn', cards:['step', 'left', 'right'], fixes:1, bug:'SSSLSSSLSS', show:'SSSRSSSLSS',
        intro:'The jester swapped one turn card! Press Run, watch Leo’s gold arrow, and fix the turn that goes wrong.',
        map:['########', '#>...###', '####.###', '####.###', '####..C#', '########']}),
      trick({name:'One Step Short', cards:['step', 'left', 'right'], fixes:1, bug:'SSSRSSLSS', show:'SSSSRSSLSS',
        intro:'The jester hid one card. Run the orders and find where Leo needed one more.',
        map:['########', '#>....##', '#####.##', '#####..C', '########', '########']}),
      trick({name:'Too Many Steps', cards:['step', 'left', 'right', 'jump'], fixes:1, bug:'SSSJSRSS', show:'SSJSRSS',
        intro:'The jester slipped in an extra card. Find it and Remove it.',
        map:['########', '#>..o..#', '######.#', '######C#', '########', '########']}),
      trick({name:'The Changed Card', cards:['step', 'left', 'right', 'jump', 'swing'], fixes:1, bug:'SSJSLSSS', show:'SSASLSSS',
        intro:'The jester changed one card into a different one. Which card makes Leo stumble?',
        map:['########', '#v######', '#.######', '#.######', '#g..C###', '########']}),
      trick({name:'The Gatehouse', cards:ALL, fixes:2, bug:'SOSJRSSLSASSS', show:'SOSSJRSSRSASSS',
        intro:'Two tricks this time! Fix them both to reach the lamb.',
        map:['########', '#>.D.o.#', '######.#', '##C.g..#', '########', '########']})
    ]},
  {name:'Loopy Loops', skill:'Loops', grades:'3–4', blurb:'The jester has been playing with Repeat blocks. Check the cards inside each one and how many times it runs.',
    rooms:[
      trick({name:'Count Again', cards:['step', 'repeat'], fixes:1, bug:'6[S]', show:'7[S]',
        intro:'The jester changed a Repeat number. Count the squares Leo needs to walk.',
        map:['########', '########', '>......C', '########', '########', '########']}),
      trick({name:'The Crooked Stair', cards:['step', 'left', 'right', 'repeat'], fixes:1, bug:'6[SRSR]', show:'6[SRSL]',
        intro:'One card inside the Repeat is wrong, so every stair goes wrong.',
        map:['>.######', '#..#####', '##..####', '###..###', '####..##', '#####.C#']}),
      trick({name:'The Stubborn Ogre', cards:['step', 'swing', 'repeat'], fixes:1, bug:'SS2[A]5[S]', show:'SS3[A]5[S]',
        intro:'The ogre takes three swings to scare away, but the jester has been fiddling. Watch the ogre closely.',
        map:['########', '########', '>..O...C', '########', '########', '########']}),
      trick({name:'One Swing Too Many', cards:['step', 'left', 'right', 'swing', 'repeat'], fixes:1, bug:'5[ASLSRA]', show:'5[ASLSR]',
        intro:'The jester slipped an extra card inside the Repeat. It works once, then goes wrong.',
        map:['#####C##', '####.w##', '###.k###', '##.b####', '#.s#####', '>g######']}),
      trick({name:'Around the Tower', cards:['step', 'left', 'right', 'repeat'], fixes:2, bug:'3[2[S]L]', show:'3[3[S]R]',
        intro:'Two tricks in one block of Repeats! Check both numbers and every card.',
        map:['########', '##>...##', '#####.##', '#####.##', '##C...##', '########']})
    ]},
  {name:'Spell Slips', skill:'Functions', grades:'4–5', blurb:'The jester has scribbled in the spellbook. Check the spell and every Cast card.',
    rooms:[
      trick({name:'The Broken Spell', cards:['step', 'left', 'right', 'jump', 'cast'], fixes:1, bug:{main:'CCC', spell:'JLSL'}, show:{main:'CCC', spell:'JRSL'},
        intro:'The jester changed one card in the spell. Every Cast plays his mistake!',
        map:['########', '>o.#####', '##.o.###', '####.o.#', '######C#', '########']}),
      trick({name:'A Cast Gone Missing', cards:['step', 'left', 'right', 'jump', 'cast'], fixes:1, bug:{main:'CSCSS', spell:'SJSR'}, show:{main:'CCSCSS', spell:'SJSR'},
        intro:'The spell is fine this time. The jester took a card out of the orders.',
        map:['##>.o..#', '######.#', '#C####o#', '#.####.#', '#..o...#', '########']}),
      trick({name:'Ogre Alley', cards:['step', 'left', 'right', 'swing', 'cast'], fixes:1, bug:{main:'CRCRCS', spell:'AAASS'}, show:{main:'CRCLCS', spell:'AAASS'},
        intro:'One of the turns between the casts is wrong.',
        map:['########', '#>O.####', '###O####', '###.O.C#', '########', '########']}),
      trick({name:'The Turning Stair', cards:['step', 'left', 'right', 'swing', 'cast'], fixes:1, bug:{main:'CCCRCC', spell:'ASRS'}, show:{main:'CCCRCC', spell:'ASRSL'},
        intro:'The jester stole a card from the spell. Leo should face the same way at the end of every stair.',
        map:['##>g####', '###.s###', '####.b##', '#####.##', '####.k##', '###Cw###']}),
      trick({name:'The Ogre Gauntlet', cards:['step', 'left', 'right', 'swing', 'repeat', 'cast'], fixes:2, bug:{main:'CLSCLCS', spell:'S2[A]SS'}, show:{main:'CLSCRCS', spell:'S3[A]SS'},
        intro:'Two tricks: one in the orders and one in the spell.',
        map:['###..O.C', '###O####', '###.####', '###.####', '>.O.####', '########']})
    ]},
  {name:'Iffy Ifs', skill:'Conditions', grades:'4–5', blurb:'The jester has tangled Leo’s If blocks. Check what each If looks for, and which cards are in do and otherwise.',
    rooms:[
      trick({name:'Guard Duty', cards:['step', 'swing', 'repeat', 'if'], conds:['monster', 'pit'], forever:true, fixes:1, bug:'*[?p[A|S]]', show:'*[?m[A|S]]',
        intro:'The jester changed what the If looks for. Run every hall and watch what Leo checks.',
        maps:[['########', '########', '>..g...C', '########', '########', '########'],
          ['########', '########', '>....k.C', '########', '########', '########'],
          ['########', '########', '>.Y....C', '########', '########', '########']]}),
      trick({name:'Round and Round', cards:['step', 'jump', 'repeat', 'if'], conds:['monster', 'pit'], forever:true, fixes:1, bug:'*[?p[J|]]', show:'*[?p[J|S]]',
        intro:'Leo keeps checking but never gets anywhere! The jester took a card out of the If.',
        maps:[['########', '########', '>..o...C', '########', '########', '########'],
          ['########', '########', '>.o..o.C', '########', '########', '########']]}),
      trick({name:'Back to Front', cards:['step', 'jump', 'swing', 'repeat', 'if'], conds:['monster', 'pit'], forever:true, fixes:2, bug:'*[?m[A|?p[S|J]]]', show:'*[?m[A|?p[J|S]]]',
        intro:'In one If, the jester swapped the cards in do and otherwise.',
        maps:[['########', '########', '>.g.o..C', '########', '########', '########'],
          ['########', '########', '>.o.k.oC', '########', '########', '########']]}),
      trick({name:'The Winding Hall', cards:['step', 'left', 'right', 'repeat', 'if'], conds:['monster', 'pit', 'wall'], forever:true, fixes:1, bug:'*[?w[L|S]]', show:'*[?w[R|S]]',
        intro:'Leo walks the hall and never reaches the lamb. Watch which way he turns at the corners.',
        maps:[['>......#', '######.#', '.....#.#', '.###C#.#', '.#####.#', '.......#'],
          ['........', '.######.', '.#....#.', '.#.##C#.', '.#.####.', '^#......']]}),
      trick({name:'The Great Hall', cards:['step', 'left', 'right', 'jump', 'swing', 'repeat', 'if'], conds:['monster', 'pit', 'wall'], forever:true, fixes:2, bug:'*[?m[A|?w[J|?p[R|S]]]]', show:'*[?m[A|?p[J|?w[R|S]]]]',
        intro:'The jester swapped two checks. Put each one back where it belongs.',
        maps:[['>.g.o..#', '######.#', '..o..#o#', 's###C#.#', '.#####.#', '...O...#'],
          ['...o....', '.######.', 'b#....#g', '.#Y##C#.', '.#.####.', '^#..o...']]})
    ]}
];
