import fs from 'fs';
import path from 'path';

const SCENARIO_MAP = {
  'customer support resolution agent': 'S1',
  'code generation with claude code': 'S2',
  'multi-agent research system': 'S3',
  'developer productivity with claude': 'S4',
  'claude code for ci/cd': 'S5',
  'claude code for continuous integration': 'S5',
  'claude code for ci': 'S5',
  'structured data extraction': 'S6',
};

const SECTION_SCENARIO_MAP = {
  'customer support resolution agent': 'S1',
  'claude code for continuous integration': 'S5',
  'code generation with claude code': 'S2',
  'multi-agent research system': 'S3',
  'developer productivity with claude': 'S4',
  'structured data extraction': 'S6',
};

const DOMAIN_FILES = {
  '1-agentic-architecture.md': 1,
  '2-tool-design-mcp.md': 2,
  '3-claude-code-config.md': 3,
  '4-prompt-engineering.md': 4,
  '5-context-management.md': 5,
};

function normalizeScenario(text) {
  return text?.trim().toLowerCase().replace(/\s+/g, ' ') ?? '';
}

function resolveScenarioId(scenarioText, sectionScenario) {
  const key = normalizeScenario(scenarioText);
  if (SCENARIO_MAP[key]) return SCENARIO_MAP[key];
  if (sectionScenario && SECTION_SCENARIO_MAP[sectionScenario]) {
    return SECTION_SCENARIO_MAP[sectionScenario];
  }
  return null;
}

function parseOptions(block) {
  const options = {};
  const optionRegex = /^- \*\*([A-D])\.\*\* (.+)$/gm;
  let match;
  while ((match = optionRegex.exec(block)) !== null) {
    options[match[1]] = match[2].trim();
  }
  return options;
}

function parseAnswer(detailsBlock) {
  const answerMatch = detailsBlock.match(/\*\*([A-D])\*\*\s*[—–-]\s*([\s\S]*?)(?:\n\n|$)/);
  if (!answerMatch) {
    const letterOnly = detailsBlock.match(/\*\*([A-D])\*\*/);
    return {
      correctAnswer: letterOnly?.[1] ?? null,
      explanation: detailsBlock.replace(/<summary>[\s\S]*?<\/summary>/, '').trim(),
    };
  }
  return {
    correctAnswer: answerMatch[1],
    explanation: answerMatch[2].trim(),
  };
}

function stripStudyArea(text) {
  const studyAreaMatch = text.match(/^> \*\*Study Area:\*\*[^\n]*\n?/m);
  const studyArea = studyAreaMatch
    ? studyAreaMatch[0].replace(/^> \*\*Study Area:\*\*\s*/, '').trim()
    : null;
  const cleaned = text.replace(/^> \*\*Study Area:\*\*[^\n]*\n?/gm, '').trim();
  return { cleaned, studyArea };
}

function parseQuestionsFromFile(filePath, { domain = null, setId = null } = {}) {
  const content = fs.readFileSync(filePath, 'utf8');
  const sourceFile = path.basename(filePath);
  const questions = [];

  let currentSectionScenario = null;
  const sections = content.split(/^## Section \d+:\s*/m).slice(1);

  const blocks = sections.length > 0
    ? sections.flatMap((section) => {
        const sectionMatch = section.match(/^([^\n]+)\n([\s\S]*)$/);
        if (!sectionMatch) return [];
        const sectionName = sectionMatch[1].trim();
        currentSectionScenario = normalizeScenario(sectionName);
        const questionBlocks = sectionMatch[2].split(/^### Question \d+ of \d+\s*$/m).slice(1);
        return questionBlocks.map((block) => ({ block, sectionScenario: currentSectionScenario }));
      })
    : content.split(/^### Question \d+ of \d+\s*$/m).slice(1).map((block) => ({ block, sectionScenario: null }));

  let index = 0;
  for (const { block, sectionScenario } of blocks) {
    index += 1;
    const { cleaned, studyArea } = stripStudyArea(block.trim());

    const scenarioMatch = cleaned.match(/^\*\*Scenario:\*\*\s*(.+?)(?:\n\n|\n(?!\*\*))/m);
    const scenarioText = scenarioMatch?.[1]?.trim() ?? '';
    const afterScenario = scenarioMatch
      ? cleaned.slice(cleaned.indexOf(scenarioMatch[0]) + scenarioMatch[0].length).trim()
      : cleaned;

    const detailsIdx = afterScenario.indexOf('<details>');
    const mainBlock = detailsIdx >= 0 ? afterScenario.slice(0, detailsIdx).trim() : afterScenario;
    const detailsBlock = detailsIdx >= 0 ? afterScenario.slice(detailsIdx) : '';

    const optionStart = mainBlock.search(/^- \*\*A\.\*\*/m);
    const stem = optionStart >= 0 ? mainBlock.slice(0, optionStart).trim() : mainBlock.trim();
    const optionsBlock = optionStart >= 0 ? mainBlock.slice(optionStart) : '';
    const options = parseOptions(optionsBlock);
    const { correctAnswer, explanation } = parseAnswer(detailsBlock);

    const scenarioId = resolveScenarioId(scenarioText, sectionScenario);
    const id = setId
      ? `${setId}-q${index}`
      : `d${domain}-q${index}`;

    questions.push({
      id,
      sourceFile,
      setId,
      scenarioId,
      scenarioLabel: scenarioText || null,
      domain,
      stem,
      options,
      correctAnswer,
      explanation,
      studyArea,
    });
  }

  return questions;
}

export function parseAllQuestions(rootDir) {
  const examPrepDir = path.join(rootDir, 'exam-prep');
  const all = [];

  for (const [filename, domain] of Object.entries(DOMAIN_FILES)) {
    const filePath = path.join(examPrepDir, 'domain-questions', filename);
    if (fs.existsSync(filePath)) {
      all.push(...parseQuestionsFromFile(filePath, { domain }));
    }
  }

  for (const setName of ['exam-questions-1', 'exam-questions-2', 'exam-questions-3']) {
    const filePath = path.join(examPrepDir, `${setName}.md`);
    if (fs.existsSync(filePath)) {
      all.push(...parseQuestionsFromFile(filePath, { domain: null, setId: setName }));
    }
  }

  return all;
}
