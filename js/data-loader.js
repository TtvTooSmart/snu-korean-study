import {loadVocabularyTranslations} from './vocabulary-translations.js';
import {loadVocabularyImages} from './vocabulary-images.js';
import {normalizeTheme,themes} from './preferences.js';
import {get,save,restore,defaults} from './storage.js';
function validateVocabSource(v){
 const unitList=x=>Array.isArray(x)&&x.every(n=>Number.isInteger(n)&&n>0);
 if(v.relatedUnits!=null&&!unitList(v.relatedUnits))throw Error('Related units must be an array of positive unit numbers.');
 const source=s=>{
  if(!s||typeof s!=='object')throw Error('Each vocabulary source must be an object.');
  if(s.sourceType!=null&&!['student-book','workbook'].includes(s.sourceType))throw Error('Source type must be student-book or workbook.');
  if(s.sourcePage!=null&&(!Number.isInteger(s.sourcePage)||s.sourcePage<1))throw Error('Source page must be a positive printed page number.');
  if(s.subchapter!=null&&typeof s.subchapter!=='string')throw Error('Subchapter must be text.');
  if(s.units!=null&&!unitList(s.units))throw Error('Source units must be an array of positive unit numbers.');
  if(s.gloss!=null&&typeof s.gloss!=='string')throw Error('Source gloss must be text.');
 };
 source(v);
 if(v.sources!=null){if(!Array.isArray(v.sources))throw Error('Vocabulary sources must be an array.');v.sources.forEach(s=>{source(s);if(!s.sourcePage)throw Error('Each vocabulary source needs a printed page number.');});}
}
export function validateBook(b){if(!b||typeof b.book!=='string'||!/^[a-z0-9-]+$/i.test(b.book)||!Array.isArray(b.units))throw Error('Expected a book ID and units array.');const ids=new Set();const id=x=>{if(typeof x!=='string'||!x||ids.has(x)||['__proto__','constructor','prototype'].includes(x))throw Error('IDs must be unique, nonempty, safe strings.');ids.add(x);};const str=(v,label)=>{if(typeof v!=='string'||!v.trim())throw Error(`${label} must be nonempty text.`);};const units=new Set();for(const u of b.units){if(!Number.isInteger(u.unit)||u.unit<1||units.has(u.unit))throw Error('Unit numbers must be unique positive integers.');units.add(u.unit);str(u.title,'Unit title');if(!Array.isArray(u.vocab)||!Array.isArray(u.grammar))throw Error('Each unit needs vocab and grammar arrays.');for(const v of u.vocab){validateVocabSource(v);if(v.translations!=null){if(typeof v.translations!=='object'||Array.isArray(v.translations))throw Error('Translations must be an object with vi, zh or ru text.');for(const [lang,text] of Object.entries(v.translations)){if(!['vi','zh','ru'].includes(lang))throw Error('Supported translation languages: vi, zh, ru.');str(text,'Translation');}}if(v.difficulty!=null&&!['standard','hard'].includes(v.difficulty))throw Error('Vocabulary difficulty must be standard or hard.');id(v.id);str(v.ko,'Korean word');str(v.en,'English meaning');if(v.example!=null&&typeof v.example!=='string')throw Error('Examples must be text.');}for(const g of u.grammar){id(g.id);str(g.pattern,'Pattern');str(g.meaning,'Meaning');if(!Array.isArray(g.questions))throw Error('Questions must be an array.');for(const q of g.questions){id(q.id);str(q.prompt,'Prompt');str(q.answer,'Answer');str(q.explanation,'Explanation');if(!['mcq','fill'].includes(q.type))throw Error('Question type must be mcq or fill.');if(q.type==='mcq'&&(!Array.isArray(q.choices)||q.choices.length!==4||q.choices.some(c=>typeof c!=='string')||!q.choices.includes(q.answer)||new Set(q.choices).size!==4))throw Error('MCQ requires four distinct choices including its answer.');}}}return b;}
export function merge(base,extra){const out=structuredClone(base);for(const u of extra.units){let target=out.units.find(x=>x.unit===u.unit);if(!target){out.units.push(structuredClone(u));continue;}for(const key of ['vocab','grammar']){const map=new Map(target[key].map(x=>[x.id,x]));u[key].forEach(x=>{const old=map.get(x.id);if(key==='vocab'&&old&&(old.ko!==x.ko||old.en!==x.en)){if(!x.translations)delete old.translations;if(!x.image)delete old.image;}map.set(x.id,key==='vocab'&&old?{...old,...x}:x);});target[key]=[...map.values()];}}return out;}
export async function load({includeImports=true}={}){const fetchJSON=async p=>{const r=await fetch(p,{cache:'no-cache'});if(!r.ok)throw Error(`Cannot load ${p}: ${r.status}`);return r.json();};const registry=await fetchJSON('data/books.json');let books={};await Promise.all(registry.filter(b=>b.available).map(async b=>books[b.id]=validateBook(await fetchJSON(`data/${b.id}.json`))));books=await loadVocabularyTranslations(books,fetchJSON);for(const b of includeImports?get().imports:[]){validateBook(b);books[b.book]=merge(books[b.book]||{book:b.book,units:[]},b);if(!registry.some(x=>x.id===b.book))registry.push({id:b.book,title:`Korean ${b.book.toUpperCase()}`,available:true});else registry.find(x=>x.id===b.book).available=true;}return {registry,books:await loadVocabularyImages(books,fetchJSON)};}
// On-demand library. The home screen needs only the registry and the books in
// use; each book file (with its optional translation and image packs) is fetched
// once, when first needed. File formats are identical to load() above.
const fetchFile=async p=>{const r=await fetch(p,{cache:'no-cache'});if(!r.ok)throw Error(`Cannot load ${p}: ${r.status}`);return r.json();};
const catalogs=new Map(),pending=new Map();
// The pack loaders re-read their catalog on every call; share one request.
const fetchShared=p=>{
 if(!p.endsWith('/catalog.json'))return fetchFile(p);
 if(!catalogs.has(p))catalogs.set(p,fetchFile(p).catch(e=>{catalogs.delete(p);throw e;}));
 return catalogs.get(p);
};
export async function loadRegistry({includeImports=true}={}){
 const registry=await fetchFile('data/books.json');
 const packaged=new Set(registry.filter(b=>b.available).map(b=>b.id));
 for(const b of includeImports?get().imports:[]){
  const entry=registry.find(x=>x.id===b.book);
  if(entry)entry.available=true;else registry.push({id:b.book,title:`Korean ${b.book.toUpperCase()}`,available:true});
 }
 return {registry,packaged};
}
async function loadOne(id,packaged,includeImports){
 let book=packaged?validateBook(await fetchFile(`data/${id}.json`)):{book:id,units:[]};
 if(packaged)book=(await loadVocabularyTranslations({[id]:book},fetchShared))[id];
 const extra=includeImports?get().imports.find(b=>b.book===id):null;
 if(extra){validateBook(extra);book=merge(book,extra);}
 return (await loadVocabularyImages({[id]:book},fetchShared))[id];
}
// Returns {id: book} for the requested IDs. Concurrent requests share a fetch,
// and a failed book is retried on the next request instead of being cached.
export async function loadBooks(ids,packaged,{includeImports=true}={}){
 const out={};
 await Promise.all([...new Set(ids)].map(async id=>{
  const key=`${includeImports}:${id}`;
  if(!pending.has(key))pending.set(key,loadOne(id,packaged.has(id),includeImports).finally(()=>pending.delete(key)));
  out[id]=await pending.get(key);
 }));
 return out;
}
// Books that hold any of a learner's saved statistics, by ID prefix. Null means
// an ID could not be attributed, so the caller should load the whole library.
export function booksWithStats(stats,ids){
 const found=new Set(),sorted=[...ids].sort((a,b)=>b.length-a.length);
 for(const key of Object.keys(stats||{})){
  const id=sorted.find(book=>key.startsWith(book+'-'));
  if(!id)return null;
  found.add(id);
 }
 return found;
}
export function importBooks(raw){const list=Array.isArray(raw)?raw:[raw];list.forEach(validateBook);const imports=structuredClone(get().imports);for(const b of list){const i=imports.findIndex(x=>x.book===b.book);if(i<0)imports.push(b);else imports[i]=merge(imports[i],b);}get().imports=imports;save();}
// RFC-style quoted fields, embedded commas/newlines, escaped quotes and BOM.
export function csv(text,book){const rows=[];let row=[],field='',quoted=false;for(let i=0;i<text.length;i++){const c=text[i];if(c==='"'){if(quoted&&text[i+1]==='"'){field+='"';i++;}else quoted=!quoted;}else if(!quoted&&(c===','||c==='\n')){row.push(field.replace(/\r$/,''));field='';if(c==='\n'){rows.push(row);row=[];}}else field+=c;}if(quoted)throw Error('CSV has an unclosed quote.');row.push(field.replace(/\r$/,''));rows.push(row);const header=rows.shift().map(x=>x.replace(/^\uFEFF/,'').trim());for(const key of ['book','unit','ko','en','example'])if(!header.includes(key))throw Error(`CSV is missing column: ${key}`);const b={book,units:[]};rows.filter(r=>r.some(x=>x.trim())).forEach((r,i)=>{const x=Object.fromEntries(header.map((h,j)=>[h,r[j]||'']));if(x.book.toLowerCase()!==book)throw Error(`Row ${i+2}: book must match ${book}.`);let u=b.units.find(u=>u.unit===Number(x.unit));if(!u){u={unit:Number(x.unit),title:`Unit ${x.unit}`,vocab:[],grammar:[]};b.units.push(u);}u.vocab.push({id:`${book}-import-${x.unit}-${encodeURIComponent(x.ko.trim())}`,ko:x.ko.trim(),en:x.en.trim(),example:x.example});});return validateBook(b);}
export function backup(data){if(data?.version!==1||!Array.isArray(data.imports)||!data.stats||typeof data.stats!=='object'||Array.isArray(data.stats))throw Error('Not a valid version 1 backup.');data.imports.forEach(validateBook);const s=data.settings;if(!s||![1,2,3].includes(s.streak)||!Number.isInteger(s.min)||!Number.isInteger(s.max)||s.min<0||s.max<s.min||s.max>100||!['ko','en','mixed'].includes(s.direction)||!['self','typed','mcq'].includes(s.mode)||!['auto','light','dark',...themes].includes(s.theme))throw Error('Invalid backup settings.');for(const [id,v] of Object.entries(data.stats)){if(['__proto__','constructor','prototype'].includes(id)||!v||![v.seen,v.missed,v.streak].every(n=>Number.isInteger(n)&&n>=0)||v.missed>v.seen)throw Error('Invalid card progress in backup.');}restore({version:1,imports:data.imports,stats:data.stats,settings:{...defaults,...s,theme:normalizeTheme(s.theme)},session:null,vocabChoiceUpgrade:true,koreanDirectionDefault:true});}
