import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { parseAllQuestions } from './parse-questions.mjs';
import { parseAllCards } from './parse-cards.mjs';
import { parseChecklist } from './parse-checklist.mjs';
import { parseAntiPatterns } from './parse-anti-patterns.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT, 'data');

const DAYS = [
  {
    day: 1,
    title: 'Agentic Architecture: Loops',
    domain: 'D1',
    domainNum: 1,
    weight: 27,
    course: '01_day1_agentic_loops.md',
    flashcards: 'd1',
    practice: ['domain-questions/1-agentic-architecture.md'],
    scenarios: ['S1', 'S3', 'S4'],
  },
  {
    day: 2,
    title: 'Multi-Agent Systems',
    domain: 'D1',
    domainNum: 1,
    weight: 27,
    course: '02_day2_multiagent.md',
    flashcards: 'd1',
    practice: ['domain-questions/1-agentic-architecture.md'],
    scenarios: ['S1', 'S3'],
  },
  {
    day: 3,
    title: 'Claude Code Configuration',
    domain: 'D3',
    domainNum: 3,
    weight: 20,
    course: '03_day3_claude_code.md',
    flashcards: 'd3',
    practice: ['domain-questions/3-claude-code-config.md'],
    scenarios: ['S2', 'S4', 'S5'],
  },
  {
    day: 4,
    title: 'Prompt Engineering',
    domain: 'D4',
    domainNum: 4,
    weight: 20,
    course: '04_day4_prompt_engineering.md',
    flashcards: 'd4',
    practice: ['domain-questions/4-prompt-engineering.md'],
    scenarios: ['S5', 'S6'],
  },
  {
    day: 5,
    title: 'Tool Design & MCP',
    domain: 'D2',
    domainNum: 2,
    weight: 18,
    course: '05_day5_tool_design_mcp.md',
    flashcards: 'd2',
    practice: ['domain-questions/2-tool-design-mcp.md'],
    scenarios: ['S1', 'S4'],
  },
  {
    day: 6,
    title: 'Context & Reliability',
    domain: 'D5',
    domainNum: 5,
    weight: 15,
    course: '06_day6_context_reliability.md',
    flashcards: 'd5',
    practice: ['domain-questions/5-context-management.md'],
    scenarios: ['S1', 'S3', 'S6'],
  },
  {
    day: 7,
    title: 'Integration & Exam Strategy',
    domain: null,
    domainNum: null,
    weight: null,
    course: '07_day7_integration_exam.md',
    flashcards: null,
    practice: ['exam-questions-1.md', 'exam-questions-2.md', 'exam-questions-3.md'],
    scenarios: ['S1', 'S2', 'S3', 'S4', 'S5', 'S6'],
  },
];

const SCENARIOS = [
  { id: 'S1', name: 'Customer Support Resolution Agent', domains: [1, 2, 5] },
  { id: 'S2', name: 'Code Generation with Claude Code', domains: [3, 5] },
  { id: 'S3', name: 'Multi-Agent Research System', domains: [1, 2, 5] },
  { id: 'S4', name: 'Developer Productivity with Claude', domains: [2, 3, 1] },
  { id: 'S5', name: 'Claude Code for CI/CD', domains: [3, 4] },
  { id: 'S6', name: 'Structured Data Extraction', domains: [4, 5] },
];

const DOMAINS = [
  { id: 1, key: 'D1', name: 'Agentic Architecture & Orchestration', weight: 27 },
  { id: 2, key: 'D2', name: 'Tool Design & MCP Integration', weight: 18 },
  { id: 3, key: 'D3', name: 'Claude Code Configuration & Workflows', weight: 20 },
  { id: 4, key: 'D4', name: 'Prompt Engineering & Structured Output', weight: 20 },
  { id: 5, key: 'D5', name: 'Context Management & Reliability', weight: 15 },
];

const SCHEDULE_BLOCKS = [
  { id: 'morning-read', label: 'Morning Read', time: '0:00–1:30', activity: 'Read official docs sections for the day' },
  { id: 'morning-summarize', label: 'Morning Summarize', time: '1:30–2:00', activity: 'Summarise key decisions/rules in your own words' },
  { id: 'afternoon-exercises', label: 'Afternoon Exercises', time: '2:00–3:30', activity: "Work through day's exercises" },
  { id: 'afternoon-review', label: 'Afternoon Review', time: '3:30–4:00', activity: 'Review answer explanations; flag gaps' },
];

function buildCourseMeta() {
  return {
    version: 1,
    exam: {
      format: '60 multiple-choice',
      passingScore: 720,
      passingPercent: 72,
      scenariosPresented: 4,
      totalScenarios: 6,
    },
    domains: DOMAINS,
    scenarios: SCENARIOS,
    days: DAYS,
    scheduleBlocks: SCHEDULE_BLOCKS,
    scenarioPresets: [
      { id: 'claude-code', name: 'Claude Code', scenarios: ['S2', 'S5'] },
      { id: 'multi-agent', name: 'Multi-Agent', scenarios: ['S1', 'S3'] },
      { id: 'all', name: 'All Scenarios', scenarios: ['S1', 'S2', 'S3', 'S4', 'S5', 'S6'] },
    ],
    questionSets: [
      { id: 'exam-questions-1', name: 'Practice Set 1' },
      { id: 'exam-questions-2', name: 'Practice Set 2' },
      { id: 'exam-questions-3', name: 'Practice Set 3' },
    ],
  };
}

function buildSearchIndex({ cards, questions, antiPatterns, checklist }) {
  const records = [];

  for (const day of DAYS) {
    records.push({
      id: `course-${day.day}`,
      title: `Day ${day.day}: ${day.title}`,
      body: day.domain ?? 'Integration',
      type: 'course',
      url: `reader.html?file=${day.course}`,
    });
  }

  for (const card of cards) {
    records.push({
      id: card.id,
      title: card.question,
      body: `${card.domainName} ${card.title}`,
      type: 'flashcard',
      url: `flashcards.html?id=${card.id}`,
    });
  }

  for (const q of questions) {
    records.push({
      id: q.id,
      title: q.stem.slice(0, 120),
      body: `${q.scenarioLabel ?? ''} ${q.explanation ?? ''}`.trim(),
      type: 'question',
      url: `practice.html?q=${q.id}`,
    });
  }

  for (const ap of antiPatterns.all) {
    records.push({
      id: ap.id,
      title: ap.statement,
      body: `${ap.correctApproach} ${ap.whyWrong}`,
      type: 'anti-pattern',
      url: 'anti-patterns.html',
    });
  }

  for (const item of checklist.summaryItems) {
    records.push({
      id: item.id,
      title: item.text,
      body: `Day ${item.day} summary checklist`,
      type: 'checklist',
      url: 'checklist.html',
    });
  }

  return records;
}

function writeJson(filename, data) {
  fs.writeFileSync(path.join(DATA_DIR, filename), `${JSON.stringify(data, null, 2)}\n`);
}

function main() {
  fs.mkdirSync(DATA_DIR, { recursive: true });

  const cards = parseAllCards(ROOT);
  const questions = parseAllQuestions(ROOT);
  const checklist = parseChecklist(ROOT);
  const antiPatterns = parseAntiPatterns(ROOT);
  const courseMeta = buildCourseMeta();
  const searchIndex = buildSearchIndex({ cards, questions, antiPatterns, checklist });

  writeJson('cards.json', cards);
  writeJson('questions.json', questions);
  writeJson('course-meta.json', courseMeta);
  writeJson('checklist-items.json', checklist);
  writeJson('anti-patterns.json', antiPatterns);
  writeJson('search-index.json', searchIndex);

  console.log(`Built ${cards.length} cards`);
  console.log(`Built ${questions.length} questions`);
  console.log(`Built ${checklist.summaryItems.length} summary checklist items`);
  console.log(`Built ${antiPatterns.drill.length} drill anti-patterns`);
  console.log(`Built ${searchIndex.length} search records`);
}

main();
