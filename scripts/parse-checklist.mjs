import fs from 'fs';
import path from 'path';

const DAY_FILES = [
  { day: 1, file: '01_day1_agentic_loops.md' },
  { day: 2, file: '02_day2_multiagent.md' },
  { day: 3, file: '03_day3_claude_code.md' },
  { day: 4, file: '04_day4_prompt_engineering.md' },
  { day: 5, file: '05_day5_tool_design_mcp.md' },
  { day: 6, file: '06_day6_context_reliability.md' },
];

const FINAL_READING = [
  { id: 'final-1', text: 'Exam Guide PDF — all 5 domains, all task statements, all sample questions with explanations', url: 'https://everpath-course-content.s3-accelerate.amazonaws.com/instructor%2F8lsy243ftffjjy1cx9lm3o2bw%2Fpublic%2F1773274827%2FClaude+Certified+Architect+%E2%80%93+Foundations+Certification+Exam+Guide.pdf' },
  { id: 'final-2', text: 'Agent SDK docs — agentic loop, Task tool, hooks, allowedTools, fork_session, --resume', url: 'https://docs.anthropic.com/en/docs/claude-code/sdk' },
  { id: 'final-3', text: 'Claude Code docs — CLAUDE.md hierarchy, .claude/rules/, .claude/commands/, .claude/skills/ frontmatter', url: 'https://docs.anthropic.com/en/docs/claude-code' },
  { id: 'final-4', text: 'CLI Reference — -p flag, --output-format json, --json-schema, /compact, /memory', url: 'https://docs.anthropic.com/en/docs/claude-code/cli-reference' },
  { id: 'final-5', text: 'Tool Use API docs — tool_choice values, stop_reason, JSON schema design', url: 'https://docs.anthropic.com/en/docs/build-with-claude/tool-use' },
  { id: 'final-6', text: 'Message Batches API — cost, window, custom_id, no multi-turn tool calling', url: 'https://docs.anthropic.com/en/docs/build-with-claude/message-batches' },
  { id: 'final-7', text: 'MCP docs — .mcp.json vs ~/.claude.json, isError, resources vs tools', url: 'https://docs.anthropic.com/en/docs/claude-code/mcp' },
  { id: 'final-8', text: 'Practice exam on Skilljar — complete with explanations, before exam day', url: 'https://anthropic.skilljar.com/accounts/profile/?next=/claude-certified-architect-foundations-access-request/437129' },
  { id: 'final-9', text: 'Review Day 7 anti-pattern reference table and scenario walkthroughs', url: 'reader.html?file=07_day7_integration_exam.md' },
];

function parseDaySummaryItems(courseDir, day, filename) {
  const content = fs.readFileSync(path.join(courseDir, filename), 'utf8');
  const summaryMatch = content.match(/## Day \d+ Summary Checklist\s*\n([\s\S]*?)(?=\n## |\n---\s*$|$)/);
  if (!summaryMatch) return [];

  const items = [];
  const lines = summaryMatch[1].split('\n');
  let idx = 0;

  for (const line of lines) {
    const match = line.match(/^- \[ \] (.+)$/);
    if (match) {
      idx += 1;
      items.push({
        id: `day${day}-${idx}`,
        day,
        text: match[1].trim(),
        section: 'summary',
      });
    }
  }

  return items;
}

export function parseChecklist(rootDir) {
  const courseDir = path.join(rootDir, 'course');
  const summaryItems = [];

  for (const { day, file } of DAY_FILES) {
    summaryItems.push(...parseDaySummaryItems(courseDir, day, file));
  }

  return {
    finalReading: FINAL_READING,
    summaryItems,
    totalItems: FINAL_READING.length + summaryItems.length,
  };
}
