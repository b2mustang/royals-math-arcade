import {launchShell, svg} from './quest-shell.mjs';
import {recordedVoice} from './sound.mjs';
import {lines} from './winch-lines.mjs';
import {loadPainting} from './painted-art.mjs';
import {makeRoute, swap, stations} from './winch-engine.mjs';
import {scene} from './winch-scene.mjs';

const speaker = svg('<path d="M3 9h4l5-5v16l-5-5H3zM16 8a6 6 0 0 1 0 8M19 5a10 10 0 0 1 0 14"/>');
const book = svg('<path d="M12 6Q8 3 2 5v13q6-2 10 1 4-3 10-1V5q-6-2-10 1v13"/>');
const up = svg('<path d="M12 20V4m-7 7 7-7 7 7"/>');
const path = word => 'winch/'+word+'.webp';
const picture = word => '<img src="assets/'+path(word)+'" alt="'+word+'" draggable="false">';
const historyKey = 'kh-royals-word-winch-practice-v1';

function practice() {
  let recent = [];
  try {
    const saved = JSON.parse(localStorage.getItem(historyKey));
    if (Array.isArray(saved)) recent = saved.filter(s=>stations[s?.index]?.[1]?.[s.version] && Number.isInteger(s.version)).slice(-15);
  } catch {}
  const versions = [];
  for (const s of recent) versions[s.index] = s.version;
  return {
    make(random) {return makeRoute(versions,random);},
    save({index,version}, tasks) {
      versions[index] = version;
      recent.push({index,version,tasks}); recent = recent.slice(-15);
      try {localStorage.setItem(historyKey,JSON.stringify(recent));} catch {}
    }
  };
}

function mount(host,level,api,history,voice) {
  host.innerHTML = `<div class="ww-world">
    <canvas aria-hidden="true"></canvas>
  </div>
  <div class="ww-desk">
    <div class="ww-steps" aria-label="Steps at this stop"></div>
    <div class="ww-task"></div><div class="ww-tools"></div>
  </div>`;
  const get = s=>host.querySelector(s), taskBox = get('.ww-task'), tools = get('.ww-tools');
  // Move from the high peaks to the river as we visit the five stations.
  get('.ww-world').style.backgroundPosition = 'center '+(34+level.index*13)+'%';
  const ride = scene(get('canvas'),api,level.index);
  const report = [];
  let part = 0, task, selected, moving = false, missed, helped, listened, ready = false;
  let locked = api.busy(), disposed = false;
  let voiceFailed = false;
  if (api.sound.on) voice.preload();
  function speak(...keys) {
    if (voiceFailed || !api.sound.on) return false;
    return voice.play(keys,()=>{
      voiceFailed = true;
      refreshVoice();
      if (!locked && !moving) api.say('Voice unavailable. Use the picture or press Hint for help.');
    });
  }
  const expected = ()=>task.sentence ? task.target : task.target[task.at];
  const buttons = ()=>[...host.querySelectorAll('[data-choice]')];
  function refreshVoice() {
    for (const b of host.querySelectorAll('[data-listen]')) b.hidden = voiceFailed || !api.sound.on;
  }
  function readWord(slow) {
    const queued = slow ? speak(task.from,task.target) : speak('make '+task.target);
    listened ||= queued;
  }
  function startPrompt() {
    if (ready || locked || disposed) return;
    ready = true;
    if (task.sentence) speak('ticket');
    else readWord(false);
  }
  function draw() {
    task = level.tasks[part]; missed = 0; helped = listened = ready = false; selected = null;
    get('.ww-steps').innerHTML = ['Word 1','Word 2','Ticket'].map((name,i)=>
      '<span '+(i===part?'aria-current="step"':'')+'>'+(i<part?'✓ ':'')+name+'</span>').join('');
    const read = !!task.sentence;
    const options = task.choices.map((value,i)=>`<button type="button" class="ww-choice" data-choice="${value}"
      ${read?'':'aria-pressed="false"'}><small aria-hidden="true">${i+1}</small>${read?picture(value):value}</button>`).join('');
    taskBox.classList.toggle('ww-ticket',read);
    taskBox.innerHTML = read ? `
      <div class="ww-paper"><small>Dot’s ticket</small><strong>${task.sentence}</strong></div>
      <div class="ww-picks" role="group" aria-label="Choose the picture">${options}</div>` : `
      <div class="ww-target">${picture(task.target)}
        <div><small>Make this word</small><strong>${task.clue}</strong></div>
      </div>
      <div class="ww-center">
        <small>Change the ${task.position} letter</small>
        <div class="ww-word" role="img" aria-label="Starting word ${task.from}">${[...task.from].map((letter,i)=>
          '<b '+(i===task.at?'class="ww-slot"':'')+'>'+letter+'</b>').join('')}</div>
      </div>
      <div class="ww-actions"><div class="ww-picks" role="group" aria-label="Pick a letter">${options}</div>
      <button class="ww-lift" type="button" disabled>${up} Lift</button></div>`;
    tools.innerHTML = `<button type="button" data-listen="goal">${speaker}${read?'Read to me':'Hear word'}</button>
      ${read?'':'<button type="button" data-listen="pair">Slow replay</button>'}
      <button type="button" data-hint>${book}Hint</button>`;
    refreshVoice();
    for (const word of read ? task.choices : [task.target]) loadPainting(path(word));
    if (part === 1) level.tasks[2].choices.forEach(word=>loadPainting(path(word)));
    if (part) {
      api.fresh();
      api.say(read ? 'Read the ticket. Pick the picture to light the lantern.' : level.intro);
      buttons()[0].focus({preventScroll:true});
    }
    startPrompt();
  }

  function blocked() {return locked || moving || api.busy() || disposed;}
  function hint() {
    helped = true;
    const answer = buttons().find(b=>b.dataset.choice===expected());
    answer.classList.add('ww-hint');
    api.say(task.sentence ? 'Find the <b>'+task.target+'</b>. Look for the marked picture.' :
      'Change <b>'+task.from+'</b> to <b>'+task.target+'</b>. Pick <b>'+expected()+'</b>, then press Lift.');
  }
  function choose(letter) {
    if (task.sentence) {submit(letter); return;}
    api.touch();
    selected = selected === letter ? null : letter;
    for (const b of buttons()) b.setAttribute('aria-pressed',String(b.dataset.choice===selected));
    const slot = get('.ww-slot');
    slot.textContent = selected || task.from[task.at];
    slot.classList.toggle('ww-filled',!!selected);
    get('.ww-lift').disabled = !selected;
    const word = get('.ww-word');
    word.setAttribute('aria-label',(selected ? 'Your word ' : 'Starting word ')+word.textContent);
    api.say(selected ? 'You made <b>'+word.textContent+'</b>. Press Lift to check it.' : level.intro);
    api.sound.place();
  }
  function submit(value) {
    if (!value || blocked()) return;
    api.touch(); voice.stop();
    const isTicket = !!task.sentence;
    const word = isTicket ? value : swap(task.from,task.at,value);
    if (word !== task.target) {
      missed++; ride.miss();
      if (!isTicket) {
        choose(value);
        buttons().find(b=>b.dataset.choice===value).focus({preventScroll:true});
      }
      api.miss(isTicket ? 'That’s the <b>'+word+'</b>. Read the last word again.' :
        'That makes <b>'+word+'</b>. Try a different '+task.position+' letter.');
      if (missed >= 2) hint();
      else if (!isTicket) speak('again',task.target);
      return;
    }
    report.push({skill:task.position || 'sentence',missed,helped,heard:listened});
    moving = true; api.fresh();
    taskBox.classList.add('ww-good');
    for (const b of host.querySelectorAll('button')) b.disabled = true;
    buttons().find(b=>b.dataset.choice===value).classList.add('ww-correct');
    api.say(isTicket ? 'The lantern is lit! On we go!' :
      '<b>'+task.from+' → '+word+'</b> · You changed the '+task.position+' sound!', 'right');
    if (!api.sound.play(isTicket?'key-turn':'gear-snap')) api.sound.clunk();
    ride.move(part+1,word,()=>{
      if (disposed) return;
      api.sound.yes();
      if (isTicket) {
        history.save(level,report);
        api.win({crown:report.every(r=>!r.helped && !r.missed), delay:0, fanfare:false,
          title:level.name+' lit!', stat:level.index+1+' / 5', label:'Lanterns',
          note:'Two words and a ticket on your own!', again:'The car made it! Try new words for a crown.',
          praise:task.sentence+' You lit a lantern!'});
      } else {
        part++; moving = false;
        taskBox.classList.remove('ww-good');
        draw();
      }
    });
  }
  host.addEventListener('click',e=>{
    const b = e.target.closest('button');
    if (!b || blocked()) return;
    if (b.dataset.choice) choose(b.dataset.choice);
    else if (b.matches('.ww-lift')) submit(selected);
    else if (b.hasAttribute('data-hint')) {api.touch(); hint();}
    else if (b.dataset.listen) {
      if (task.sentence) {
        if (speak(task.sentence)) {
          helped = listened = true; api.touch();
          api.say('Listen to the ticket, then pick the picture. This is a practice stop.');
        }
      } else readWord(b.dataset.listen === 'pair');
    }
  });
  // A level can be mounted behind the start screen. Pause everything there.
  ride.lock(locked);
  draw();
  return {
    lock(on) {
      locked = host.inert = on; ride.lock(on);
      if (on) voice.stop(); else startPrompt();
    },
    soundChanged() {if (!api.sound.on) voice.stop(); refreshVoice();},
    key(e) {
      if (blocked() || e.repeat) return false;
      let key = e.key.toLowerCase();
      if (key === '1' || key === '2') key = task.choices[Number(key)-1];
      if (task.choices.includes(key)) {
        if (!task.sentence) buttons().find(b=>b.dataset.choice===key).focus({preventScroll:true});
        choose(key);
      }
      else if (key === 'escape' && selected) choose(selected);
      else if (key === 'enter' && selected && (!e.target.closest('button') || e.target.closest('.ww-choice'))) submit(selected);
      else return false;
      return true;
    },
    destroy() {disposed = true; ride.destroy(); voice.stop();}
  };
}

export function launchQuest(container,quest,callbacks) {
  const history = practice();
  const voice = recordedVoice('voices/word-winch.mp3',lines);
  return launchShell(container,quest,callbacks,{
    id:'word-winch', title:'Word <span>Winch</span>', accent:'#6ae5d1',
    hudImage:'assets/covers/word-winch.webp', markIcon:book, levelWord:'Stop', placeWord:'Ride',
    intro:{title:'Light the Lantern Line'},
    chapters:[{name:'Lantern Line',skill:'Word building',make:history.make,
      blurb:'Dot is off to the fair. Help Leo wind the cable car across the valley and light five lanterns!'}],
    chapterDone:'Dot made it to the fair. All five lanterns are shining!',
    rules:()=>[
      [speaker,'Use the picture or listen. Swap one letter and press <b>Lift</b>.'],
      [book,'After two words, read Dot’s ticket and choose a picture.']
    ],
    crownRule:'Solve a stop on your own for 10 XP. Hint and Read to me let you practice instead.',
    guide:'<span><kbd>1</kbd> <kbd>2</kbd> or a letter to choose</span><span><kbd>Enter</kbd> Lift</span><span><kbd>Esc</kbd> Undo</span>',
    mount:(host,level,api)=>mount(host,level,api,history,voice)
  });
}
