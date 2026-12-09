const validBookId = id => typeof id === 'string' && /^[1-6][ab]$/.test(id);
const safeImage = image => image && typeof image.src === 'string' && /^assets\/vocabulary\/[1-6][ab]\/u[1-9][0-9]*\/[a-z0-9-]+\.jpg$/.test(image.src) && typeof image.alt === 'string' && image.alt.trim();

// Learners who want pure recall can keep pictures folded away, like the grammar hint.
let hiddenByDefault=false;
export function setVocabularyImagesHidden(value){hiddenByDefault=!!value;}

// Only reviewed local assets appear. Missing images occupy no layout space.
export function vocabularyImage(card, esc, {concealAnswer=false}={}) {
 const image=card.image;
 if(!safeImage(image)||image.status!=='ready')return '';
 const alt=concealAnswer?'Vocabulary illustration':image.alt;
 const toggle=`<button type="button" class="vocab-image-toggle" data-image-toggle aria-expanded="${!hiddenByDefault}"><span>${hiddenByDefault?'Show image':'Hide image'}</span></button>`;
 return `${toggle}<button type="button" class="vocab-illustration" data-vocab-image${hiddenByDefault?' hidden':''} data-image-src="${esc(image.src)}" data-image-alt="${esc(alt)}" aria-label="${esc('Enlarge illustration: '+alt)}"><img src="${esc(image.src)}" alt="${esc(alt)}" width="384" height="384" loading="lazy" decoding="async"></button>`;
}

export function attachVocabularyImages(book,manifest){
 if(manifest?.version!==1||!validBookId(manifest.book)||manifest.book!==book.book||!book.units.some(unit=>unit.unit===manifest.unit)||!Array.isArray(manifest.cards))return book;
 if(!manifest.cards.some(entry=>book.units.find(unit=>unit.unit===manifest.unit).vocab.some(card=>entry?.id===card.id)))return book;
 const entries=new Map(manifest.cards.filter(entry=>entry&&typeof entry.id==='string').map(entry=>[entry.id,entry]));
 const localPrefix=`assets/vocabulary/${book.book}/u${manifest.unit}/`;
 const validSource=(entry,card)=>entry.src.startsWith(localPrefix)||book.units.some(unit=>unit.vocab.some(source=>source.id===entry.reuseFrom&&source.ko===card.ko&&source.en===card.en&&source.image?.src===entry.src));
 return {...book,units:book.units.map(unit=>({...unit,vocab:unit.vocab.map(card=>{
  const entry=entries.get(card.id);
  return entry?.status==='ready'&&entry.ko===card.ko&&entry.en===card.en&&unit.unit===manifest.unit&&safeImage(entry)&&validSource(entry,card)?{...card,image:{status:'ready',src:entry.src,alt:entry.alt}}:card;
 })}))};
}

export function initVocabularyImages(root=document){
 root.addEventListener('error',event=>{
  const image=event.target;
  if(image.tagName==='IMG'){
   const button=image.closest('[data-vocab-image]');
   if(button){
    button.hidden=true;button.dataset.failed='';
    if(button.previousElementSibling?.matches('[data-image-toggle]'))button.previousElementSibling.hidden=true;
   }
  }
 },true);
 root.addEventListener('click',event=>{
  const toggle=event.target.closest('[data-image-toggle]');
  if(toggle){
   const picture=toggle.nextElementSibling;
   if(!picture?.matches('[data-vocab-image]')||'failed' in picture.dataset)return;
   const show=picture.hidden;
   picture.hidden=!show;toggle.setAttribute('aria-expanded',String(show));
   toggle.firstElementChild.textContent=show?'Hide image':'Show image';
   return;
  }
  const button=event.target.closest('[data-vocab-image]');
  if(!button||button.hidden)return;
  const dialog=document.createElement('dialog');dialog.className='vocab-image-dialog';
  dialog.setAttribute('aria-label','Vocabulary illustration');
  const close=document.createElement('button');close.type='button';close.textContent='Close';close.className='secondary';
  const image=document.createElement('img');image.src=button.dataset.imageSrc;image.alt=button.dataset.imageAlt;
  const caption=document.createElement('p');caption.textContent=button.dataset.imageAlt;
  image.onerror=()=>{image.hidden=true;caption.textContent='This illustration could not load. Please close and try again.';};
  dialog.append(close,image,caption);document.body.append(dialog);
  close.onclick=()=>dialog.close();
  dialog.addEventListener('close',()=>{dialog.remove();if(button.isConnected)button.focus();},{once:true});
  dialog.showModal();close.focus();
 });
}


// An unavailable optional image pack must never block the textbook library.
export async function loadVocabularyImages(books,fetchJSON){
 let catalog;
 try{catalog=await fetchJSON('data/vocabulary-images/catalog.json');}catch{return books;}
 if(catalog?.version!==1||!Array.isArray(catalog.books))return books;
 const output={...books};
 await Promise.all([...new Set(catalog.books)].filter(id=>validBookId(id)&&books[id]).map(async id=>{
  try{
   const pack=await fetchJSON(`data/vocabulary-images/${id}.json`);
   if(pack?.version!==1||pack.book!==id||!Array.isArray(pack.chapters))return;
   output[id]=pack.chapters.reduce((book,manifest)=>attachVocabularyImages(book,manifest),books[id]);
  }catch{/* Keep the full text-only book available if its image pack fails. */}
 }));
 return output;
}
