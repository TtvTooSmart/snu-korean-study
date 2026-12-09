import {meaning} from './vocab-language.js';
import {gloss} from './queue.js';

// The existing flag is the folder membership. Correct answers never remove it,
// and stale IDs are ignored when a textbook/import is no longer available.
export function savedVocabulary(cards,stats={}) {
 const seen=new Set();
 return cards.filter(card=>{
  if(!card?.id||!stats?.[card.id]?.flagged||seen.has(card.id))return false;
  seen.add(card.id);return true;
 });
}

// One book per saved-word session, including words flagged with Practise this again.
export function reviewSelection(cards,stats={},preferred='') {
 const all=savedVocabulary(cards,stats);
 const books=[...new Set(cards.map(card=>card.book).filter(Boolean))].sort((a,b)=>a.localeCompare(b,undefined,{numeric:true}));
 const book=books.includes(preferred)?preferred:(all[0]?.book||books[0]||'');
 return {book,books,cards:all.filter(card=>card.book===book),counts:Object.fromEntries(books.map(id=>[id,all.filter(card=>card.book===id).length]))};
}

export function reviewView(cards,stats,esc,language='en',preferred='') {
 const scope=reviewSelection(cards,stats,preferred),saved=scope.cards;
 return `<a href="#home">← Back to home</a><p class="eyebrow">Saved vocabulary</p><h1>Saved vocabulary</h1><p>Saved words stay here until you remove them.</p><p>Your saved words also remain in normal vocabulary practice.</p><p>Saved and practise-again words are separated by book.</p>${scope.books.length?`<label class="review-book-filter"><span>Book</span><select id="review-book">${scope.books.map(id=>`<option value="${esc(id)}" ${id===scope.book?'selected':''}>${esc(id.toUpperCase())} (${scope.counts[id]})</option>`).join('')}</select></label>`:''}<div class="review-toolbar"><p><strong>${saved.length}</strong> <span>saved words</span></p><button id="practice-review" type="button" ${saved.length?'':'disabled'}>Practise saved words</button></div>${saved.length?`<div class="review-list">${saved.map(card=>{
  const translated=meaning(card,language);
  return `<article class="review-word"><p class="review-source"><span>Book</span> ${esc((card.book||'').toUpperCase())} · <span>Chapter</span> ${esc(card.unit??'')} · <span>${card.difficulty==='hard'?'Hard':'Easy'}</span></p><div data-vocab-localized><h2 lang="ko">${esc(card.ko)}</h2><p class="review-en" lang="en">${esc(gloss(card.en))}</p>${language!=='en'&&translated!==card.en?`<p class="review-translation" lang="${esc(language)}">${esc(gloss(translated))}</p>`:''}${card.example?`<p class="review-example" lang="ko">${esc(card.example)}</p>`:''}</div><button type="button" class="secondary" data-remove-review="${esc(card.id)}">Remove from review</button></article>`;
 }).join('')}</div>`:'<section class="panel review-empty"><h2>No saved vocabulary yet.</h2><p>Save words with “Practise this again” or the save button in Learn mode.</p></section>'}`;
}
