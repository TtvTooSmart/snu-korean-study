import {upgradePreferences} from './preferences.js';
export const defaults={streak:1,min:3,max:8,direction:'ko',mode:'mcq',theme:'seoul',tap:'on',images:'off'};
let warning='';
let profileKey='snu-study';
const memoryProfiles=new Map();
const fresh=()=>({version:1,settings:{...defaults},stats:{},imports:[],session:null});
let state;try{state=JSON.parse(localStorage.getItem('snu-study'))||fresh();}catch{state=fresh();warning='Storage is unavailable or damaged. This session works in memory; export a backup before leaving.';}
if(state.version!==1||!state.stats||!Array.isArray(state.imports))state=fresh();
state.settings={...defaults,...state.settings};
state=upgradePreferences(state);
export function get(){return state;}
export function notice(){return warning;}
export function save(){memoryProfiles.set(profileKey,structuredClone(state));try{localStorage.setItem(profileKey,JSON.stringify(state));}catch{warning='Could not save progress (storage unavailable or full). Export a backup before leaving.';if(typeof document!=='undefined')document.dispatchEvent(new Event('storage-warning'));}if(typeof document!=='undefined')document.dispatchEvent(new Event('study-saved'));}
// Review scheduling: a correct answer on a due card moves it up one box and sets
// the next review date. Repeats inside one session (not yet due) never promote,
// and a miss returns the card to box 0, due immediately.
export const reviewDays=[0,1,3,7,14,30];
const DAY=86400000;
export function schedule(card,correct,now){
 const box=Number.isInteger(card.box)&&card.box>=0?Math.min(card.box,reviewDays.length-1):0;
 if(!correct)return {...card,box:0,due:now,last:now};
 if(Number.isInteger(card.due)&&card.due>now)return {...card,box,last:now};
 const next=Math.min(box+1,reviewDays.length-1);
 return {...card,box:next,due:now+reviewDays[next]*DAY,last:now};
}
export function record(id,correct,now=Date.now()){const s=state.stats[id]||{seen:0,missed:0,streak:0,flagged:false};s.seen++;s.missed+=!correct;s.lastResult=correct;s.streak=correct?s.streak+1:0;state.stats[id]=schedule(s,correct,now);save();}
// Cards answered before scheduling existed have no date; they count as due once
// they have been attempted, oldest and weakest first.
export function dueCards(cards,stats,now=Date.now(),limit=30){
 const seen=new Set();
 return cards.filter(card=>{const s=stats[card.id];if(!s||!s.seen||seen.has(card.id)||(Number.isInteger(s.due)&&s.due>now))return false;seen.add(card.id);return true;})
  .sort((a,b)=>(stats[a.id].due||0)-(stats[b.id].due||0)||(stats[a.id].streak||0)-(stats[b.id].streak||0)).slice(0,limit);
}
export function flag(id){state.stats[id]||={seen:0,missed:0,streak:0};state.stats[id].flagged=!state.stats[id].flagged;save();}
export function restore(data){state=data;save();}

// One-time upgrade: existing learners start new vocabulary rounds in MCQ mode.
if(!state.vocabChoiceUpgrade){state.settings.mode='mcq';if(state.session?.type==='vocab'&&!state.session.answered){state.session.options.mode='mcq';state.session.flipped=false;}state.vocabChoiceUpgrade=true;save();}

// Persist migration without changing an in-progress quiz.
save();

// Each signed-in account has a distinct cache. Signing out restores the guest shelf.
export function switchProfile(userId=null){
 save();
 const previous=state;
 profileKey=userId?`snu-study-account:${userId}`:'snu-study';
 let stored=memoryProfiles.get(profileKey);
 try{stored=stored||JSON.parse(localStorage.getItem(profileKey));}catch{}
 state=stored?.version===1&&stored.stats&&Array.isArray(stored.imports)?stored:{...fresh(),settings:{...previous.settings},imports:structuredClone(previous.imports)};
 state=upgradePreferences(state);state.vocabChoiceUpgrade=true;save();
 return state;
}
export function guestProgress(){
 try{return JSON.parse(localStorage.getItem('snu-study'))?.stats||{};}catch{return memoryProfiles.get('snu-study')?.stats||{};}
}
