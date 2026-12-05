const languages=['vi','zh','ru'];

export function attachVocabularyTranslations(book,pack){
 if(pack?.version!==1||pack.book!==book.book||!Array.isArray(pack.cards))return book;
 const entries=new Map(pack.cards.filter(entry=>entry&&typeof entry.id==='string').map(entry=>[entry.id,entry]));
 return {...book,units:book.units.map(unit=>({...unit,vocab:unit.vocab.map(card=>{
  const entry=entries.get(card.id);
  if(entry?.ko!==card.ko||entry.en!==card.en||!languages.every(lang=>typeof entry.translations?.[lang]==='string'&&entry.translations[lang].trim()))return card;
  return {...card,translations:{...card.translations,...Object.fromEntries(languages.map(lang=>[lang,entry.translations[lang].trim()]))}};
 })}))};
}

export async function loadVocabularyTranslations(books,fetchJSON){
 let catalog;
 try{catalog=await fetchJSON('data/vocabulary-translations/catalog.json');}catch{return books;}
 if(catalog?.version!==1||!Array.isArray(catalog.books))return books;
 const output={...books};
 await Promise.all([...new Set(catalog.books)].filter(id=>typeof id==='string'&&/^[1-6][ab]$/.test(id)&&books[id]).map(async id=>{
  try{output[id]=attachVocabularyTranslations(books[id],await fetchJSON(`data/vocabulary-translations/${id}.json`));}catch{/* A missing optional pack keeps source meanings available. */}
 }));
 return output;
}
