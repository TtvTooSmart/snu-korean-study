import {advance,shuffle} from './queue.js';

// Quiz rounds as plain JSON values, shaped like the Learn reducer: each step
// returns a new session and never touches storage or the page. The saved shape
// is unchanged from earlier versions, so a paused round resumes after an update.
const cleared={answered:false,flipped:false};

export function createQuizSession(type,deck,options={},settings={},random=true,rng=Math.random){
 return {type,deck,answerStreak:0,queue:(random?shuffle(deck,rng):deck).map(card=>card.id),
  streaks:{},misses:{},first:{},correct:0,wrong:0,options,settings:{...settings},...cleared};
}

// Grades the card at the head of the queue. A second answer to the same card
// before Continue is ignored, so a double tap can never count twice.
export function gradeQuiz(session,correct,submitted){
 const id=session.queue[0];
 if(session.answered||id===undefined)return {session,record:null};
 const right=!!correct;
 return {
  session:{...session,answered:true,result:right,submitted,
   answerStreak:right?(Number.isSafeInteger(session.answerStreak)&&session.answerStreak>=0?session.answerStreak:0)+1:0,
   correct:session.correct+Number(right),wrong:session.wrong+Number(!right),
   first:Object.hasOwn(session.first,id)?session.first:{...session.first,[id]:right},
   misses:right?session.misses:{...session.misses,[id]:(session.misses[id]||0)+1}},
  record:{id,correct:right}
 };
}

// Moves on after feedback: a missed card returns later in the queue, a card
// that reached its streak leaves it, and per-card view state is cleared.
export function continueQuiz(session,rng=Math.random){
 if(!session.answered)return session;
 const {streak,min,max}=session.settings;
 return {...session,...advance(session.queue,session.streaks,session.result,streak,min,max,rng),
  ...cleared,answer:null,cardDirection:null,choices:null,submitted:null};
}

export function quizProgress(session){
 const total=session.deck.length,done=total-new Set(session.queue).size;
 return {total,done,remaining:session.queue.length,percent:total?Math.round(done/total*100):0,complete:!session.queue.length};
}
