import {shuffle,gloss} from './queue.js';
import {meaning} from './vocab-language.js';

// A short try-before-you-sign-in round. It is deliberately separate from the
// real study flow: nothing here reads or writes storage, sessions or accounts.
const tokens=text=>text.split(/[;/]/).map(part=>part.trim().toLowerCase()).filter(Boolean);

// Five words from the first chapter, each with three distractors whose meanings
// share no alternative with the answer or with each other.
export function sampleQuestions(book,rng=Math.random,count=5){
 const unit=book?.units?.[0];if(!unit)return [];
 const pool=unit.vocab.filter(card=>(card.difficulty||'standard')==='standard');
 const questions=[];
 for(const card of shuffle(pool,rng)){
  const used=new Set(tokens(card.en)),choices=[card];
  for(const other of shuffle(pool,rng)){
   if(other.id===card.id||other.ko===card.ko||tokens(other.en).some(token=>used.has(token)))continue;
   tokens(other.en).forEach(token=>used.add(token));choices.push(other);
   if(choices.length===4)break;
  }
  if(choices.length===4)questions.push({card,choices:shuffle(choices,rng)});
  if(questions.length===count)break;
 }
 return questions;
}

export function mountSampleQuiz(app,esc,{loadBook,language=()=>'en'}){
 const root=document.createElement('section');root.className='panel sample-quiz';app.append(root);
 let questions=[],index=0,score=0;
 const intro=(note='')=>{
  root.innerHTML=`<h2>Try five sample words</h2><p>No account is needed, and nothing is saved.</p>${note?`<p class="error" role="status">${esc(note)}</p>`:''}<button type="button" class="secondary" data-sample-start>Start the sample</button>`;
  root.querySelector('[data-sample-start]').onclick=start;
 };
 async function start(){
  root.querySelector('[data-sample-start]').disabled=true;
  try{questions=sampleQuestions(await loadBook());}catch{questions=[];}
  if(!root.isConnected)return;
  if(!questions.length){intro('Could not load some books. Check your connection and try again.');return;}
  index=0;score=0;ask();
 }
 function ask(){
  const {card,choices}=questions[index],lang=language();
  root.innerHTML=`<p class="eyebrow"><span>Sample</span> · ${index+1} / ${questions.length}</p><div class="flashcard"><span lang="ko">${esc(card.ko)}</span></div><div class="choices sample-choices">${choices.map(choice=>`<button type="button" class="secondary" data-sample-choice="${esc(choice.id)}" lang="${esc(lang)}" data-vocab-localized>${esc(gloss(meaning(choice,lang)))}</button>`).join('')}</div><div data-sample-feedback role="status"></div>`;
  root.querySelectorAll('[data-sample-choice]').forEach(button=>button.onclick=()=>{
   const correct=button.dataset.sampleChoice===card.id;score+=Number(correct);
   root.querySelectorAll('[data-sample-choice]').forEach(other=>{
    other.disabled=true;
    if(other.dataset.sampleChoice===card.id)other.classList.add('answer-correct');
    else if(other===button)other.classList.add('answer-wrong');
   });
   const last=index===questions.length-1;
   root.querySelector('[data-sample-feedback]').innerHTML=`<div class="feedback ${correct?'':'bad'}"><strong>${correct?'Correct ✓':'Not quite.'}</strong></div><button type="button" data-sample-next>${last?'See your result':'Continue →'}</button>`;
   const next=root.querySelector('[data-sample-next]');
   next.onclick=()=>{index++;if(last)finish();else ask();};next.focus();
  });
 }
 function finish(){
  root.innerHTML=`<h2><strong>${score} / ${questions.length}</strong> <span>in the sample</span></h2><p>Sign in above to study all twelve books and keep your progress.</p><button type="button" class="secondary" data-sample-start>Try the sample again</button>`;
  root.querySelector('[data-sample-start]').onclick=start;
 }
 intro();
}
