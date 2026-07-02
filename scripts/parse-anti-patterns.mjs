import fs from 'fs';
import path from 'path';

const DOMAIN_LABELS = {
  D1: 1,
  D2: 2,
  D3: 3,
  D4: 4,
  D5: 5,
  'D3/D4': 3,
  'D2/D5': 2,
};

function parseIndexAntiPatterns(content) {
  const section = content.match(/## Master Anti-Pattern List[\s\S]*?\n\n([\s\S]*?)\n\n## Official Sources/);
  if (!section) return [];

  const items = [];
  const lines = section[1].split('\n').filter((l) => /^\d+\./.test(l));

  const domainHints = [
    { domain: 1, keywords: ['stop_reason', 'iteration', 'assistant text', 'hooks', 'self-review', '18 tools', 'Task calls'] },
    { domain: 2, keywords: ['tools per agent', 'error response', 'routing'] },
    { domain: 3, keywords: ['CLAUDE_HEADLESS', 'batch', 'Subagents', 'CLAUDE.md'] },
    { domain: 4, keywords: ['consensus', 'batch'] },
    { domain: 5, keywords: ['Sentiment', 'accuracy', 'confidence'] },
  ];

  lines.forEach((line, i) => {
    const statement = line.replace(/^\d+\.\s*/, '').trim();
    let domain = 1;
    for (const hint of domainHints) {
      if (hint.keywords.some((k) => statement.toLowerCase().includes(k.toLowerCase()))) {
        domain = hint.domain;
        break;
      }
    }

    items.push({
      id: `index-${i + 1}`,
      statement,
      whyWrong: `This is a known exam anti-pattern — reject it immediately during elimination.`,
      correctApproach: 'Use the official documented mechanism instead.',
      domain,
      sourceDay: 0,
      source: 'index',
      category: 'recognition',
    });
  });

  return items;
}

function parseDay7Table(content) {
  const tableSection = content.match(/\| # \| Anti-Pattern[\s\S]*?\n\n---/);
  if (!tableSection) return [];

  const rows = tableSection[0].split('\n').filter((l) => /^\| \d+ \|/.test(l));
  return rows.map((row) => {
    const cols = row.split('|').map((c) => c.trim()).filter(Boolean);
    const num = parseInt(cols[0], 10);
    const statement = cols[1];
    const domainLabel = cols[2];
    const correctApproach = cols[3];
    const domain = DOMAIN_LABELS[domainLabel] ?? 1;

    return {
      id: `table-${num}`,
      statement,
      whyWrong: `This violates best practices for ${domainLabel}.`,
      correctApproach,
      domain,
      sourceDay: 7,
      source: 'day7-table',
      category: 'reference',
    };
  });
}

function parseDay7Drill(content) {
  const drillSection = content.match(/### Anti-Pattern Drill\s*\n\n([\s\S]*?)\n\n---/);
  if (!drillSection) return [];

  const lines = drillSection[1].split('\n').filter((l) => /^\d+\./.test(l));
  const domainRotation = [1, 1, 1, 5, 1, 2, 3, 4, 3, 5, 3, 5, 5, 4];

  return lines.map((line, i) => {
    const statement = line.replace(/^\d+\.\s*/, '').replace(/^"|"$/g, '').trim();
    return {
      id: `drill-${i + 1}`,
      statement,
      whyWrong: 'This is a classic exam distractor — train yourself to reject it on sight.',
      correctApproach: 'Choose the direct, official mechanism from the reference table.',
      domain: domainRotation[i] ?? 1,
      sourceDay: 7,
      source: 'day7-drill',
      category: 'drill',
    };
  });
}

export function parseAntiPatterns(rootDir) {
  const indexContent = fs.readFileSync(path.join(rootDir, 'course', '00_index.md'), 'utf8');
  const day7Content = fs.readFileSync(path.join(rootDir, 'course', '07_day7_integration_exam.md'), 'utf8');

  const index = parseIndexAntiPatterns(indexContent);
  const table = parseDay7Table(day7Content);
  const drill = parseDay7Drill(day7Content);

  const all = [...table, ...drill];
  const drillOnly = drill;

  return {
    index,
    table,
    drill,
    drillOnly,
    all: [...index, ...table, ...drill],
    recognitionPool: table,
    eliminationPool: drill,
  };
}
