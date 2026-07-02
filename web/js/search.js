let indexData = null;
let miniSearch = null;

async function loadIndex() {
  if (indexData) return indexData;
  const res = await fetch('data/search-index.json');
  indexData = await res.json();
  return indexData;
}

function tokenize(text) {
  return text.toLowerCase().split(/[^a-z0-9]+/).filter((t) => t.length > 2);
}

function buildSimpleIndex(records) {
  return records.map((r) => ({
    ...r,
    tokens: new Set([...tokenize(r.title), ...tokenize(r.body)]),
  }));
}

export async function initSearch() {
  const records = await loadIndex();
  miniSearch = buildSimpleIndex(records);
}

function scoreRecord(record, queryTokens) {
  let score = 0;
  const titleLower = record.title.toLowerCase();
  const bodyLower = record.body.toLowerCase();
  for (const token of queryTokens) {
    if (titleLower.includes(token)) score += 3;
    if (bodyLower.includes(token)) score += 1;
    if (record.tokens.has(token)) score += 2;
  }
  return score;
}

export async function search(query, limit = 12) {
  if (!miniSearch) await initSearch();
  const queryTokens = tokenize(query);
  if (!queryTokens.length) return [];

  const results = miniSearch
    .map((r) => ({ ...r, score: scoreRecord(r, queryTokens) }))
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);

  return results;
}

export function renderSearchResults(container, results) {
  if (!results.length) {
    container.innerHTML = '<div class="search-result-item">No results</div>';
    container.classList.add('open');
    return;
  }

  const grouped = {};
  for (const r of results) {
    if (!grouped[r.type]) grouped[r.type] = [];
    grouped[r.type].push(r);
  }

  const typeLabels = {
    course: 'Course',
    flashcard: 'Flashcards',
    question: 'Practice',
    'anti-pattern': 'Anti-Patterns',
    checklist: 'Checklist',
  };

  container.innerHTML = Object.entries(grouped).map(([type, items]) => `
    <div class="search-group-title">${typeLabels[type] || type}</div>
    ${items.map((item) => `
      <a class="search-result-item" href="${item.url}">
        <div class="search-result-type">${typeLabels[type] || type}</div>
        <div>${item.title.slice(0, 80)}${item.title.length > 80 ? '…' : ''}</div>
      </a>
    `).join('')}
  `).join('');

  container.classList.add('open');
}

export function setupSearch(inputId, resultsId) {
  const input = document.getElementById(inputId);
  const results = document.getElementById(resultsId);
  if (!input || !results) return;

  let debounce;
  input.addEventListener('input', () => {
    clearTimeout(debounce);
    debounce = setTimeout(async () => {
      const q = input.value.trim();
      if (q.length < 2) {
        results.classList.remove('open');
        return;
      }
      const hits = await search(q);
      renderSearchResults(results, hits);
    }, 200);
  });

  document.addEventListener('click', (e) => {
    if (!input.contains(e.target) && !results.contains(e.target)) {
      results.classList.remove('open');
    }
  });
}
