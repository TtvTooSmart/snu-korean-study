import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {attachVocabularyTranslations,loadVocabularyTranslations} from '../js/vocabulary-translations.js';
import {attachVocabularyImages} from '../js/vocabulary-images.js';
import {buildChoices,vocabChoiceView} from '../js/quiz-vocab.js';
import {createLearnSession,startLearnPractice,refreshLearnContent} from '../js/learn-session.js';
const read=p=>JSON.parse(fs.readFileSync(new URL(p,import.meta.url),'utf8'));
const source=read('../data/1a.json'),pack=read('../data/vocabulary-translations/1a.json');
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
test('all 447 1A cards have matching images and translated choices in all three languages',()=>{
 let book=attachVocabularyTranslations(source,pack);
 for(const chapter of read('../data/vocabulary-images/1a.json').chapters)book=attachVocabularyImages(book,chapter);
 const cards=book.units.flatMap(u=>u.vocab.map(c=>({...c,unit:u.unit,book:'1a'})));
 assert.equal(cards.length,447);assert.equal(pack.cards.length,447);
 for(const card of cards){
  assert.ok(card.image,card.id);assert.ok(fs.existsSync(new URL('../'+card.image.src,import.meta.url)));
  for(const language of ['vi','zh','ru']){
   assert.ok(card.translations[language],card.id);
   const choices=buildChoices(card,cards,'ko',()=>.37);
   const view=vocabChoiceView(card,'ko',choices,esc,language,cards);
   assert.ok(!view.html.includes('Translation unavailable'));
   assert.ok(view.html.includes('lang="'+language+'"'));
  }
 }
});
test('translation packs do not attach to changed meanings or fail book loading',async()=>{
 const changed=structuredClone(source);changed.units[0].vocab[0].en='custom meaning';
 assert.ok(!attachVocabularyTranslations(changed,pack).units[0].vocab[0].translations);
 const books={'1a':source};
 assert.equal(await loadVocabularyTranslations(books,async()=>{throw Error('offline');}),books);
 const result=await loadVocabularyTranslations(books,async path=>path.endsWith('catalog.json')?{version:1,books:['1a','../../bad']}:pack);
 assert.equal(result['1a'].units[0].vocab[0].translations.vi,pack.cards[0].translations.vi);
});
test('resuming Learn hydrates images and translations without changing progress',()=>{
 const deck=source.units[0].vocab.slice(0,3).map(c=>({...c,book:'1a',unit:1}));
 const old=startLearnPractice(createLearnSession(deck));old.correct=7;old.wrong=2;
 const fresh=deck.map(c=>({...c,image:{src:'example.jpg'},translations:{vi:'Vietnamese '+c.en,zh:'Chinese '+c.en,ru:'Russian '+c.en}}));
 const refreshed=refreshLearnContent(old,fresh,'vi');
 assert.deepEqual(refreshed.queue,old.queue);assert.equal(refreshed.correct,7);assert.equal(refreshed.wrong,2);
 assert.equal(refreshed.question.cardId,old.question.cardId);assert.equal(refreshed.question.language,'vi');
 assert.equal(refreshed.deck[0].image.src,'example.jpg');
});
test('unanswered restored Learn questions receive the current disambiguated prompt',()=>{
 const card={id:'call',book:'2a',unit:4,ko:'부르다',en:'to call'};
 const old=startLearnPractice(createLearnSession([card]));old.question.prompt='부르다';
 const refreshed=refreshLearnContent(old,[card],'en');
 assert.equal(refreshed.question.prompt,'사람을 부르다');
 assert.equal(refreshed.question.cardId,old.question.cardId);
 old.answered=true;old.result=true;
 assert.equal(refreshLearnContent(old,[card],'en').question.prompt,'부르다');
});
