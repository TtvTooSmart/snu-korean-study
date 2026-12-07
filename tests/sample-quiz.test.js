import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {sampleQuestions} from '../js/sample-quiz.js';

const book=JSON.parse(readFileSync(new URL('../data/1a.json',import.meta.url)));
const tokens=text=>text.split(/[;/]/).map(part=>part.trim().toLowerCase()).filter(Boolean);

test('the sample asks five first-chapter words with four unambiguous choices each',()=>{
 for(const seed of [0,.3,.7,.999]){
  const questions=sampleQuestions(book,()=>seed);
  assert.equal(questions.length,5);
  assert.equal(new Set(questions.map(q=>q.card.id)).size,5);
  for(const {card,choices} of questions){
   assert.equal(choices.length,4);assert.ok(choices.includes(card));
   const all=choices.flatMap(choice=>tokens(choice.en));
   assert.equal(new Set(all).size,all.length,card.id);
   assert.equal(new Set(choices.map(choice=>choice.ko)).size,4);
   assert.ok(choices.every(choice=>book.units[0].vocab.includes(choice)));
  }
 }
});
test('a missing or empty book yields no questions instead of throwing',()=>{
 assert.deepEqual(sampleQuestions(null),[]);
 assert.deepEqual(sampleQuestions({units:[{vocab:[]}]}),[]);
});
