import { setupSearch } from './search.js';
import { setupThemeToggle } from './theme.js';

const PAGES = [
  { href: 'index.html', label: 'Dashboard' },
  { href: 'reader.html', label: 'Course' },
  { href: 'flashcards.html', label: 'Flashcards' },
  { href: 'practice.html', label: 'Practice' },
  { href: 'anti-patterns.html', label: 'Anti-Patterns' },
  { href: 'checklist.html', label: 'Checklist' },
];

export function renderNav(activePage) {
  const nav = document.getElementById('site-nav');
  if (!nav) return;

  nav.innerHTML = [
    ...PAGES.map((p) => `
      <a class="nav-link${p.href === activePage ? ' active' : ''}" href="${p.href}">${p.label}</a>
    `),
    '<button type="button" class="theme-toggle" id="theme-toggle"></button>',
  ].join('');

  setupThemeToggle();
  setupSearch('global-search', 'search-results');
}
