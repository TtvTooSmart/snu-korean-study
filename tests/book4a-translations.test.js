import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {attachVocabularyTranslations} from '../js/vocabulary-translations.js';
import {buildChoices,vocabChoiceView} from '../js/quiz-vocab.js';
const read=p=>JSON.parse(fs.readFileSync(new URL(p,import.meta.url),'utf8'));
const source=read('../data/4a.json'),pack=read('../data/vocabulary-translations/4a.json');
const book=attachVocabularyTranslations(source,pack),cards=book.units.flatMap(u=>u.vocab.map(c=>({...c,book:'4a',unit:u.unit})));
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
test('4A has complete translations and unambiguous choices in every study language',()=>{
 assert.equal(cards.length,790);assert.equal(pack.cards.length,790);assert.equal(new Set(pack.cards.map(c=>c.id)).size,790);
 for(const card of cards)for(const language of ['vi','zh','ru']){
  assert.ok(card.translations?.[language],card.id);
  for(const direction of ['ko','en']){
   const choices=buildChoices(card,cards,direction,()=>.41);assert.equal(choices?.length,4,card.id);
   const view=vocabChoiceView(card,direction,choices,esc,language,cards);
   assert.ok(!view.choiceFallback,card.id);assert.ok(!view.html.includes('Translation unavailable'));
   assert.ok(view.html.includes('lang="'+(direction==='ko'?language:'ko')+'"'));
  }
 }
});
test('4A distinguishes symptom idioms and preserves literal textbook provenance',()=>{
 const arm=cards.find(c=>c.unit===2&&c.ko==='팔이 빠지다');
 assert.equal(arm.en,"one's arms feel like they're falling off");
 assert.ok(arm.sources.some(s=>s.gloss==='to have a dislocated shoulder'));
 const eyes=cards.find(c=>c.unit===2&&c.ko==='눈이 빠지다');
 assert.equal(eyes.en,"one's eyes ache from strain");
 const character=cards.find(c=>c.unit===9&&c.ko==='인성');
 assert.equal(character.en,'moral character');
 assert.ok(character.sources.some(s=>s.gloss==='character'));
});
