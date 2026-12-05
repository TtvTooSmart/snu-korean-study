import {createLearnSession,startLearnPractice} from '../js/learn-session.js';
import {learnSessionView} from '../js/learn-view.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {attachVocabularyImages,vocabularyImage} from '../js/vocabulary-images.js';
import {vocabView,vocabChoiceView} from '../js/quiz-vocab.js';
const read=path=>JSON.parse(fs.readFileSync(new URL(path,import.meta.url),'utf8'));
const original=read('../data/1a.json'),manifest=read('../data/vocabulary-images/1a.json').chapters[0];
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');

test('all 57 chapter one images map to existing unchanged cards and real local assets',()=>{
 const book=attachVocabularyImages(original,manifest),chapter=book.units[0];
 assert.equal(manifest.cards.length,57);assert.equal(new Set(manifest.cards.map(c=>c.id)).size,57);
 assert.equal(chapter.vocab.filter(c=>c.image).length,57);
 for(const card of chapter.vocab){
  assert.equal(card.image.status,'ready');assert.ok(card.image.alt.includes(card.ko));
  assert.ok(fs.statSync(new URL('../'+card.image.src,import.meta.url)).size>1000);
  const {image,...unchanged}=card;assert.deepEqual(unchanged,original.units[0].vocab.find(v=>v.id===card.id));
 }
 assert.deepEqual(book.units.slice(1),original.units.slice(1));
 assert.ok(chapter.vocab.find(c=>c.ko==='몽골').image.src.endsWith('mongolia-v2.jpg'));
});

test('missing, malformed, foreign-book and mismatched image mappings degrade safely',()=>{
 for(const bad of [null,{}, {...manifest,cards:null},{...manifest,unit:2},{...manifest,book:'1b'}])assert.equal(attachVocabularyImages(original,bad),original);
 const entry=manifest.cards[0];
 for(const bad of [{...entry,status:'pending'},{...entry,en:'different sense'},{...entry,src:'https://example.com/x.jpg'},{...entry,src:'assets/vocabulary/1a/u1/../secret.jpg'}]){
  assert.ok(!attachVocabularyImages(original,{...manifest,cards:[null,bad]}).units[0].vocab[0].image);
 }
 assert.equal(vocabularyImage({image:{status:'ready',src:'javascript:alert(1)',alt:'x'}},esc),'');
});

test('practice and quiz illustrations accompany the prompt before answering',()=>{
 const cards=attachVocabularyImages(original,manifest).units[0].vocab.map(c=>({...c,unit:1,book:'1a'}));
 for(const card of cards)for(const direction of ['ko','en']){
  const views=[...([false,true].map(typed=>vocabView(card,direction,typed,esc))),vocabChoiceView(card,direction,[card.en,'France','China','Japan'],esc)];
  for(const {html} of views){
   const [front,reveal]=html.split('<div id="reveal" hidden>');
   assert.ok(front.includes('data-vocab-image'));assert.ok(!reveal.includes('data-vocab-image'));
   assert.equal((html.match(/data-vocab-image /g)||[]).length,1);
   assert.ok(front.includes('class="vocab-question"'));assert.ok(reveal.includes('<h2'));
  }
 }
 const session=startLearnPractice(createLearnSession(cards,{}, {min:1,max:3}));
 const html=learnSessionView(session,esc);
 assert.ok(html.indexOf('data-vocab-image')<html.indexOf('id="learn-answer-form"'));
 assert.ok(html.includes('class="vocab-question"'));
});

test('image accessibility text is escaped and images load only as needed',()=>{
 const card=attachVocabularyImages(original,manifest).units[0].vocab[0];
 const html=vocabularyImage({...card,image:{...card.image,alt:'"<unsafe>'}},esc);
 assert.ok(html.includes('alt="&quot;&lt;unsafe>"'));assert.ok(html.includes('loading="lazy"'));
 assert.ok(html.includes('Enlarge illustration'));assert.ok(html.includes('decoding="async"'));
});


test('later chapters attach their own images and only verified exact-meaning reuse',()=>{
 const second=original.units[1],card=second.vocab[0];
 const entry={...card,status:'ready',src:'assets/vocabulary/1a/u2/classroom.jpg',alt:'A classroom'};
 const fixture={version:1,book:'1a',unit:2,cards:[entry]};
 assert.equal(attachVocabularyImages(original,fixture).units[1].vocab[0].image.src,entry.src);
 for(const src of ['assets/vocabulary/4a/u2/classroom.jpg','assets/vocabulary/1a/u1/classroom.jpg']){
  assert.ok(!attachVocabularyImages(original,{...fixture,cards:[{...entry,src}]}).units[1].vocab[0].image);
 }
 const sourceBook=attachVocabularyImages(original,manifest);
 const source=sourceBook.units[0].vocab.find(c=>c.ko==='룸메이트');
 const repeated=second.vocab.find(c=>c.ko===source.ko&&c.en===source.en);
 const reuse={...repeated,...source.image,reuseFrom:source.id};
 const linked=attachVocabularyImages(sourceBook,{...fixture,cards:[reuse]});
 assert.equal(linked.units[1].vocab.find(c=>c.id===repeated.id).image.src,source.image.src);
 const invalid=attachVocabularyImages(sourceBook,{...fixture,cards:[{...reuse,reuseFrom:'wrong-id'}]});
 assert.ok(!invalid.units[1].vocab.find(c=>c.id===repeated.id).image);
});
