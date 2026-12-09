import {initVocabularyImages,setVocabularyImagesHidden} from './vocabulary-images.js';
import {celebrateStreak,clearCelebration} from './streak-celebration.js';
import {studyRoute} from './study-access.js';
import {meaning} from './vocab-language.js';
import {updateAutumnLeaves} from './autumn-leaves.js';
import {updateSeoulScene} from './seoul-scene.js';
import {initMobileMenu} from './mobile-menu.js';
import {adminDashboard} from './admin-dashboard.js';
import {initAccounts,accountView,isSignedIn,canManageData,requireAdmin} from './account.js';
import {homeView} from './home-view.js';
import {createLearnSession,localizeLearnQuestion,refreshLearnContent} from './learn-session.js';
import {learnPickerView} from './learn-view.js';
import {mountLearnSession} from './learn-controller.js';
import {reviewSelection,reviewView} from './review-view.js';
import {studyProgress} from './progress.js';
import {inSelectedUnits} from './vocab-sources.js';
import {sourceNote} from './vocab-sources.js';
import {initLanguage,currentLanguage} from './i18n.js';
import {atLevel,levelDeck} from './vocab-levels.js';
import {get,save,record,flag,notice,dueCards} from './storage.js';
import {initBookNotice} from './book-notice.js';
import {notify,confirmAction} from './dialogs.js';
import {mountSampleQuiz} from './sample-quiz.js';
import {createQuizSession,gradeQuiz,continueQuiz} from './quiz-session.js';
import {load,importBooks,csv,backup,loadRegistry,loadBooks,booksWithStats} from './data-loader.js';
import {shuffle,again,matches,gloss} from './queue.js';
import {vocabView,vocabChoiceView,buildChoices} from './quiz-vocab.js';
import {grammarView,questionText} from './quiz-grammar.js';
const $=s=>document.querySelector(s),app=$('#app');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let packaged=new Set(),loadError='',routeSeq=0,focusLevel=false;
const levelOf=id=>id.replace(/[ab]$/i,'');
let data,selected=new Set(['3b']),units=new Set(),session=get().session,activeKey=null,vocabLevel='standard',bookLevel='3';
function warning(){$('#warning').textContent=[notice(),loadError].filter(Boolean).join(' ');}document.addEventListener('storage-warning',warning);
function theme(){
 const t=get().settings.theme;
 document.documentElement.dataset.theme=t;
 setVocabularyImagesHidden(get().settings.images!=='on');
 updateAutumnLeaves(t);
 updateSeoulScene(t);
 if($('[name=theme]'))$('[name=theme]').value=t;
}
function renderProgress(){
 if(!data)return;
 if(!isSignedIn()){$('#study-progress').hidden=true;return;}
 const inQuiz=location.hash==='#quiz'&&session;
 const books=inQuiz?new Set(session.options.books||session.deck.map(c=>c.book)):selected;
 const scope=inQuiz?new Set(session.options.units||[]):units;
 const vs=vocab().filter(c=>inSelectedUnits(c,scope));
 const gs=grammar().filter(c=>!scope.size||scope.has(`${c.book}:${c.unit}`));
 const rows=studyProgress(vs,gs,books,get().stats,get().settings.streak);
 const caption=scope.size?[...scope].map(key=>{const [book,unit]=key.split(':');return `${esc(book.toUpperCase())} · <span>Chapter</span> ${esc(unit)}`;}).join(' / '):'<span>All chapters</span>';
 $('#study-progress').innerHTML=`<p class="progress-scope"><span>Book mastery</span> · ${scope.size?'':(books.size?[...books].map(b=>esc(b.toUpperCase())).join(', '):'<span>No book selected</span>')+' · '}${caption}</p><div class="progress-grid">${rows.map(r=>`<div class="progress-card"><div class="progress-heading"><span id="progress-${r.key}">${r.label}</span><strong>${r.percent}%</strong></div><progress value="${r.mastered}" max="${r.total||1}" aria-labelledby="progress-${r.key}"></progress><small>${r.mastered} / ${r.total} <span>${r.key==='grammar'?'questions mastered':'words mastered'}</span></small></div>`).join('')}</div>`;
}
function persist(){get().session=session;save();}
// Flattening 8,000+ cards on every render is wasteful; rebuild only when the
// library object itself is replaced (initial load or an import).
let flat={data:null};
function cards(){
 if(flat.data!==data)flat={data,
  vocab:Object.entries(data.books).flatMap(([book,b])=>b.units.flatMap(u=>u.vocab.map(v=>({...v,book,unit:u.unit})))),
  grammar:Object.entries(data.books).flatMap(([book,b])=>b.units.flatMap(u=>u.grammar.flatMap(g=>g.questions.map(q=>({...q,book,unit:u.unit,pattern:g.pattern,meaning:g.meaning,patternId:g.id})))))};
 return flat;
}
function vocab(){return cards().vocab;}
function grammar(){return cards().grammar;}
// The chosen books, chapters, level and difficulty are remembered per account
// on this device, so a reload returns to the same shelf.
function loadSelection(){
 const s=get().selection;if(!s||!data)return;
 // Books load on demand, so validate against the registry, not what is loaded.
 const known=new Set(data.registry.filter(b=>b.available).map(b=>b.id));
 const books=(Array.isArray(s.books)?s.books:[]).filter(id=>known.has(id));if(!books.length)return;
 selected=new Set(books);
 units=new Set((Array.isArray(s.units)?s.units:[]).filter(u=>typeof u==='string'&&selected.has(u.split(':')[0])));
 vocabLevel=s.vocabLevel==='hard'?'hard':'standard';
 const levels=data.registry.map(b=>levelOf(b.id));
 bookLevel=levels.includes(s.bookLevel)?s.bookLevel:levelOf(books[0]);
 selected=new Set(books.filter(id=>levelOf(id)===bookLevel));
 if(!selected.size)selected=new Set([books[0]]);
 bookLevel=levelOf([...selected][0]);
 units=new Set([...units].filter(key=>selected.has(key.split(':')[0])));
}
function saveSelection(){
 if(!isSignedIn())return;
 const next={books:[...selected],units:[...units],bookLevel,vocabLevel};
 if(JSON.stringify(get().selection)===JSON.stringify(next))return;
 get().selection=next;save();
}
function eligible(c){return selected.has(c.book)&&(!units.size||units.has(`${c.book}:${c.unit}`));}
function banner(){return [...selected].some(id=>data.books[id]?.placeholder)?'<p class="banner">PLACEHOLDER sample data — replace with your own textbook content.</p>':'';}
function home(chaptersOpen=false){
 if(!isSignedIn()){route();return;}
 activeKey=null;saveSelection();
 // Preserve unsubmitted practice choices while changing chapter/book checkboxes.
 const focusedUnit=document.activeElement?.dataset?.unit;
 const choices=Object.fromEntries(['direction','mode','length','pattern'].map(id=>[id,$('#'+id)?.value]));
 const optionsOpen=!!$('.practice-options')?.open;
 const stats=get().stats;
 const due=dueCards(vocab().filter(eligible),stats,Date.now(),Infinity);
 app.innerHTML=homeView({data,selected,units,bookLevel,stats,dueCount:due.length,streak:get().settings.streak,vocab:vocab(),grammar:grammar(),session,banner:banner(),chaptersOpen,optionsOpen,esc});
 app.querySelectorAll('[data-level]').forEach(x=>x.onclick=()=>{if(x.dataset.level===bookLevel)return;bookLevel=x.dataset.level;focusLevel=true;
  // Choosing a level means studying it: if nothing from it is selected yet, start with its first book.
  const inLevel=data.registry.filter(b=>b.available&&levelOf(b.id)===bookLevel).map(b=>b.id);
  if(inLevel.length&&!inLevel.some(id=>selected.has(id))){selected=new Set([inLevel[0]]);units=new Set();}
  route();});
 if(focusLevel){focusLevel=false;app.querySelector('[data-level][aria-pressed="true"]')?.focus();}
 $('#level').value=vocabLevel;
 $('#level').onchange=()=>{vocabLevel=$('#level').value;saveSelection();updateLevelCount();};
 $('#direction').value=choices.direction||get().settings.direction;
 $('#mode').value=choices.mode||get().settings.mode;
 if(choices.length)$('#length').value=choices.length;
 if(choices.pattern&&[...$('#pattern').options].some(o=>o.value===choices.pattern))$('#pattern').value=choices.pattern;
 const changeBook=(id,checked)=>{checked?selected.add(id):selected.delete(id);units=new Set([...units].filter(u=>selected.has(u.split(':')[0])));home();};
 app.querySelectorAll('[data-book]').forEach(x=>x.onchange=()=>changeBook(x.dataset.book,x.checked));
 app.querySelectorAll('[data-remove-book]').forEach(x=>x.onclick=()=>changeBook(x.dataset.removeBook,false));
 app.querySelectorAll('[data-unit]').forEach(x=>x.onchange=()=>{x.checked?units.add(x.dataset.unit):units.delete(x.dataset.unit);home(true);});
 $('#all-chapters').onclick=()=>{units.clear();home(true);};
 if($('#resume'))$('#resume').onclick=()=>{location.hash='quiz';renderQuiz();};
 const start=(type,weak=false,chapter=null)=>{
  const books=chapter?new Set([chapter.split(':')[0]]):selected;
  const scope=chapter?new Set([chapter]):units;
  let deck;
  if(type==='vocab')deck=levelDeck(vocab(),{books,units:scope,level:vocabLevel,stats,weak,includeFlaggedOutsideUnits:!scope.size});
  else {
   // A chapter shortcut always includes all its grammar patterns.
   const pattern=chapter?'':$('#pattern').value;
   deck=shuffle(grammar().filter(c=>books.has(c.book)&&(!scope.size||scope.has(`${c.book}:${c.unit}`))&&(!pattern||c.patternId===pattern)));
   if($('#length').value!=='all')deck=deck.slice(0,Number($('#length').value));
  }
  if(chapter){selected=books;units=scope;}
  begin(type,deck,{direction:$('#direction').value,mode:$('#mode').value,level:vocabLevel,books:[...books],units:[...scope]},!weak);
 };
 $('#learn').onclick=()=>{location.hash='learn';};$('#review').onclick=()=>{location.hash='review';};$('#vocab').onclick=()=>start('vocab');$('#weak').onclick=()=>start('vocab',true);$('#grammar').onclick=()=>start('grammar');
 // Due review stays within the selected books and chapters.
 const reviewDue=()=>{const cards=dueCards(vocab().filter(eligible),get().stats);begin('vocab',cards,{review:true,due:true,direction:$('#direction').value,mode:$('#mode').value,level:'standard',books:[...new Set(cards.map(card=>card.book))],units:[]});};
 $('#due').onclick=reviewDue;if($('#due-primary'))$('#due-primary').onclick=reviewDue;if($('#learn-primary'))$('#learn-primary').onclick=()=>{location.hash='learn';};
 app.querySelectorAll('[data-chapter]').forEach(x=>x.onclick=()=>x.dataset.practice==='learn'?startLearning(x.dataset.chapter):start(x.dataset.practice,false,x.dataset.chapter));
 updateLevelCount();renderProgress();
 if(focusedUnit)[...app.querySelectorAll('[data-unit]')].find(x=>x.dataset.unit===focusedUnit)?.focus();
}
// Learn is chapter-scoped and reuses account statistics without recording views.
function reviewFolder(preferred=''){
 activeKey=null;const ownerState=get();
 const scope=reviewSelection(vocab(),get().stats,preferred||[...selected][0]);
 app.innerHTML=reviewView(vocab(),get().stats,esc,currentLanguage(),scope.book);
 if($('#review-book'))$('#review-book').onchange=()=>{reviewFolder($('#review-book').value);$('#review-book')?.focus();};
 app.querySelectorAll('[data-remove-review]').forEach(button=>button.onclick=()=>{
  if(!isSignedIn()||get()!==ownerState)return;
  if(get().stats[button.dataset.removeReview]?.flagged)flag(button.dataset.removeReview);
  reviewFolder(scope.book);
 });
 $('#practice-review').onclick=()=>{
  if(!isSignedIn()||get()!==ownerState)return;
  const cards=reviewSelection(vocab(),get().stats,scope.book).cards;
  if(!cards.length){reviewFolder(scope.book);return;}
  begin('vocab',cards,{review:true,direction:get().settings.direction,mode:get().settings.mode,level:'standard',books:[scope.book],units:[]});
 };
}
function chapterLearnDeck(key){
 const [book,unit]=key.split(':');
 return levelDeck(vocab(),{books:new Set([book]),units:new Set([key]),level:vocabLevel,stats:get().stats,includeFlaggedOutsideUnits:false})
  .map(card=>({...card,unit:Number(unit)}));
}
function learningPicker(){
 activeKey=null;
 const chapters=[...selected].flatMap(book=>(data.books[book]?.units||[]).filter(unit=>!units.size||units.has(`${book}:${unit.unit}`)).map(unit=>{
  const key=`${book}:${unit.unit}`,count=chapterLearnDeck(key).length;
  return {key,book,unit:unit.unit,title:unit.title,count,sets:Math.ceil(count/3)};
 }));
 app.innerHTML=learnPickerView(chapters,esc)+`<p><span>Vocabulary difficulty</span>: <span>${vocabLevel==='hard'?'Hard':'Easy'}</span></p>`;
 app.querySelectorAll('[data-learn-chapter]').forEach(button=>button.onclick=()=>startLearning(button.dataset.learnChapter));
}
function startLearning(key){
 if(!isSignedIn()){route();return;}
 const [book,unit]=key.split(':'),chapter=data.books[book]?.units.find(u=>u.unit===Number(unit));
 const deck=chapter?chapterLearnDeck(key):[];
 if(!deck.length){notify('No words match this selection. Choose another chapter or difficulty.');return;}
 selected=new Set([book]);units=new Set([key]);bookLevel=levelOf(book);saveSelection();
 session=createLearnSession(deck,{books:[book],units:[key],level:vocabLevel,chapterTitle:chapter.title},get().settings);
 persist();location.hash='quiz';renderQuiz();
}
function renderLearning(){
 session=refreshLearnContent(session,vocab(),currentLanguage());
 const ownerState=get();
 const commit=(next,result=null)=>{
  if(!isSignedIn()||get()!==ownerState)return;
  clearCelebration();session=next;get().session=session;
  if(result)record(result.id,result.correct);else save();
  renderQuiz();
  if(result?.correct)celebrateStreak(session.answerStreak,currentLanguage());
 };
 activeKey=mountLearnSession({tapToGrade:get().settings.tap!=='off',app,session,esc,language:currentLanguage(),commit,stats:get().stats,toggleReview:id=>{if(!isSignedIn()||get()!==ownerState)return;flag(id);return !!get().stats[id]?.flagged;},
  restart:()=>commit(createLearnSession(session.deck,session.options,get().settings)),
  choose:()=>{selected=new Set(session.options.books);units.clear();bookLevel=levelOf([...selected][0]);vocabLevel=session.options.level||'standard';location.hash='learn';}
 });
}
function updateLevelCount(){const n=levelDeck(vocab(),{books:selected,units,level:vocabLevel,stats:get().stats,includeFlaggedOutsideUnits:!units.size}).length;$('#level-description').textContent=`${n} words · ${vocabLevel==='hard'?([...selected].includes('5b')?'Additional vocabulary: 5B uses its listening, reading, speaking and writing glossaries; other books use student-book and workbook footnotes.':'Extra Korean–English footnotes from the student book and workbook, including workbook reviews.'):([...selected].includes('5b')?'Core vocabulary: 5B uses its topic-vocabulary lists; other books use each subchapter’s opening vocabulary box.':'Only the bottom vocabulary box on each subchapter’s opening page.')}`;}
function begin(type,deck,options={},random=true){if(!isSignedIn()){route();return;}if(!deck.length){notify('No cards match. Choose a book/unit with content, or practise some words before using Weak words.');return;}session=createQuizSession(type,deck,options,get().settings,random);persist();location.hash='quiz';renderQuiz();}
function renderQuiz(){document.body.dataset.studyScreen=session?.type==='learn'?(session.phase==='learn'?'learn-cards':session.phase==='practice'?'learn-practice':'learn-summary'):'quiz';if(!isSignedIn()){route();return;}renderProgress();if(!session){location.hash='home';return;}if(session.type==='learn'){renderLearning();return;}if(!session.queue.length){summary();return;}const s=session,ownerState=get(),savedCard=s.deck.find(c=>c.id===s.queue[0]),pool=s.type==='vocab'?vocab():grammar(),c=pool.find(v=>v.id===savedCard.id&&(s.type==='vocab'?v.ko===savedCard.ko&&v.en===savedCard.en:!s.answered&&v.answer===savedCard.answer))||savedCard;let typed=s.options.mode==='typed';let mcq=s.type==='vocab'&&s.options.mode==='mcq';let view;if(s.type==='vocab'){s.cardDirection ||= s.options.direction==='mixed'?(Math.random()<.5?'ko':'en'):s.options.direction;if(mcq){s.choices ||= buildChoices(c,vocab().filter(v=>v.book===c.book&&atLevel(v,s.options.review?(c.difficulty||'standard'):s.options.level)),s.cardDirection);if(!s.choices){mcq=false;typed=true;}}view=mcq?vocabChoiceView(c,s.cardDirection,s.choices,esc,currentLanguage(),pool):vocabView(c,s.cardDirection,typed,esc,currentLanguage());if(view.choiceFallback){mcq=false;typed=true;}if(s.options.mode==='mcq'&&!mcq)view.html='<p class="banner">Not enough distinct answers for four choices. Type the answer for this card.</p>'+view.html;if(!s.answer)s.answer=view.answer;}const done=s.deck.length-s.queue.length;
app.innerHTML=`<a class="study-back" href="#home">← Pause & return home</a><div class="panel study-panel">${data.books[c.book]?.placeholder?'<p class="banner">Placeholder sample</p>':''}<p class="eyebrow">${s.options.due?'<span>Due for review</span> · ':s.options.review?'<span>Saved vocabulary</span> · ':''}${esc(c.book.toUpperCase())} · ${s.type==='vocab'?`${(s.options.review?c.difficulty:s.options.level)==='hard'?'Hard':'Standard'} vocabulary`:'Grammar'} practice</p>${s.type==='vocab'?`<details class="study-source"><summary>Source</summary><p class="source-note">${sourceNote(c,esc)}</p></details>`:''}<div class="stats"><span>Correct <b id="live-correct">${s.correct}</b></span><span>Missed <b id="live-wrong">${s.wrong}</b></span><span>Remaining <b>${s.queue.length}</b></span></div><p class="quiz-completion"><strong><span>This quiz</span>: ${Math.round(done/s.deck.length*100)}%</strong> · ${done} / ${s.deck.length} <span>completed</span></p><progress value="${done}" max="${s.deck.length}" aria-label="Cards completed"></progress><small class="muted study-mastery-note">Quiz completion and book mastery measure different things.</small>${s.type==='vocab'?view.html:grammarView(c,esc)}${s.type==='vocab'?`<button id="flag" type="button" class="secondary ${get().stats[c.id]?.flagged?'flagged':''}" aria-pressed="${!!get().stats[c.id]?.flagged}" title="Save this vocab for review">${get().stats[c.id]?.flagged?'★ Saved for review':'★ Practise this again'}</button>`:''}<div id="feedback" role="status"></div></div><small class="study-keyboard-hint">Enter: submit / next · 1–4: choose · Space: flip · J / ←: missed · K / →: got it</small>`;
// Share one action row while keeping the flag available before and after grading.
if(s.type==='vocab'){
 const flagButton=$('#flag'),form=$('#answer-form'),primary=form?.querySelector('button')||$('#mark');
 const actions=document.createElement('div');actions.className='quiz-actions';
 primary.before(actions);actions.append(primary,flagButton);
}
// Keep mixed direction stable when restoring a paused card.
if(s.type==='vocab'&&s.answer!==view.answer){s.answer=view.answer;}persist();
const flip=()=>{if(s.answered||typed||mcq)return;s.flipped=true;$('#flip').classList.add('flipped');$('#reveal').hidden=false;$('#mark').hidden=false;persist();};
const answer=value=>{if(s.answered||!isSignedIn()||get()!==ownerState)return;clearCelebration();const correct=typeof value==='boolean'?value:mcq?value===s.answer:matches(value,s.type==='vocab'?view.acceptedAnswer||s.answer:c.answer);const graded=gradeQuiz(s,correct,value);if(!graded.record)return;Object.assign(s,graded.session);record(c.id,correct);persist();renderProgress();feedback();if(correct)celebrateStreak(s.answerStreak,currentLanguage());};
function feedback(){if(mcq||s.type==='grammar'){const right=s.type==='grammar'?c.answer:s.answer;app.querySelectorAll('input[name=choice]').forEach(x=>{x.checked=x.value===s.submitted;x.nextElementSibling.classList.toggle('answer-correct',x.value===right);x.nextElementSibling.classList.toggle('answer-wrong',x.checked&&!s.result);});}$("#live-correct").textContent=s.correct;$("#live-wrong").textContent=s.wrong;app.querySelectorAll('#answer-form input,#answer-form button:not(#flag),#got,#miss,#flip').forEach(x=>x.disabled=true);
// Continue replaces the spent Check button, and a graded choice list already
// marks the answer, so neither is repeated below it.
app.querySelectorAll('#answer-form button:not(#flag)').forEach(x=>x.hidden=true);
if(s.type==='vocab'){$('#reveal').hidden=false;if(mcq&&$('#reveal h2'))$('#reveal h2').hidden=true;$('#mark')&&($('#mark').hidden=true);}$('#feedback').innerHTML=`<div class="feedback ${s.result?'':'bad'}"><strong>${s.result?'Correct ✓':'Keep practising — you’ll see this again.'}</strong>${s.type==='grammar'?`<p>Answer: <b>${esc(c.answer)}</b></p><details class="answer-explanation"><summary>Explanation</summary><p><b>${esc(c.pattern)}</b> — ${esc(c.meaning)}</p><p>${esc(c.explanation)}</p></details>`:''}</div><button id="next">Continue →</button>`;$('#next').onclick=()=>{if(!isSignedIn()||get()!==ownerState)return;Object.assign(s,continueQuiz(s));persist();renderQuiz();};$('#next').focus();}
if(s.type==='vocab'){if($('#flip'))$('#flip').onclick=flip;$('#flag').onclick=()=>{if(!isSignedIn()||get()!==ownerState)return;flag(c.id);$('#flag').classList.toggle('flagged',!!get().stats[c.id].flagged);$('#flag').setAttribute('aria-pressed',get().stats[c.id].flagged);$('#flag').textContent=get().stats[c.id].flagged?'★ Saved for review':'★ Practise this again';};if(!typed&&!mcq){$('#got').onclick=()=>answer(true);$('#miss').onclick=()=>answer(false);if(s.flipped)flip();}else if($('#flip'))$('#flip').disabled=true;}
if($('#answer-form'))$('#answer-form').onsubmit=e=>{e.preventDefault();answer($('#answer')?.value||$('input[name=choice]:checked')?.value||'');};
// Tapping or clicking a choice grades it at once. Arrow keys and 1–4 only move
// the selection (they never reach a label), so keyboard users still confirm with Enter.
if(get().settings.tap!=='off')app.querySelectorAll('#answer-form .choices label').forEach(label=>label.addEventListener('click',e=>{if(e.target.matches('input')||s.answered)return;const input=label.querySelector('input');if(!input||input.disabled)return;e.preventDefault();input.checked=true;$('#answer-form').requestSubmit();}));
activeKey=e=>{if(e.target.closest('summary, #flag, .site-header'))return;if(/TEXTAREA|SELECT/.test(e.target.tagName)||(e.target.tagName==='INPUT'&&!['radio','checkbox'].includes(e.target.type)))return;if(e.key==='Enter'){e.preventDefault();if(s.answered)$('#next').click();else if($('#answer-form'))$('#answer-form').requestSubmit();else flip();}if(s.answered)return;if(e.code==='Space'&&s.type==='vocab'&&!typed&&!mcq){e.preventDefault();flip();}if(s.flipped&&!typed&&!mcq&&s.type==='vocab'){if(['ArrowRight','k','K'].includes(e.key)){e.preventDefault();answer(true);}if(['ArrowLeft','j','J'].includes(e.key)){e.preventDefault();answer(false);}}if((s.type==='grammar'||mcq)&&/^[1-4]$/.test(e.key)){const x=app.querySelectorAll('input[name=choice]')[Number(e.key)-1];if(x)x.checked=true;}};
if(s.answered)feedback();else $('#answer')?.focus();}
function summary(){delete document.body.dataset.studyScreen;activeKey=null;const s=session,flags=Object.fromEntries(Object.entries(get().stats).map(([id,v])=>[id,v.flagged]));const missed=again(s.deck,s.misses,flags,true);app.innerHTML=`<p class="eyebrow">Session complete</p><h1>Small steps, real progress.</h1><div class="panel"><div class="stats"><span><b>${s.deck.length}</b> total cards</span><span><b>${Math.round(Object.values(s.first).filter(Boolean).length/s.deck.length*100)}%</b> first-try accuracy</span><span><b>${Math.round(s.correct/(s.correct+s.wrong)*100)}%</b> all-attempt accuracy</span></div><h2>Review list</h2>${missed.length?`<table><thead><tr><th>Word / question</th><th>Misses</th></tr></thead><tbody>${missed.map(c=>`<tr><td>${esc(c.ko||questionText(c.prompt))}<br><small>${esc(c.en?gloss(meaning(vocab().find(v=>v.id===c.id&&v.en===c.en)||c,currentLanguage())):c.pattern)} ${flags[c.id]?'★ Flagged':''}</small></td><td>${s.misses[c.id]||0}</td></tr>`).join('')}</tbody></table>`:'<p>No missed or flagged cards. Well done!</p>'}<div class="actions"><button id="missed" ${!missed.length?'disabled':''}>Practise missed ${s.type==='vocab'?'words':'questions'} again</button><button id="all" class="secondary">Practise everything again, including the ones I got right</button><button id="home" class="secondary">Back to home</button></div></div>`;$('#missed').onclick=()=>begin(s.type,missed,s.options);$('#all').onclick=()=>begin(s.type,again(s.deck),s.options);$('#home').onclick=()=>{session=null;persist();location.hash='home';};}
function settings(){activeKey=null;const s=get().settings;app.innerHTML=`<p class="eyebrow">Make it yours</p><h1>Study settings</h1><form id="settings" class="panel"><label>Correct streak needed (1–3)<input name="streak" type="number" min="1" max="3" value="${s.streak}" required></label><div class="grid"><label>Minimum cards before repeat<input name="min" type="number" min="0" max="100" value="${s.min}" required></label><label>Maximum cards before repeat<input name="max" type="number" min="0" max="100" value="${s.max}" required></label></div><label>Default direction<select name="direction"><option value="ko">KO → EN</option><option value="en">EN → KO</option><option value="mixed">Mixed</option></select></label><label>Default mode<select name="mode"><option value="mcq">Multiple choice (4 options)</option><option value="self">Self-mark</option><option value="typed">Typed</option></select></label><label>Multiple-choice answers<select name="tap"><option value="on">Check as soon as I tap a choice</option><option value="off">Wait for the Check answer button</option></select></label><label>Vocabulary pictures<select name="images"><option value="off">Hide until I tap Show image</option><option value="on">Show pictures</option></select></label><label>Theme<select name="theme"><option value="green">Green</option><option value="black">Black</option><option value="white">White</option><option value="autumn">Autumn</option><option value="purple-yellow">Purple–Yellow</option><option value="pink-purple">Pink–Purple</option><option value="seoul">Seoul</option></select></label><button>Save settings</button><p id="status" role="status"></p></form><button id="reset" class="danger">Reset all progress</button>`;for(const k of ['direction','mode','theme','tap','images'])$(`[name=${k}]`).value=s[k]??(k==='images'?'off':s[k]);$('#settings').onsubmit=e=>{e.preventDefault();const f=new FormData(e.target),next=Object.fromEntries(f);for(const k of ['streak','min','max'])next[k]=Number(next[k]);if(next.min>next.max){$('#status').textContent='Minimum distance must not exceed maximum.';return;}get().settings=next;save();theme();renderProgress();$('#status').textContent='Saved. New settings apply to your next session.';};$('#reset').onclick=async()=>{const ownerState=get();if(!await confirmAction('Reset all card statistics, flags, and the current session? Imported content and settings will stay.','Reset all progress',{danger:true})||get()!==ownerState||!$('#status'))return;get().stats={};session=null;persist();renderProgress();$('#status').textContent='Progress reset.';};}
function imports(){activeKey=null;if(!canManageData()){app.innerHTML='<h1>Admin access only</h1><div class="panel"><p>Import and backup are available only to the administrator.</p><a class="button" href="#signin">Sign in</a></div>';return;}app.innerHTML=`<p class="eyebrow">Your own learning material</p><h1>Import & backup</h1><div class="panel"><label>Target book<select id="book">${data.registry.map(b=>`<option value="${esc(b.id)}">${esc(b.title)}</option>`).join('')}</select></label><label>Paste book JSON<textarea id="json" placeholder='{"book":"3b","units":[…]}'></textarea></label><button id="import-json">Merge JSON</button><label>Or upload vocabulary CSV<input id="csv" type="file" accept=".csv,text/csv"></label><small>Columns: book, unit, ko, en, example. Book must match your selection. Matching IDs replace existing entries.</small><p id="status" role="status"></p></div><div class="panel"><h2>Keep a copy</h2><p>Backup includes all loaded book content, imports, settings, and progress. Restoring replaces your saved data.</p><button id="export">Export full backup</button><label>Import backup<input id="backup" type="file" accept=".json,application/json"></label></div>`;$('#book').value='3b';const run=async f=>{try{await requireAdmin();await f();data=await load();$('#status').textContent='Imported successfully.';}catch(e){($('#status')||$('#warning')).textContent=e.message;}};$('#import-json').onclick=()=>run(()=>{const b=JSON.parse($('#json').value);if(b.book!==$('#book').value)throw Error('JSON book ID must match the selected book.');importBooks(b);});$('#csv').onchange=e=>run(async()=>{if(e.target.files[0])importBooks(csv(await e.target.files[0].text(),$('#book').value));});$('#backup').onchange=e=>run(async()=>{if(!e.target.files[0])return;const b=JSON.parse(await e.target.files[0].text());if(await confirmAction('Replace saved content and progress with this backup?','Replace',{danger:true})){backup(b);session=null;theme();}});$('#export').onclick=async()=>{try{await requireAdmin();}catch(e){notify(e.message);return;}if(data.registry.some(b=>b.available&&!data.books[b.id])){$('#status').textContent='Could not load some books. Check your connection and try again.';return;}const output={...get(),imports:Object.values(data.books),session:null};const url=URL.createObjectURL(new Blob([JSON.stringify(output,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='korean-study-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};}
// The books a screen needs: the current level's pair, the selection, an
// unfinished session, and every book holding this learner's saved answers (for
// due, weak and saved words). A new learner therefore loads two books, not twelve.
function neededBooks(r){
 if(!isSignedIn()||!data)return [];
 const available=data.registry.filter(b=>b.available).map(b=>b.id);
 if(r==='import')return available;
 const studied=booksWithStats(get().stats,available);
 if(!studied)return available;
 const need=new Set([...available.filter(id=>levelOf(id)===bookLevel),...selected,...(session?.options?.books||[]),...(session?.deck||[]).map(card=>card.book),...studied]);
 return available.filter(id=>need.has(id));
}
function route(){
 const r=studyRoute(location.hash.slice(1),isSignedIn()),seq=++routeSeq;
 const missing=neededBooks(r).filter(id=>!data.books[id]);
 if(!missing.length){render();return;}
 // A stale response must not repaint a screen the learner has already left.
 loadBooks(missing,packaged).then(books=>{data={...data,books:{...data.books,...books}};loadError='';},
  ()=>{loadError='Could not load some books. Check your connection and try again.';})
  .then(()=>{if(seq===routeSeq)render();});
}
function render(){delete document.body.dataset.studyScreen;if(location.hash!=='#quiz'||!isSignedIn())clearCelebration();warning();theme();renderProgress();const r=studyRoute(location.hash.slice(1),isSignedIn());$('#study-progress').hidden=!isSignedIn()||r==='students';document.querySelectorAll('[data-account-only],.level-switch').forEach(x=>x.hidden=!isSignedIn());if(isSignedIn())initBookNotice();if(r==='students'){activeKey=null;adminDashboard(app,esc);}else if(['account','signin','signup'].includes(r)){activeKey=null;accountView(app,esc);
 // Signed-out visitors can try five words; the sample never touches storage or accounts.
 if(!isSignedIn())mountSampleQuiz(app,esc,{language:currentLanguage,loadBook:async()=>(await loadBooks(['1a'],packaged,{includeImports:false}))['1a']});}else if(r==='quiz')renderQuiz();else if(r==='learn')learningPicker();else if(r==='review')reviewFolder();else if(r==='settings')settings();else if(r==='import')imports();else home();}
initVocabularyImages();
initLanguage();
initMobileMenu();
// Only repaint quiz content: preserve the question, order, grading and unsent input.
document.addEventListener('study-language-change',()=>{
 if(location.hash==='#review'){reviewFolder($('#review-book')?.value);return;}
 if(location.hash!=='#quiz'||!session)return;
 const draft=$('#answer')?.value,chosen=$('input[name=choice]:checked,input[name=learn-choice]:checked')?.value;
 if(session.type==='learn'){session=localizeLearnQuestion(session,currentLanguage());persist();}
 renderQuiz();
 if(draft!=null&&$('#answer'))$('#answer').value=draft;
 if(chosen&&!session.answered)app.querySelectorAll('input[name=choice],input[name=learn-choice]').forEach(x=>x.checked=x.value===chosen);
});
// A new screen starts at its top; re-renders of the same screen keep their place.
window.addEventListener('hashchange',()=>{route();window.scrollTo(0,0);});window.addEventListener('keydown',e=>{if(e.target.closest('[data-vocab-image],[data-image-toggle],.vocab-image-dialog')||document.querySelector('.vocab-image-dialog[open]'))return;activeKey?.(e);});
try{const library=await loadRegistry();packaged=library.packaged;data={registry:library.registry,books:{}};await initAccounts((profileChanged=true)=>{if(profileChanged){session=get().session;if(session?.options?.review&&new Set(session.deck.map(card=>card.book)).size>1){session=null;persist();}loadSelection();route();}else{renderProgress();if(location.hash==='#review')reviewFolder($('#review-book')?.value);}});if(session?.type==='vocab'&&(!session.options.level||(session.options.review&&new Set(session.deck.map(card=>card.book)).size>1))){session=null;persist();}route();}catch(e){app.innerHTML=`<h1>Could not load your books</h1><p class="error">${esc(e.message)}</p><p>Serve this folder using <code>python -m http.server 8000</code>, then visit localhost:8000.</p>`;}
