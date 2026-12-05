import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {attachVocabularyImages,loadVocabularyImages,vocabularyImage} from '../js/vocabulary-images.js';
const read=path=>JSON.parse(fs.readFileSync(new URL('../'+path,import.meta.url),'utf8'));
const bytes=path=>fs.readFileSync(new URL('../'+path,import.meta.url));
const fixture=(id='1b',unit=9)=>{
 const card={id:id+'-test',ko:'우산',en:'umbrella',difficulty:'standard'};
 const book={book:id,units:[{unit,vocab:[card],grammar:[]}]};
 const entry={...card,src:'assets/vocabulary/'+id+'/u'+unit+'/umbrella.jpg',alt:'Umbrella',status:'ready'};
 const manifest={version:1,book:id,unit,cards:[entry]};
 return {book,card,entry,manifest};
};
const cardAt=b=>b.units[0].vocab[0];

test('A and B image packs preserve existing card data and show a local image',()=>{
 for(const id of ['1a','1b','2b','6b']){
  const {book,card,manifest,entry}=fixture(id);
  const actual=cardAt(attachVocabularyImages(book,manifest));
  assert.deepEqual(actual,{...card,image:{status:'ready',src:entry.src,alt:entry.alt}});
  assert.equal(cardAt(book).image,undefined);
  assert.ok(vocabularyImage(actual,String,{concealAnswer:true}).includes('alt="Vocabulary illustration"'));
 }
});
test('wrong book, unsafe path and coerced nonstring paths fail closed',()=>{
 const {book,entry,manifest}=fixture();
 for(const src of ['assets/vocabulary/1a/u9/umbrella.jpg','assets/vocabulary/1b/u8/umbrella.jpg','assets/vocabulary/1b/u9/../umbrella.jpg','https://example.com/umbrella.jpg',[entry.src]])assert.equal(cardAt(attachVocabularyImages(book,{...manifest,cards:[{...entry,src}]})).image,undefined);
 assert.equal(attachVocabularyImages(book,{...manifest,book:'1a'}),book);
 assert.equal(cardAt(attachVocabularyImages(book,{...manifest,cards:[{...entry,en:'wrong meaning'}]})).image,undefined);
});
test('missing optional A pack does not block a valid B pack',async()=>{
 const a=fixture('1a'),b=fixture('1b');
 const out=await loadVocabularyImages({'1a':a.book,'1b':b.book},async path=>{
  if(path.endsWith('catalog.json'))return {version:1,books:['1a','1b','1b','7b']};
  if(path.endsWith('/1b.json'))return {version:1,book:'1b',chapters:[b.manifest]};
  throw new Error('not found');
 });
 assert.equal(out['1a'],a.book);
 assert.equal(cardAt(out['1b']).image.src,b.entry.src);
});
test('reviewed reused assets have identical bytes and exact meanings without changing card IDs or other fields',async()=>{
 const ids=['1a','1b','2a','2b'];
 const books=Object.fromEntries(ids.map(id=>[id,read('data/'+id+'.json')]));
 const source=read('data/vocabulary-images/1a.json');
 const sourceById=new Map(source.chapters.flatMap(ch=>ch.cards).map(c=>[c.id,c]));
 const output=await loadVocabularyImages(books,async path=>read(path));
 for(const id of ids.slice(1)){
  const pack=read('data/vocabulary-images/'+id+'.json');
  assert.equal(pack.book,id);
  const entries=new Map(pack.chapters.flatMap(ch=>ch.cards).map(c=>[c.id,c]));
  assert.ok(entries.size>0);
  for(const [i,unit] of books[id].units.entries()){
   assert.deepEqual(output[id].units[i].grammar,unit.grammar);
   for(const [j,card] of unit.vocab.entries()){
    const {image,...unchanged}=output[id].units[i].vocab[j];
    assert.deepEqual(unchanged,card);
    const entry=entries.get(card.id);
    if(!entry){assert.equal(image,undefined);continue;}
    assert.equal(entry.ko,card.ko);
    assert.equal(entry.en,card.en);
    assert.equal(image?.src,entry.src);
    assert.ok(bytes(entry.src).length>1000);
    if(entry.sourceCardId){
     const src=sourceById.get(entry.sourceCardId);
     assert.equal(src.status,'ready');
     assert.equal(src.ko,card.ko);
     assert.equal(src.en,card.en);
     assert.equal(src.alt,entry.alt);
     assert.equal(src.src,entry.sourceAsset);
     assert.deepEqual(bytes(entry.src),bytes(entry.sourceAsset));
    }
   }
  }
 }
});
