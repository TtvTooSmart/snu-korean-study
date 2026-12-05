import {ambiguityGroups} from './vocab-senses.js';
import {meaning,studyLanguages} from './vocab-language.js';

// Answer equivalence is narrower than distractor exclusion. These forward aliases
// were reviewed per Korean sense; they must never imply reverse equivalence.
const forward={
 '개봉하다':['to release a film','to open in theaters','to release','to open'],
 '저기':['there','over there'], '거기':['there','there by you'],
 '한국 사람':['Korean','a Korean','Korean person'], '한국어':['Korean','Korean language'],
 '예매하다':['to book','to reserve','to book a ticket','to buy a ticket in advance'],
 '예약하다':['to reserve','to book','to make a reservation'],
 '갔다 오다':['to go and come back','to go somewhere and come back','to go and return'],
 '다녀오다':['to go and come back','to go somewhere and come back','to go and return'],
 '물어보다':['to ask','to ask a question','to inquire'],
 '여쭤보다':['to ask','to ask respectfully','to ask a respected person','to ask (honorific)'],
 '엽서를 보내다':['to send a postcard','to mail a postcard','to post a postcard'],
 '엽서를 부치다':['to send a postcard','to mail a postcard','to post a postcard'],
 '부족하다':['to lack','to be short of','to be short on','to not have enough','to be insufficient'],
 '모자라다':['to lack','to be short of','to be short on','to not have enough','to be insufficient'],
 '실력':['ability','skill','skills','proficiency'], '능력':['ability','capability','capacity'],
 '싫증이 나다':['to get tired of','to get sick of','to lose interest in'],
 '지겹다':['to be tiresome','to be fed up with','to be sick of','to get sick of'],
 '영향을 주다':['to affect','to influence','to have an effect on','to have an impact on'],
 '영향을 끼치다':['to affect','to influence','to have an effect on','to have an impact on'],
 '증가하다':['to increase','to rise','to grow in number'], '늘어나다':['to increase','to grow','to expand'],
 '줄어들다':['to shrink','to decrease','to diminish'], '감소하다':['to decrease','to decline','to fall in number'],
 '비기다':['to tie','to draw','to end in a draw','to end in a tie'],
 '무승부로 끝나다':['to tie','to draw','to end in a draw','to end in a tie'],
 '자연 친화적':['nature-friendly','in harmony with nature','eco-friendly'],
 '친환경적':['eco-friendly','environmentally friendly'],
 '차분하다':['to be calm','to be composed','to be level-headed'],
 '매체를 활용하다':['to use media','to make use of media','to utilize media'],
 '미디어를 이용하다':['to use media','to make use of media','to utilize media'],
 '앱을 활용하다':['to use an app','to use an application','to make use of an app'],
 '애플리케이션을 활용하다':['to use an app','to use an application','to make use of an app'],
 '예술을 누리다':['to enjoy art','to take pleasure in art'],
 '예술을 향유하다':['to enjoy art','to take pleasure in art'],
 '방언':['dialect','regional dialect'], '사투리':['dialect','regional dialect'],
 '돌이켜 보다':['to look back','to look back on','to reflect on the past'],
 '회고하다':['to look back','to look back on','to reflect on the past'],
 '네모나다':['to be square','to be rectangular','to be four-sided'],
 '네모반듯하다':['to be neatly square','to be evenly rectangular','to be square'],
 '구실을 만들다':['to come up with an excuse','to make an excuse','to find a pretext'],
 '핑곗거리를 만들다':['to come up with an excuse','to make an excuse','to find a pretext'],
 '변명하다':['to make an excuse','to offer an excuse','to justify oneself']
};
const reviewedSenses=new Set(ambiguityGroups.flatMap(group=>group.senses));
const isReviewed=card=>reviewedSenses.has(card.ko+'\0'+card.en);
export const reviewedEnglishAnswers=card=>isReviewed(card)?forward[card.ko]||[]:[];
const reverseGroups=[
 ['갔다 오다','다녀오다'], ['엽서를 보내다','엽서를 부치다'], ['부족하다','모자라다'],
 ['영향을 주다','영향을 끼치다','영향을 미치다'], ['비기다','무승부로 끝나다'],
 ['매체를 활용하다','미디어를 이용하다','매체를 이용하다','미디어를 활용하다'],
 ['앱을 활용하다','애플리케이션을 활용하다','앱을 사용하다','앱을 이용하다','애플리케이션을 사용하다','애플리케이션을 이용하다'],
 ['예술을 누리다','예술을 향유하다','예술을 즐기다'], ['방언','사투리'],
 ['돌이켜 보다','돌이켜보다','회고하다']
];
const promptCues={
 '부르다\0to call':{ko:'사람을 부르다',en:'to call someone over'},
 '한국 사람\0Korean':{en:'Korean person'},
 '개봉하다\0to release a film; to open in theaters':{ko:'영화를 개봉하다',en:'to release a film'},
 '개봉하다\0to release':{ko:'영화를 개봉하다',en:'to release a film'},
 '개막하다\0to open':{ko:'행사가 개막하다',en:'to open an event or performance'},
 '흐름\0flow; sequence of events':{ko:'사건의 흐름'},
 '맺다\0to form; to establish a relationship':{ko:'관계를 맺다'},
 '부딪히다\0to clash with others; to encounter friction':{ko:'다른 사람과 의견이 부딪히다'},
 '불리다\0to be known as; to be called by a name or title':{ko:'작가라고 불리다'},
 '코스\0travel route; itinerary; course':{ko:'여행 코스'}
};
export function vocabularyPrompt(card,reverse,language='en'){
 const cue=promptCues[card.ko+'\0'+card.en];
 if(!reverse)return cue?.ko||card.ko;
 return language==='en'&&cue?.en||meaning(card,language);
}
export function acceptedVocabularyAnswer(card,reverse=false,language='en'){
 let values;
 if(reverse){
  values=[card.ko];
  // Broad English glosses permit these reviewed alternatives. A localized cue
  // can be narrower, so do not infer its Korean aliases from the English gloss.
  if(language==='en'&&isReviewed(card)){
   values.push(...(reverseGroups.find(group=>group.includes(card.ko))||[]));
   if(card.ko==='예매하다'&&card.en==='to book')values.push('예약하다');
   if(card.ko==='예약하다'&&card.en==='to reserve')values.push('예매하다');
   if(['저기','거기'].includes(card.ko)&&card.en==='there')values.push('거기','저기');
   if(card.ko==='한국 사람')values.push('한국인');
   if(card.ko==='한국어')values.push('한국말');
   if(card.ko==='물어보다')values.push('묻다');
   if(card.ko==='여쭤보다')values.push('여쭈어보다','여쭙다','여쭈다');
   if(card.en==='to sing')values.push('노래하다','부르다','노래를 부르다','노래 부르다');
  }
 }else{
  values=studyLanguages.map(lang=>meaning(card,lang));
  values.push(...reviewedEnglishAnswers(card));
  if(card.ko==='부르다'&&card.en==='to call')values.push('to call someone over','to summon');
  if(card.ko==='(노래를) 부르다'&&card.en==='to sing')values.push('to sing a song');
  if(card.ko==='잔잔하다'&&card.en==='to be calm (in demeanor)')values.push('to be calm','to be tranquil');
  values.push(...values.filter(value=>value?.startsWith('to ')).map(value=>value.slice(3)));
 }
 return [...new Set(values.filter(Boolean))].join(';');
}
