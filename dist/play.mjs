import {feedback, stopNarration, welcome} from './narration.mjs';
import {lesson} from './lesson.mjs';
import {makeRound} from './questions.mjs';

const models = {
  crowns: ({left,right}) => crownGroup(left)+'<b>+</b>'+crownGroup(right),
  takeaway: ({left,right}) => crownGroup(left)+crownGroup(right,true),
  array: ({left,right}) => '<div class="play-banners" style="--cols:'+right+'">'+'<span>⚑</span>'.repeat(left*right)+'</div>',
  fraction: ({left,right}) => '<div class="play-fraction">'+'<i class="filled"></i>'.repeat(left)+'<i></i>'.repeat(right-left)+'</div>'
};
function crownGroup(n, crossed=false) {
  return '<span class="play-crowns'+(crossed?' crossed':'')+'">'+'<span>♛</span>'.repeat(n)+'</span>';
}
function modelView(q) {
  if(!q.model || !models[q.model.kind]) return '';
  const {kind,left,right}=q.model;
  const labels={crowns:left+' crowns plus '+right+' more',takeaway:(left+right)+' crowns, '+right+' crossed out',array:left+' rows of '+right+' flags',fraction:left+' of '+right+' equal parts shaded'};
  return '<div class="play-model" role="img" aria-label="'+labels[kind]+'">'+models[kind](q.model)+'</div>';
}
const crown='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m2 7 6 4 4-8 4 8 6-4-3 12H5Zm4 14h12" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>';
const objectives = {
  'crown-count':'Collect the royal crowns.',
  'castle-climb':'Reach the highest tower.',
  'treasure-trail':'Recover the lost treasure.',
  'ratio-rush':'Cross the royal river.',
  'equation-forge':'Light the royal forge.',
  'function-summit':'Reach the crystal summit.'
};
export function launchQuest(container,quest,{onExit,onComplete}) {
  let round, answers, step, showingResults=false, pendingExit=null;
  const roots=()=>container.querySelector('.play-screen');
  function reset() {
    round=makeRound(quest.id);
    answers=[];
    step=0;
    showingResults=false;
    pendingExit=null;
    render();
  }
  function score() {
    return answers.reduce((sum,value,index)=>sum+Number(value===round[index].answer),0);
  }
  function trail() {
    return '<ol class="play-trail" aria-label="Quest progress">'+round.map((q,i)=>{
      const state=i<answers.length?(answers[i]===q.answer?'won':'done'):i===step?'current':'pending';
      return '<li class="'+state+'" aria-label="Challenge '+(i+1)+', '+({won:'correct',done:'answered',current:'current',pending:'upcoming'})[state]+'">'+(state==='won'?'✓':i+1)+'</li>';
    }).join('')+'</ol>';
  }
  function scene() {
    const cover = ['treasure-trail','ratio-rush','function-summit'].includes(quest.id) ? 'assets/covers/'+quest.id+'.webp' : quest.mascot;
    return '<aside class="play-scene"><img src="'+cover+'" alt=""><div class="play-scene-caption"><small>'+quest.area+' · Grades '+quest.grades+'</small><h1>'+quest.title+'</h1><p>'+objectives[quest.id]+'</p></div></aside>';
  }
  function task() {
    const q=round[step], answered=answers.length>step, correct=answers[step]===q.answer;
    const choices=q.choices.map((v,i)=>{
      const status=answered?(v===q.answer?' right':v===answers[step]?' wrong':''):'';
      const marker=answered?(v===q.answer?'✓':v===answers[step]?'×':''):'';
      return '<button class="play-choice'+status+'" data-choice="'+i+'" '+(answered?'disabled':'')+'><small aria-hidden="true">'+String.fromCharCode(65+i)+'</small><b>'+v+'</b><span aria-hidden="true">'+marker+'</span></button>';
    }).join('');
    const feedback=answered?'<div class="play-feedback '+(correct?'positive':'')+'" tabindex="-1"><strong>'+(correct?'Correct! +10 XP':'The answer is '+q.answer+'.')+'</strong><p>'+q.explanation+'</p>'+lesson(q.model)+'</div><button class="button gold play-next" data-act="next">'+(step===4?'See results':'Next challenge')+'</button>':'';
    return '<div class="play-status"><span>Challenge '+(step+1)+' of 5</span><span class="play-points">'+crown+' '+score()*10+' XP</span></div>'+trail()+'<h2 class="play-prompt" tabindex="-1">'+q.prompt+'</h2>'+(q.visual?'<div class="play-formula">'+q.visual+'</div>':'')+modelView(q)+'<div class="play-choices" aria-label="Answer choices">'+choices+'</div>'+feedback;
  }
  function result() {
    return '<div class="play-results"><span class="play-trophy">'+crown+'</span><h2 tabindex="-1">Quest complete!</h2><p>'+quest.title+'</p>'+trail()+'<div class="play-reward"><div><strong>'+score()+' / 5</strong><span>Correct answers</span></div><div><strong>'+score()*10+' XP</strong><span>Earned this round</span></div></div><button class="button gold" data-act="replay">Play again</button><button class="play-quiet" data-act="exit">Game library</button></div>';
  }
  function render(focus=true) {
    container.innerHTML='<section class="play-screen" style="--quest-color:'+quest.color+'"><div class="play-top"><button class="play-quiet" data-act="exit">Game library</button><span>'+quest.topic+'</span></div><div class="play-board">'+scene()+'<section class="play-panel">'+(showingResults?result():task())+'</section></div></section>';
    roots().addEventListener('click',onClick);
    if(focus) (container.querySelector('.play-feedback')||container.querySelector('.play-panel h2')).focus({preventScroll:true});
  }
  function requestExit(callback=onExit) {
    if(!answers.length || answers.length===round.length){callback();return;}
    if(pendingExit) return;
    stopNarration();
    pendingExit=callback;
    const dialog=document.createElement('dialog');
    dialog.className='play-leave';
    dialog.setAttribute('aria-labelledby','leave-heading');
    dialog.innerHTML='<h2 id="leave-heading">Leave this quest?</h2><p>Finish all five challenges to save this round’s XP and score.</p><div><button class="button gold" data-stay>Keep playing</button><button class="play-quiet" data-leave>Leave quest</button></div>';
    container.append(dialog);
    dialog.querySelector('[data-stay]').onclick=()=>dialog.close();
    dialog.querySelector('[data-leave]').onclick=()=>dialog.close('leave');
    dialog.addEventListener('close',()=>{
      const next=pendingExit;
      pendingExit=null;
      dialog.remove();
      if(dialog.returnValue==='leave')next();
    },{once:true});
    dialog.showModal();
  }
  function onClick(event) {
    const button=event.target.closest('button');
    if(!button || button.disabled || pendingExit) return;
    if(button.hasAttribute('data-choice') && step===answers.length) {
      answers.push(round[step].choices[Number(button.dataset.choice)]);
      if(answers.length===round.length) onComplete(score());
      else feedback(answers[step]===round[step].answer?'clear':'retry');
      render();
      return;
    }
    switch(button.dataset.act) {
      case 'next':
        if(step===round.length-1) showingResults=true;
        else {stopNarration(); step++;}
        render();
        break;
      case 'replay': stopNarration(); reset(); welcome(); break;
      case 'exit': requestExit(); break;
    }
  }
  reset();
  return {requestExit};
}
