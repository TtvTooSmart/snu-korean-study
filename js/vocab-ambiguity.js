import {ambiguityGroups as groups} from './vocab-senses.js';
import {reviewedEnglishAnswers} from './vocab-answers.js';
import {meaning} from './vocab-language.js';
// Reviewed ambiguous senses excluded from distractors. Typed aliases are separately reviewed in vocab-answers.js.
const senseGroups=new Map();
for(const group of groups)for(const sense of group.senses){
 const entries=senseGroups.get(sense)||[];entries.push(group);senseGroups.set(sense,entries);
}
const normalize=value=>value.normalize('NFKC').toLocaleLowerCase().replace(/[’‘]/g,"'").replace(/\s+/g,' ').trim().replace(/[.!?]+$/g,'');
const optionalEnglish=/^(s|es|ies|eye|over|of|to|a|an|the)$/i;
export function meaningAliases(value,language='en'){
 const aliases=new Set();
 for(const part of String(value||'').split(/[;/]/)){
  const forms=[part];
  const parentheses=[...part.matchAll(/\(([^()]*)\)/g)];
  if(parentheses.every(match=>language==='ko'?!/^(안|못|않|없)/.test(match[1].trim()):optionalEnglish.test(match[1].trim()))){
   forms.push(part.replace(/\([^()]*\)/g,''),part.replace(/[()]/g,''));
  }
  for(const form of forms){const text=normalize(form);if(text)aliases.add(text);}
 }
 return aliases;
}
const englishAnswers=card=>meaningAliases([card.en,...reviewedEnglishAnswers(card)].join(';'));
const intersects=(a,b)=>[...a].some(value=>b.has(value));
export function meaningsOverlap(a,b,language='en',direction='ko'){
 if(!a||!b)return true;
 if(direction==='ko'&&intersects(englishAnswers(a),englishAnswers(b)))return true;
 const aGroups=senseGroups.get(a.ko+'\0'+a.en)||[],bKey=b.ko+'\0'+b.en;
 if(aGroups.some(group=>group.directions.includes(direction)&&group.senses.includes(bKey)))return true;
 if(a.ko&&b.ko&&intersects(meaningAliases(a.ko,'ko'),meaningAliases(b.ko,'ko')))return true;
 return intersects(meaningAliases(meaning(a,language),language),meaningAliases(meaning(b,language),language));
}
export function distinctMeanings(cards,language='en',direction='ko'){
 return cards.every((card,index)=>cards.slice(0,index).every(other=>!meaningsOverlap(card,other,language,direction)));
}
