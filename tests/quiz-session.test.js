import test from 'node:test';
import assert from 'node:assert/strict';
import {createQuizSession,gradeQuiz,continueQuiz,quizProgress} from '../js/quiz-session.js';

const deck=['a','b','c','d'].map(id=>({id,book:'3b'}));
const settings={streak:1,min:2,max:2};
const start=()=>createQuizSession('vocab',deck,{mode:'mcq',level:'standard'},settings,false);

test('a new round keeps the saved shape used by earlier versions',()=>{
 assert.deepEqual(start(),{type:'vocab',deck,answerStreak:0,queue:['a','b','c','d'],streaks:{},misses:{},first:{},
  correct:0,wrong:0,options:{mode:'mcq',level:'standard'},settings,answered:false,flipped:false});
 assert.deepEqual(createQuizSession('vocab',deck,{},settings,true,()=>0).queue.slice().sort(),['a','b','c','d']);
});
test('grading records one attempt and ignores a repeat before Continue',()=>{
 const before=start(),{session,record}=gradeQuiz(before,false,'x');
 assert.deepEqual(record,{id:'a',correct:false});
 assert.deepEqual([session.answered,session.result,session.submitted,session.wrong,session.correct,session.answerStreak],[true,false,'x',1,0,0]);
 assert.deepEqual(session.first,{a:false});assert.deepEqual(session.misses,{a:1});
 assert.deepEqual(before.misses,{});
 const again=gradeQuiz(session,true,'y');
 assert.equal(again.record,null);assert.equal(again.session,session);
});
test('a miss returns later, a correct answer leaves, and first-try results are kept',()=>{
 let s=continueQuiz(gradeQuiz(start(),false,'x').session,()=>0);
 assert.deepEqual(s.queue,['b','c','a','d']);
 assert.deepEqual([s.answered,s.flipped,s.choices,s.cardDirection,s.submitted,s.answer],[false,false,null,null,null,null]);
 s=continueQuiz(gradeQuiz(s,true,'b').session);
 assert.deepEqual(s.queue,['c','a','d']);assert.equal(s.answerStreak,1);
 s=continueQuiz(gradeQuiz(s,true,'c').session);
 s=continueQuiz(gradeQuiz(s,true,'a').session);
 assert.deepEqual(s.first,{a:false,b:true,c:true});assert.deepEqual(s.queue,['d']);
 assert.equal(s.answerStreak,3);
 assert.deepEqual(quizProgress(s),{total:4,done:3,remaining:1,percent:75,complete:false});
});
test('continue does nothing until the card is graded; a session saved by the previous version resumes',()=>{
 const s=start();assert.equal(continueQuiz(s),s);
 // Captured from the release before this module existed: mid-card, answered wrong.
 const saved={type:'vocab',deck,answerStreak:0,queue:['b','a'],streaks:{c:1,d:1},misses:{b:1},first:{c:true,d:true,b:false},correct:2,wrong:1,
  options:{direction:'ko',mode:'mcq',level:'standard',books:['3b'],units:[]},settings:{streak:1,min:3,max:8,direction:'ko',mode:'mcq',theme:'seoul'},
  answered:true,flipped:false,result:false,submitted:'x',cardDirection:'ko',choices:['w','x','y','z'],answer:'w'};
 const next=continueQuiz(saved,()=>0);
 assert.deepEqual(next.queue,['a','b']);assert.equal(next.answered,false);assert.equal(next.choices,null);
 const done=continueQuiz(gradeQuiz(continueQuiz(gradeQuiz(next,true).session),true).session);
 assert.equal(quizProgress(done).complete,true);
});
