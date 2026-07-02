import fs from 'fs';
import path from 'path';

const DOMAIN_FILES = [
  { file: 'domain-1-agentic-architecture.md', domain: 1, prefix: 'd1' },
  { file: 'domain-2-tool-design.md', domain: 2, prefix: 'd2' },
  { file: 'domain-3-claude-code.md', domain: 3, prefix: 'd3' },
  { file: 'domain-4-prompt-engineering.md', domain: 4, prefix: 'd4' },
  { file: 'domain-5-context-management.md', domain: 5, prefix: 'd5' },
];

const DOMAIN_NAMES = {
  1: 'Domain 1: Agentic Architecture',
  2: 'Domain 2: Tool Design & MCP',
  3: 'Domain 3: Claude Code',
  4: 'Domain 4: Prompt Engineering',
  5: 'Domain 5: Context Management',
};

function mdToHtml(md) {
  let html = md.trim();

  html = html.replace(/```mermaid\n[\s\S]*?```/g, '');
  html = html.replace(/```[\s\S]*?```/g, (block) => {
    const inner = block.replace(/```\w*\n?/, '').replace(/```$/, '');
    return `<pre><code>${inner.trim()}</code></pre>`;
  });

  html = html.replace(/^### (.+)$/gm, '<h4>$1</h4>');
  html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  html = html.replace(/`([^`]+)`/g, '<code>$1</code>');
  html = html.replace(/^> (.+)$/gm, '<div class="key-concept">$1</div>');
  html = html.replace(/^- (.+)$/gm, '<li>$1</li>');
  html = html.replace(/(<li>[\s\S]*?<\/li>)/g, (match) => {
    if (match.includes('<ul>')) return match;
    return `<ul>${match}</ul>`;
  });
  html = html.replace(/<\/ul>\s*<ul>/g, '');
  html = html.replace(/\n/g, ' ');

  return html;
}

function parseCardsFromFile(filePath, { domain, prefix }) {
  const content = fs.readFileSync(filePath, 'utf8');
  const cards = [];
  const blocks = content.split(/^## Card (\d+)\.(\d+):\s*/m).slice(1);

  for (let i = 0; i < blocks.length; i += 3) {
    const major = blocks[i];
    const minor = blocks[i + 1];
    const body = blocks[i + 2];
    if (!body) continue;

    const title = minor.trim();
    const questionMatch = body.match(/### Question\s*\n([\s\S]*?)(?=\n### Answer|\n---|\n## Card|$)/);
    const answerMatch = body.match(/### Answer\s*\n([\s\S]*?)(?=\n---|\n## Card|$)/);

    const question = questionMatch?.[1]?.trim() ?? '';
    const answerMd = answerMatch?.[1]?.trim() ?? '';
    const tags = [];

    if (body.includes('Anti-pattern')) tags.push('anti-pattern');
    if (body.includes('mermaid')) tags.push('diagram');

    cards.push({
      id: `${prefix}-${minor}`,
      domain,
      domainKey: `d${domain}`,
      domainName: DOMAIN_NAMES[domain],
      title,
      question,
      answer: mdToHtml(answerMd),
      tags,
    });
  }

  return cards;
}

export function parseAllCards(rootDir) {
  const cardsDir = path.join(rootDir, 'study-guides', 'learning-cards');
  const all = [];

  for (const { file, domain, prefix } of DOMAIN_FILES) {
    const filePath = path.join(cardsDir, file);
    if (fs.existsSync(filePath)) {
      all.push(...parseCardsFromFile(filePath, { domain, prefix }));
    }
  }

  return all;
}
