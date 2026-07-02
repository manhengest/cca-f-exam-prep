# Day 7 — Integration, Anti-Pattern Drill & Exam Strategy

**Today's goal**: Close all remaining gaps. Simulate exam conditions. Build decision speed.  
No new material — this is consolidation and calibration day.

---

## Morning Block (0:00–2:00) — Scenario Walkthroughs

**The Architect's Reference Matrix** — problem → solution by scenario:

```mermaid
quadrantChart
    title Problem → Solution by Scenario
    x-axis "Customer Support / Multi-Agent" --> "Data Extraction / CI-CD"
    y-axis "Context & Reliability" --> "Architecture & Tools"
    quadrant-1 Tool Design & Output
    quadrant-2 Orchestration
    quadrant-3 Session & Reliability
    quadrant-4 Prompt & Schema
    tool_choice enforcement: [0.75, 0.8]
    Granular MCP tools: [0.55, 0.72]
    App-layer intercepts: [0.2, 0.75]
    Hub-and-spoke: [0.15, 0.65]
    Parallel Task calls: [0.25, 0.6]
    Filter stale tool_results: [0.2, 0.3]
    Scratchpad files: [0.45, 0.35]
    fork_session: [0.3, 0.45]
    Schema redundancy: [0.75, 0.3]
    Batch routing: [0.85, 0.25]
    Retry loops: [0.7, 0.35]
    Few-shot standardisation: [0.65, 0.55]
```

Work through each of the 6 exam scenarios as if encountering them for the first time.

---

### Scenario 1: Customer Support Resolution Agent

**Active domains**: D1 (Agentic Architecture), D2 (Tool Design), D5 (Context Management)

**What to expect**:

- Tool ordering enforcement: agent skipping `get_customer` before `process_refund` → answer is always a programmatic prerequisite, never a better system prompt
- Tool description disambiguation: `get_customer` vs `lookup_order` with minimal descriptions → answer is expand descriptions with input formats, examples, boundaries — not few-shot examples, not a routing classifier
- Escalation calibration: 55% first-contact resolution → answer is explicit criteria + few-shot examples, not confidence scoring, not sentiment analysis, not a separate classifier model
- Multi-concern requests: customer raises billing dispute AND requests delivery change → decompose into items, investigate in parallel, synthesise unified response
- Structured handoff: when escalating, include customer ID, root cause, amount, recommended action — human has no conversation access

**Distractor patterns in this scenario**:
- "Add few-shot examples" for tool selection → wrong first step; improve descriptions first
- "Sentiment analysis for escalation" → always wrong
- "Self-reported confidence for routing" → always wrong

---

### Scenario 2: Code Generation with Claude Code

**Active domains**: D3 (Claude Code), D5 (Context Management)

**What to expect**:

- Command availability: `/review` for all team members → `.claude/commands/`, not `~/.claude/commands/`
- Plan mode decision: monolith → microservices restructuring → always plan mode; "start direct and switch if complex" is wrong when complexity is stated upfront
- Convention loading: test files scattered throughout → `.claude/rules/` with `**/*.test.tsx` glob, not directory-level CLAUDE.md
- Inconsistent teammate behaviour → user-level vs project-level CLAUDE.md confusion
- Iterative refinement: inconsistent transformation output → add input/output examples, not more prose instructions

---

### Scenario 3: Multi-Agent Research System

**Active domains**: D1 (Agentic Architecture), D2 (Tool Design), D5 (Context Management)

**What to expect**:

- Narrow decomposition causing coverage gaps: decomposed "creative industries" into only visual arts → coordinator decomposition error, not a subagent failure
- Error propagation design: timeout with partial results → structured context including failure type, attempted query, partial results, alternatives
- Tool distribution: synthesis agent attempting web searches → violation of role separation; give a scoped `verify_fact` tool instead
- Provenance: synthesis omits source attribution → fix is requiring structured claim-source mappings in subagent output
- Parallel execution: multiple `Task` calls in one coordinator response, not across turns

**Distractor patterns in this scenario**:
- "Synthesis agent lacks gap detection instructions" when root cause is coordinator decomposition → wrong
- "Web search agent queries not comprehensive enough" when decomposition is wrong → wrong
- "Give synthesis agent full web search tools" → over-provisioning, wrong

---

### Scenario 4: Developer Productivity with Claude

**Active domains**: D2 (Tool Design), D3 (Claude Code), D1 (Agentic Architecture)

**What to expect**:

- Built-in tool selection: Grep for content search, Glob for path patterns
- Codebase exploration sequence: Grep entry points → Read to trace → Grep for callers; not reading all files upfront
- Edit vs Read+Write: when Edit fails due to non-unique text → fall back to Read+Write
- MCP server scoping: shared team tools in `.mcp.json`, personal experimental in `~/.claude.json`
- Tool description quality: agent preferring Grep over a more capable MCP tool → fix is enhancing the MCP tool's description to explain capabilities

---

### Scenario 5: Claude Code for CI/CD

**Active domains**: D3 (Claude Code), D4 (Prompt Engineering)

**What to expect**:

- Non-interactive mode: `-p` flag only. `CLAUDE_HEADLESS`, `--batch`, `< /dev/null` are all wrong
- Batch vs real-time decision: pre-merge check (blocking) → real-time; overnight report → batch
- Multi-pass reviews: per-file local passes + cross-file integration pass; "3 runs with consensus" is wrong
- De-duplication: include prior findings in context, instruct to report only new/unaddressed issues
- Self-review anti-pattern: same instance that generated the code should not review it
- `--output-format json --json-schema` for machine-parseable PR comments

---

### Scenario 6: Structured Data Extraction

**Active domains**: D4 (Prompt Engineering), D5 (Context Management)

**What to expect**:

- `tool_use` with JSON schema eliminates syntax errors but not semantic errors
- `tool_choice: "any"` when document type is unknown at runtime
- Nullable fields for optional information (prevents fabrication)
- Retry loop: retry is effective for format/structure errors; ineffective when information is simply absent
- `custom_id` for correlating batch request/response pairs
- Aggregate accuracy masking: 97% overall may hide 68% on handwritten forms
- Stratified sampling for high-confidence extractions (not just low-confidence)
- Human review routing: low confidence OR ambiguous source → human

---

## Afternoon Block (2:00–4:00) — Anti-Pattern Drill & Exam Tactics

### Anti-Pattern Drill

For each wrong answer below, write why it's wrong in one sentence. Train your instincts to reject these instantly.

1. "Parse the assistant response text for 'task complete' to exit the agentic loop."
2. "Set `maxIterations = 10` and exit when reached."
3. "Add a system prompt instruction: 'Always call get_customer before lookup_order.'"
4. "Use sentiment analysis to detect frustration and escalate when negative sentiment > 0.7."
5. "Have the synthesis agent review the web search agent's output for accuracy."
6. "Give the synthesis agent access to all web search, document, and synthesis tools."
7. "Run the same Claude session that generated the code to review it."
8. "Switch both the pre-merge check and overnight report to batch API for cost savings."
9. "Use `CLAUDE_HEADLESS=true` to run Claude Code in CI without interaction."
10. "Return an empty success result when the search agent times out."
11. "Put team coding conventions in `~/.claude/CLAUDE.md` for easy access."
12. "Use aggregate accuracy of 97% to justify removing human review from all document types."
13. "When the customer says 'this is frustrating,' immediately escalate to a human."
14. "Add 3 more instruction paragraphs to clarify the review criteria" (when few-shot examples are needed).

---

### Decision Tree Practice

Without looking at notes, answer each:

**Loop termination question**: "The agentic loop should continue when `stop_reason` is ___ and terminate when it is ___."

**Tool selection question**: "Tool descriptions are the ___ mechanism LLMs use for tool selection."

**Batch API question**: "The Message Batches API saves ___% cost but has a processing window of up to ___ hours with ___ guaranteed latency SLA."

**CI flag question**: "The correct flag for non-interactive Claude Code in CI is ___. Name two flags/env vars that appear as distractors but do not exist."

**Parallel subagents question**: "To execute N subagents in parallel, the coordinator should emit ___ Task calls in ___ response(s)."

**Hook question**: "When a business rule requires guaranteed compliance (e.g., never issue refund > €500 without human approval), you should use ___ not ___."

**Error category question**: "A `process_refund` call that violates policy threshold should return `errorCategory: ___, isRetryable: ___`."

**MCP scoping question**: "Shared team MCP tools go in ___ (file). Personal/experimental go in ___ (file)."

---

### Exam-Day Tactics

```mermaid
flowchart TD
    Q([Read question]) --> ID{Identify scenario<br>and domain}
    ID --> ANTI{Does any option<br>match a known<br>anti-pattern?}
    ANTI -->|Yes| ELIM[Eliminate it immediately]
    ELIM --> ANTI
    ANTI -->|No more matches| TWO{Two options<br>still viable?}
    TWO -->|Yes| DIRECT{"Which is more<br>direct / lower effort<br>/ uses official mechanism?"}
    DIRECT --> PICK([Choose that one])
    TWO -->|One remains| PICK

    VOCAB["Distractor vocabulary:<br>'routing classifier' → over-engineered<br>'separate ML model' → over-engineered<br>'consensus across runs' → suppresses bugs<br>'sentiment analysis' → wrong proxy<br>'self-reported confidence' → poorly calibrated<br>'CLAUDE_HEADLESS' / '--batch' → don't exist"]

    style PICK fill:#27ae60,color:#fff
    style ELIM fill:#c0392b,color:#fff
    style VOCAB fill:#e67e22,color:#fff
```
1. Identify the scenario (which of the 6 is active)
2. Identify the domain the question is testing
3. Eliminate options that match known anti-patterns — these are always wrong
4. Of remaining options, choose the one that uses the **most direct, lowest-effort, official mechanism**
   - Description improvement before few-shot examples
   - Programmatic enforcement before prompt instructions (for critical rules)
   - Official flags (`-p`) before workarounds

**Distractor vocabulary to watch**:
- "routing classifier" → always over-engineered when description improvement is available
- "separate ML model" → always over-engineered as a first step
- "consensus across runs" → suppresses detection, always wrong
- "sentiment analysis" → always wrong for escalation decisions
- "self-reported confidence" → poorly calibrated, usually wrong
- "CLAUDE_HEADLESS" / "--batch flag" → do not exist

**When two options both seem correct**: the exam rewards the option that is more direct and lower-effort, and that uses the specific documented mechanism rather than a workaround.

**Guessing is zero-penalty**: if you are unsure, eliminate distractors and guess from remaining options. Never leave a question blank.

---

## Full Anti-Pattern Reference (master list)

Print this. Review before entering the exam.

```mermaid
flowchart LR
    subgraph D1["D1 Agentic Architecture"]
        A1["Parse NL for loop termination<br>→ check stop_reason"]
        A2["Iteration cap as primary stop<br>→ end_turn is the stop"]
        A3["Check assistant text<br>for completion"]
        A4["Prompt for business<br>rule compliance<br>→ use hook"]
        A11["Subagents inherit<br>parent context<br>→ pass explicitly"]
        A12["Parallel via<br>multiple turns<br>→ single response"]
    end
    subgraph D2["D2 Tool Design / MCP"]
        A6["18 tools per agent<br>→ 4–5 max"]
        A9["Generic error response<br>→ structured context"]
        A15["Routing classifier<br>before descriptions<br>→ improve descriptions first"]
    end
    subgraph D3["D3 Claude Code"]
        A5["Same-session self-review<br>→ independent instance"]
        A10["CLAUDE_HEADLESS / --batch<br>→ use -p flag"]
        A13["Team conventions in<br>~/.claude/CLAUDE.md<br>→ project-level"]
    end
    subgraph D4["D4 Prompt Eng"]
        A17["Consensus across<br>review runs<br>→ suppress real bugs"]
        A18["Batch API for<br>pre-merge checks<br>→ real-time only"]
    end
    subgraph D5["D5 Context / Reliability"]
        A7["Sentiment-based<br>escalation"]
        A8["Aggregate accuracy<br>masks doc-type failures"]
        A14["Suppress errors<br>as empty success"]
        A16["Confidence score<br>for escalation"]
    end

    style D1 fill:#c0392b,color:#fff
    style D2 fill:#8e44ad,color:#fff
    style D3 fill:#27ae60,color:#fff
    style D4 fill:#2980b9,color:#fff
    style D5 fill:#e67e22,color:#fff
```

| # | Anti-Pattern | Domain | Correct Alternative |
|---|---|---|---|
| 1 | Parse NL for loop termination | D1 | Check `stop_reason` |
| 2 | Arbitrary iteration cap as primary stop | D1 | `stop_reason === "end_turn"` |
| 3 | Check assistant text for completion | D1 | Check `stop_reason` |
| 4 | Prompt for guaranteed business rule compliance | D1 | Hook (PostToolUse or interception) |
| 5 | Same-session self-review | D3/D4 | Independent review instance |
| 6 | 18 tools per agent | D2 | 4–5 scoped tools per role |
| 7 | Sentiment-based escalation | D5 | Explicit criteria + few-shot |
| 8 | Aggregate accuracy hiding segment failures | D5 | Stratified accuracy by type/field |
| 9 | Generic error response ("search unavailable") | D2/D5 | Structured error with category + retryable + context |
| 10 | `CLAUDE_HEADLESS` / `--batch` flag | D3 | `-p` / `--print` |
| 11 | Subagents inherit parent context | D1 | Explicit context passing in prompt |
| 12 | Multiple Task calls across turns for parallel | D1 | Multiple Task calls in one response |
| 13 | `~/.claude/CLAUDE.md` for team conventions | D3 | `.claude/CLAUDE.md` (project-level) |
| 14 | Suppress errors as empty success | D5 | Structured error with partial results |
| 15 | Routing classifier before description improvement | D2 | Improve descriptions first |
| 16 | Confidence scoring for escalation decisions | D5 | Explicit criteria with few-shot |
| 17 | Consensus across review runs to filter findings | D4 | Independent passes without consensus |
| 18 | Batch API for blocking pre-merge checks | D4 | Real-time API for blocking workflows |

---

---

## Related Resources

- [Anti-Pattern Drill](web/anti-patterns.html)
- [Pre-Exam Checklist](web/checklist.html)
- [Exam Simulation](web/practice.html?mode=exam)
- [Practice Set 1](web/practice.html?set=exam-questions-1) · [Set 2](web/practice.html?set=exam-questions-2) · [Set 3](web/practice.html?set=exam-questions-3)
- [Dashboard — Day 7 progress](web/index.html)

## Final Reading Checklist

Before the exam, confirm you have read these sections of the official docs:

- [ ] Exam Guide PDF — all 5 domains, all task statements, all sample questions with explanations
- [ ] Agent SDK docs — agentic loop, Task tool, hooks, `allowedTools`, `fork_session`, `--resume`
- [ ] Claude Code docs — CLAUDE.md hierarchy, `.claude/rules/`, `.claude/commands/`, `.claude/skills/` frontmatter
- [ ] CLI Reference — `-p` flag, `--output-format json`, `--json-schema`, `/compact`, `/memory`
- [ ] Tool Use API docs — `tool_choice` values, `stop_reason`, JSON schema design
- [ ] Message Batches API — cost, window, `custom_id`, no multi-turn tool calling
- [ ] MCP docs — `.mcp.json` vs `~/.claude.json`, `isError`, resources vs tools
- [ ] Practice exam on Skilljar — complete with explanations, before exam day

Good luck.
