// Home markup is separate from routing and quiz state.
export function homeView({data, selected, units, bookLevel, stats, dueCount = 0, streak, vocab, grammar, session, banner, chaptersOpen, optionsOpen = false, esc}) {
  const books = data.registry.filter(b => b.id.replace(/[ab]$/i, '') === bookLevel);
  const cards = books.map(b => {
    const words = vocab.filter(c => c.book === b.id);
    const mastered = words.filter(c => (stats[c.id]?.streak || 0) >= streak).length;
    const questions = grammar.filter(c => c.book === b.id);
    const seen = questions.reduce((n,c) => n + (stats[c.id]?.seen || 0),0);
    const missed = questions.reduce((n,c) => n + (stats[c.id]?.missed || 0),0);
    return `<label class="book"><input type="checkbox" data-book="${esc(b.id)}" ${selected.has(b.id)?'checked':''} ${b.available?'':'disabled'}><span class="book-letter">${esc(b.id.slice(-1).toUpperCase())}</span><strong>${esc(b.title)}</strong><small>${b.available?`${words.length?Math.round(mastered/words.length*100):0}% vocab mastered · ${seen?Math.round((seen-missed)/seen*100)+'%':'—'} grammar accuracy`:'Coming soon'}</small></label>`;
  }).join('');
  const chapters = [...selected].flatMap(id => (data.books[id]?.units || []).map(u => {
    const key = `${id}:${u.unit}`;
    return `<div class="chapter-row"><label><input type="checkbox" data-unit="${esc(key)}" ${units.has(key)?'checked':''}><span><strong>${esc(id.toUpperCase())} · <span>Chapter</span> ${u.unit}</strong><span lang="ko">${esc(u.title)}</span></span></label><div class="chapter-actions"><button class="secondary" data-chapter="${esc(key)}" data-practice="learn">Learn</button><button class="secondary" data-chapter="${esc(key)}" data-practice="vocab">Vocabulary</button><button class="secondary" data-chapter="${esc(key)}" data-practice="grammar">Grammar</button></div></div>`;
  })).join('');
  const levels = [...new Set(data.registry.filter(b => b.available).map(b => b.id.replace(/[ab]$/i, '')))];
  // Level sits directly above the books it filters, as plain buttons: one tap,
  // large targets, and the current level announced through aria-pressed.
  const levelTabs = `<div class="level-tabs" role="group" aria-label="Level"><span class="level-tabs-label">Level</span>${levels.map(level => `<button type="button" class="level-tab${level===bookLevel?'':' secondary'}" data-level="${esc(level)}" aria-pressed="${level===bookLevel}">${esc(level)}</button>`).join('')}</div>`;
  const unfinished = session && !(session.type==='learn' && session.phase==='complete');
  // One suggested action, most useful first: finish what is open, then what is due.
  const next = unfinished
    ? '<div><p class="eyebrow">Next step</p><h2>Pick up where you left off</h2><p>Your unfinished session is saved on this device.</p></div><button id="resume">Resume unfinished session</button>'
    : dueCount
      ? `<div><p class="eyebrow">Next step</p><h2><strong>${dueCount}</strong> <span>words are due for review</span></h2><p>A short round keeps what you have learned.</p></div><button id="due-primary">Review due words</button>`
      : '<div><p class="eyebrow">Next step</p><h2>Learn a chapter</h2><p>Learn three words together, then practise only those words.</p></div><button id="learn-primary">Learn vocabulary</button>';
  return `<p class="eyebrow">For SNU students</p><h1>A little practice.<br>A little more confidence.</h1><section class="panel next-step">${next}</section>${banner}
  <section class="panel"><div class="section-heading"><h2>01 · Choose your books</h2></div>${levelTabs}<div class="book-options">${cards}</div>
    <div class="selected-books"><small>Selected books</small> ${selected.size?[...selected].map(id=>`<button class="book-chip secondary" data-remove-book="${esc(id)}" aria-label="Remove ${esc(id.toUpperCase())}">${esc(id.toUpperCase())} ×</button>`).join(''):'<small>No book selected</small>'}</div>
    <details id="chapters" class="chapter-picker" ${chaptersOpen?'open':''}><summary><span>Choose chapters</span><small><span>Optional</span> · ${units.size?`<span>Selected chapters</span>: ${units.size}`:'<span>All chapters</span>'}</small></summary><div class="chapter-content"><p class="chapter-help">Select chapters for the main quiz buttons, or start a chapter directly below. Vocabulary uses the difficulty and direction selected in your practice settings.</p><button id="all-chapters" class="secondary">Use all chapters</button>${chapters||'<p>No book selected</p>'}</div></details>
  </section>
  <section class="panel"><h2>02 · Choose your practice</h2>
  <div class="actions practice-actions"><button id="learn">Learn vocabulary</button><button id="vocab">Vocabulary Quiz</button><button id="grammar">Grammar Quiz</button></div>
  <div class="actions practice-actions"><button id="due" class="secondary" ${dueCount?'':'disabled'}><span>Review due words</span> · ${dueCount}</button><button id="weak" class="secondary">Weak words</button><a id="review" class="button secondary" href="#review">Saved vocabulary</a></div>
  <label class="difficulty-field"><span>Vocabulary difficulty</span><select id="level"><option value="standard">Easy</option><option value="hard">Hard</option></select></label><p id="level-description" role="status"></p>
  <details class="practice-options" ${optionsOpen?'open':''}><summary>Practice options</summary><div class="practice-grid">
    <label><span>Vocabulary direction</span><select id="direction"><option value="ko">Korean → English</option><option value="en">English → Korean</option><option value="mixed">Mixed</option></select></label>
    <label><span>Vocabulary mode</span><select id="mode"><option value="mcq">Multiple choice (4 options)</option><option value="self">Flashcards / self-mark</option><option value="typed">Typed answers</option></select></label>
    <label><span>Grammar length</span><select id="length"><option>10</option><option>20</option><option value="all">All</option></select></label>
    <label class="pattern-field"><span>Grammar pattern</span><select id="pattern"><option value="">All patterns</option>${[...new Map(grammar.filter(c=>selected.has(c.book)&&(!units.size||units.has(`${c.book}:${c.unit}`))).map(c=>[c.patternId,c])).values()].map(c=>`<option value="${esc(c.patternId)}">${esc(c.pattern)}</option>`).join('')}</select></label>
  </div></details>
  <small>Weak words: previously missed or flagged cards, ordered by lifetime miss rate. Flagged words also appear in your next vocabulary round.</small><br><small>Review due words: words you have answered before that are scheduled for review today, from every book, up to 30 at a time.</small></section>`;
}
