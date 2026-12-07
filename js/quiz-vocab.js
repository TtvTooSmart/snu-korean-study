import {acceptedVocabularyAnswer,vocabularyPrompt} from './vocab-answers.js';
import {meaningsOverlap,distinctMeanings} from './vocab-ambiguity.js';
import {vocabularyImage} from './vocabulary-images.js';
import {matches,shuffle,gloss} from './queue.js';
import {meaning,hasMeaning,studyLanguages,directionLabel,choicePrompt,translationFallback} from './vocab-language.js';
export {matches};
const unit=(c,esc)=>c.subchapter?.startsWith('Review ')?esc(c.subchapter):'Unit '+esc(c.unit);

// Saved choices are English strings, so each value needs one shared representative.
// Resolve within this book and difficulty before checking or displaying translations.
const choicePool=(card,pool)=>pool.filter(v=>v.book===card.book&&
 (v.difficulty||'standard')===(card.difficulty||'standard'));
function byEnglish(card,pool){
 const map=new Map(choicePool(card,pool).map(v=>[v.en,v]));
 map.set(card.en,card); // The current card always owns its own answer's translation.
 return map;
}

export function vocabView(c,direction,typed,esc,language='en'){
 const reverse=direction==='en'||direction==='mixed'&&Math.random()<.5;
 const lang=hasMeaning(c,language)?language:'en';
 const front=vocabularyPrompt(c,reverse,lang),answer=reverse?c.ko:meaning(c,lang);
 const tag=typed?'div':'button',attributes=typed?'':' id="flip" aria-label="Flip flashcard"';
 return {answer,acceptedAnswer:acceptedVocabularyAnswer(c,reverse,lang),html:`${lang!==language?translationFallback:''}<p class="eyebrow" data-vocab-localized>${directionLabel(reverse,lang)} · ${unit(c,esc)}</p><div class="vocab-question">${vocabularyImage(c,esc,{concealAnswer:true})}<${tag} class="flashcard"${attributes}><span lang="${reverse?lang:'ko'}">${esc(gloss(front))}</span><small>${typed?esc(directionLabel(reverse,lang)):'Click or press Space to reveal'}</small></${tag}></div><div id="reveal" hidden><h2 lang="${reverse?'ko':lang}">${esc(gloss(answer))}</h2><p lang="ko">${esc(c.example||'')}</p></div>${typed?'<form id="answer-form"><label>Your answer<input id="answer" autocomplete="off" required></label><button>Check answer</button></form>':'<div id="mark" hidden class="actions"><button id="miss" class="danger">Missed ✗ <small>J / ←</small></button><button id="got">Got it ✓ <small>K / →</small></button></div>'}`};
}

// Keep canonical values for grading and saved sessions. Reject overlapping meanings
// in EVERY supported language, so changing language never creates two right answers.
export function buildChoices(card,pool,direction,rng=Math.random){
 const reverse=direction==='en',key=reverse?'ko':'en';
 const scoped=reverse?choicePool(card,pool):[...byEnglish(card,pool).values()];
 const candidates=shuffle(scoped.filter(candidate=>candidate.id!==card.id&&candidate.ko!==card.ko),rng);
 const selected=[card];
 for(const candidate of candidates){
  if(selected.some(other=>studyLanguages.some(language=>meaningsOverlap(other,candidate,language,direction))))continue;
  selected.push(candidate);
  if(selected.length===4)break;
 }
 return selected.length===4?shuffle(selected.map(candidate=>candidate[key]),rng):null;
}

export function vocabChoiceView(c,direction,choices,esc,language='en',pool=[c]){
 const reverse=direction==='en',answer=reverse?c.ko:c.en;
 const meanings=byEnglish(c,pool);
 const cards=reverse?choices.map(value=>value===c.ko?c:choicePool(c,pool).find(card=>card.ko===value)):choices.map(value=>meanings.get(value));
 if(choices.length!==4||new Set(choices).size!==4||!choices.includes(answer)||cards.some(card=>!card)||!studyLanguages.every(lang=>distinctMeanings(cards,lang,direction))){
  return {...vocabView(c,direction,true,esc,language),choiceFallback:true};
 }
 // Missing translations use a whole-question fallback; unsafe saved options use recall.
 const lang=cards.every(v=>hasMeaning(v,language))?language:'en';
 const label=value=>reverse?value:meaning(meanings.get(value)||{en:value},lang);
 return {answer,html:`${lang!==language?translationFallback:''}<p class="eyebrow" data-vocab-localized>${directionLabel(reverse,lang)} · ${unit(c,esc)}</p><div class="vocab-question">${vocabularyImage(c,esc,{concealAnswer:true})}<div class="flashcard"><span lang="${reverse?lang:'ko'}">${esc(gloss(vocabularyPrompt(c,reverse,lang)))}</span><small data-vocab-localized>${choicePrompt(reverse,lang)}</small></div></div><form id="answer-form"><div class="choices">${choices.map((a,i)=>`<label><input type="radio" name="choice" value="${esc(a)}" required><span lang="${reverse?'ko':lang}"><small>${i+1}</small> ${esc(gloss(label(a)))}</span></label>`).join('')}</div><button>Check answer</button></form><div id="reveal" hidden><h2 lang="${reverse?'ko':lang}">${esc(gloss(reverse?c.ko:meaning(c,lang)))}</h2><p lang="ko">${esc(c.example||'')}</p></div>`};
}
