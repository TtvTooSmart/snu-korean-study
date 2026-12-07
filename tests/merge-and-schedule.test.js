import test from 'node:test';
import assert from 'node:assert/strict';
import {matches,gloss} from '../js/queue.js';
import {schedule,dueCards,reviewDays} from '../js/storage.js';
import {mergeProgress,resolveConflict,validStats,syncSnapshot} from '../js/cloud-progress.js';

const DAY=86400000;
const card=(seen,last,extra={})=>({seen,missed:0,streak:seen,flagged:false,lastResult:true,last,...extra});

test('typed answers ignore brackets, punctuation and a leading to/be/article',()=>{
 assert.ok(matches('calm','to be calm (in demeanor)'));
 assert.ok(matches('be calm','to be calm'));
 assert.ok(matches('Release a film','to release a film; to open in theaters'));
 assert.ok(matches('부르다','(노래를) 부르다'));
 assert.ok(matches("don't know.",'dont know'));
 assert.ok(matches('to','to'));
});
test('typed answers still reject other words, near-misses and blanks',()=>{
 assert.ok(!matches('reason','season'));
 assert.ok(!matches('shipping','shopping'));
 assert.ok(!matches('()','happy'));
 assert.ok(!matches(' ','(note)'));
 assert.ok(!matches('to','to go'));
});
test('gloss formatting changes display only',()=>{
 assert.equal(gloss('wish;hope'),'wish; hope');
 assert.equal(gloss('postpone ; delay'),'postpone; delay');
 assert.equal(gloss('바라다'),'바라다');
 assert.equal(gloss(undefined),'');
});

test('a correct answer on a due card moves up one box; repeats before the due date do not',()=>{
 const now=1_000_000_000_000;
 const first=schedule({seen:1,missed:0,streak:1},true,now);
 assert.deepEqual([first.box,first.due,first.last],[1,now+reviewDays[1]*DAY,now]);
 const again=schedule(first,true,now+1000);
 assert.deepEqual([again.box,again.due,again.last],[1,first.due,now+1000]);
 const later=schedule(again,true,first.due);
 assert.deepEqual([later.box,later.due],[2,first.due+reviewDays[2]*DAY]);
});
test('a miss returns a card to box zero, due now, and the top box is capped',()=>{
 const now=5000;
 assert.deepEqual(schedule({box:4,due:now+DAY},false,now),{box:0,due:now,last:now});
 assert.equal(schedule({box:99,due:0},true,now).box,reviewDays.length-1);
});
test('due deck holds attempted, unscheduled or overdue cards, oldest first, capped',()=>{
 const now=10*DAY,cards=['a','b','c','d','e'].map(id=>({id}));
 const stats={a:{seen:1,due:now+1},b:{seen:2,due:now-5,streak:1},c:{seen:1,streak:0},d:{seen:0},e:{seen:3,due:now-9}};
 assert.deepEqual(dueCards(cards,stats,now).map(c=>c.id),['c','e','b']);
 assert.equal(dueCards(cards,stats,now,2).length,2);
 assert.deepEqual(dueCards([...cards,{id:'c'}],stats,now).map(c=>c.id),['c','e','b']);
});

test('merge is idempotent after a lost upload response',()=>{
 // Base 2; this device uploaded 4 but never saw the reply, then answered once more.
 const base={w:card(2,100)},remote={w:card(4,300)},local={w:card(5,400)};
 const merged=mergeProgress(base,local,remote);
 assert.equal(merged.w.seen,5);
 assert.deepEqual(mergeProgress(remote,merged,remote),merged);
});
test('merge keeps cards studied on only one device and the newer record on overlap',()=>{
 const base={shared:card(1,10),mine:card(1,10),theirs:card(1,10)};
 const local={shared:card(2,50),mine:card(3,60),theirs:card(1,10),fresh:card(1,70)};
 const remote={shared:card(4,90),mine:card(1,10),theirs:card(2,80),other:card(1,85)};
 const merged=mergeProgress(base,local,remote);
 assert.deepEqual(merged,{shared:card(4,90),mine:card(3,60),theirs:card(2,80),fresh:card(1,70),other:card(1,85)});
 validStats(merged);
});
test('records without timestamps fall back to the larger attempt count',()=>{
 const old=n=>({seen:n,missed:0,streak:n,flagged:false,lastResult:true});
 assert.equal(mergeProgress({w:old(1)},{w:old(2)},{w:old(3)}).w.seen,3);
 assert.equal(mergeProgress({},{w:old(4)},{w:old(3)}).w.seen,4);
});
test('a flag changed on this device survives when the other device has the newer answer',()=>{
 const merged=mergeProgress({w:card(1,10)},{w:card(1,10,{flagged:true})},{w:card(3,90)});
 assert.equal(merged.w.seen,3);assert.equal(merged.w.flagged,true);
 const cleared=mergeProgress({w:card(1,10,{flagged:true})},{w:card(2,20,{flagged:true})},{w:card(3,90,{flagged:false})});
 assert.equal(cleared.w.flagged,false);
});
test('a reset is not undone by merging, unless the card was answered again elsewhere',()=>{
 const base={a:card(2,10),b:card(2,10)};
 assert.deepEqual(mergeProgress(base,{},{a:card(2,10),b:card(3,90)}),{b:card(3,90)});
 assert.deepEqual(mergeProgress(base,{a:card(2,10),b:card(3,90)},{}),{b:card(3,90)});
});
test('conflict resolution refuses invalid data and stops after repeated conflicts',()=>{
 assert.deepEqual(resolveConflict({},{a:card(1,5)},{b:card(1,6)}),{a:card(1,5),b:card(1,6)});
 assert.equal(resolveConflict({},{a:card(1,5)},{b:{seen:1,missed:2,streak:0}}),null);
 assert.equal(resolveConflict({},{a:card(1,5)},{b:card(1,6)},3),null);
});
test('a merged snapshot uploads cleanly on the next pass',async()=>{
 let remote={stats:{theirs:card(2,80)},revision:3};
 const client={from:()=>({select:()=>({eq:()=>({maybeSingle:async()=>({data:remote,error:null})})})}),
  rpc:async(_name,args)=>{if(args.expected_revision!==remote.revision)return {data:{saved:false,...remote},error:null};
   remote={stats:args.new_stats,revision:remote.revision+1};return {data:{saved:true,revision:remote.revision},error:null};}};
 const local={mine:card(1,70)};
 const first=await syncSnapshot(client,'one',local,{},2);
 assert.equal(first.kind,'conflict');
 const merged=resolveConflict({},local,first.stats);
 const second=await syncSnapshot(client,'one',merged,first.stats,first.revision);
 assert.equal(second.kind,'saved');assert.equal(second.revision,4);
 assert.deepEqual(second.stats,{mine:card(1,70),theirs:card(2,80)});
});
test('scheduling fields pass cloud validation; malformed ones do not',()=>{
 validStats({w:card(1,5,{box:2,due:9})});
 assert.throws(()=>validStats({w:card(1,5,{due:-1})}),/Invalid/);
 assert.throws(()=>validStats({w:card(1,5,{box:'2'})}),/Invalid/);
});
