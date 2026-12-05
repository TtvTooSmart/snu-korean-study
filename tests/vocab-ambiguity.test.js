import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {buildChoices,vocabChoiceView,vocabView,matches} from '../js/quiz-vocab.js';
import {createLearnSession,startLearnPractice,answerLearnQuestion,refreshLearnContent} from '../js/learn-session.js';
import {meaningAliases} from '../js/vocab-ambiguity.js';
const read=path=>JSON.parse(fs.readFileSync(new URL(path,import.meta.url),'utf8'));
const fixtures=read('./fixtures/vocab-ambiguities.json');
const pools=Object.fromEntries(['1a','2a','3a','4a','5a','6a'].map(id=>[id,read('../data/'+id+'.json').units.flatMap(u=>u.vocab.map(c=>({...c,book:id,unit:u.unit})))]));
const seeded=seed=>()=>{let t=seed+=0x6D2B79F5;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
test('known equally valid meanings cannot appear as wrong MCQ options',()=>{
 for(const fixture of fixtures){
  const pool=pools[fixture.book],target=pool.find(c=>c.id===fixture.targetId),other=pool.find(c=>c.id===fixture.otherId);
  const choices=buildChoices(target,pool,fixture.direction,seeded(fixture.seed));
  assert.equal(choices.length,4);
  assert.ok(fixture.direction==='ko'&&other.en===target.en||!choices.includes(fixture.direction==='en'?other.ko:other.en),fixture.targetId+' / '+fixture.otherId+' / '+fixture.direction);
 }
});
test('an ambiguous Learn set uses recall rather than marking a valid synonym wrong',()=>{
 const deck=pools['2a'].filter(c=>c.unit===3&&c.difficulty==='standard');
 const session=createLearnSession(deck);session.batchIndex=2;
 const started=startLearnPractice(session);
 assert.equal(started.question.type,'fill');
 assert.equal(started.question.choices.length,0);
});
test('restored MCQ choices with a valid synonym switch safely to typed recall',()=>{
 const pool=pools['2a'],target=pool.find(c=>c.ko==='예매하다');
 const view=vocabChoiceView(target,'ko',['to reserve','to move','to vomit','to book'],esc,'en',pool);
 assert.equal(view.choiceFallback,true);
 assert.ok(!view.html.includes('name="choice"'));
 assert.ok(view.html.includes('id="answer"'));
 assert.equal(matches('to reserve',view.acceptedAnswer),true);
});
test('Learn recall accepts the reviewed reservation synonym and rejects unrelated answers',()=>{
 const target=pools['2a'].find(c=>c.ko==='예매하다');
 const session=startLearnPractice(createLearnSession([target]));
 assert.equal(answerLearnQuestion(session,'to reserve').record.correct,true);
 assert.equal(answerLearnQuestion(session,'to cancel').record.correct,false);
});
test('a retained localized draft stays valid after changing language',()=>{
 const card={ko:'책',en:'book',unit:1,translations:{vi:'sách',zh:'书',ru:'книга'}};
 const view=vocabView(card,'ko',true,esc,'ru');
 assert.equal(matches('书',view.acceptedAnswer),true);
 assert.equal(matches('sách',view.acceptedAnswer),true);
 assert.equal(matches('pen',view.acceptedAnswer),false);
});
test('reviewed aliases cannot be wrong options in a newly generated or restored MCQ',()=>{
 for(const [book,ko,wrong,seed] of [['1a','한국어','Korean',247],['2a','물어보다','to inquire',273],['4a','늘어나다','to expand',17]]){
  const pool=pools[book],card=pool.find(c=>c.ko===ko);
  const choices=buildChoices(card,pool,'ko',seeded(seed));
  assert.ok(!choices.includes(wrong),ko);
  const saved=[card.en,wrong,...choices.filter(c=>c!==card.en&&c!==wrong).slice(0,2)];
  assert.equal(vocabChoiceView(card,'ko',saved,esc,'en',pool).choiceFallback,true);
 }
});
test('reviewed source aliases never attach to another imported sense',()=>{
 const tongues={ko:'방언',en:'speaking in tongues',unit:1};
 assert.equal(matches('사투리',vocabView(tongues,'en',true,esc).acceptedAnswer),false);
 assert.equal(matches('dialect',vocabView(tongues,'ko',true,esc).acceptedAnswer),false);
 const authority={ko:'능력',en:'legal authority',unit:1};
 assert.equal(matches('ability',vocabView(authority,'ko',true,esc).acceptedAnswer),false);
});
test('optional parenthesis normalization preserves negation and sense qualifiers',()=>{
 assert.ok(!meaningAliases('(안) 하다','ko').has('하다'));
 assert.ok(!meaningAliases('to ask (honorific)').has('to ask'));
 assert.ok(meaningAliases('(over) there').has('there'));
});
test('film release and event opening use contextual prompts and cannot compete as generic open',()=>{
 const pool=pools['4a'],film=pool.find(c=>c.ko==='개봉하다'),event=pool.find(c=>c.ko==='개막하다');
 for(const direction of ['ko','en']){
  const choices=buildChoices(film,pool,direction,seeded(32));
  assert.ok(!choices.includes(direction==='ko'?event.en:event.ko));
 }
 assert.ok(vocabView(film,'ko',true,esc).html.includes('영화를 개봉하다'));
 assert.ok(vocabView(event,'en',true,esc).html.includes('to open an event or performance'));
 const answer=vocabView(film,'ko',true,esc).acceptedAnswer;
 assert.equal(matches('to release',answer),true);assert.equal(matches('to unwrap',answer),false);
});
test('saved film-release cards receive context in both directions and resumed Learn',()=>{
 const current=pools['4a'].find(c=>c.ko==='개봉하다'),legacy={...current,en:'to release'};
 assert.ok(vocabView(legacy,'ko',true,esc).html.includes('영화를 개봉하다'));
 assert.ok(vocabView(legacy,'en',true,esc).html.includes('to release a film'));
 const saved=startLearnPractice(createLearnSession([legacy]));saved.question.prompt='개봉하다';
 const resumed=refreshLearnContent(saved,[current],'en');
 assert.equal(resumed.question.prompt,'영화를 개봉하다');
 assert.equal(answerLearnQuestion(resumed,'to release a film').record.correct,true);
});
