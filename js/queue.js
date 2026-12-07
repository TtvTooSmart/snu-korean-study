// Pure queue transitions; injected RNG keeps tests deterministic.
export function shuffle(items,rng=Math.random){const a=[...items];for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
export function advance(queue,streaks,correct,needed=1,min=3,max=8,rng=Math.random){const [id,...rest]=queue;const next={...streaks,[id]:correct?(streaks[id]||0)+1:0};if(next[id]<needed){const lo=Math.min(min,rest.length),hi=Math.min(max,rest.length);rest.splice(lo+Math.floor(rng()*(hi-lo+1)),0,id);}return {queue:rest,streaks:next};}
export function again(deck,misses={},flags={},onlyMissed=false,rng=Math.random){return shuffle(deck.filter(c=>!onlyMissed||misses[c.id]>0||flags[c.id]),rng);}
// Typed answers ignore case, spacing, punctuation, bracketed notes and a leading
// "to"/"to be"/article. Distinct words still have to be spelled correctly: many
// glosses differ by one letter (season/reason), so there is no typo tolerance.
const strict=s=>s.normalize('NFC').trim().toLocaleLowerCase().replace(/\s+/g,' ');
const loose=s=>strict(strict(s).replace(/\([^)]*\)|\[[^\]]*\]/g,' ').replace(/['’]/g,'').replace(/[.,!?~…·"“”\-]/g,' ')).replace(/^(to be|to|be|a|an|the) (?=\S)/,'');
export function matches(value,answer){
 const typed=strict(value);if(!typed)return false;
 const options=answer.split(/[;/]/).map(strict).filter(Boolean);
 if(options.includes(typed))return true;
 const relaxed=loose(value);
 return !!relaxed&&options.some(option=>loose(option)===relaxed);
}
// Display-only: stored glosses such as "wish;hope" are identity keys for saved
// sessions, translations and image manifests, so only the rendered text changes.
export function gloss(text){return String(text??'').split(/\s*;\s*/).filter(Boolean).join('; ');}
