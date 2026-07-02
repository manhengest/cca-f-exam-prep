# Day 3 — Claude Code Configuration & Workflows

**Exam weight**: Domain 3 is 20%.  
**Today's focus**: CLAUDE.md hierarchy, rules, commands, skills, plan mode, CI/CD integration.

---

## Morning Block (0:00–2:00) — Read

### 3.1 CLAUDE.md Configuration Hierarchy

**Official source**: https://docs.anthropic.com/en/docs/claude-code/memory

```mermaid
flowchart TD
    U["~/.claude/CLAUDE.md<br>User-level<br>❌ NOT version-controlled<br>❌ NOT shared with teammates"]
    P[".claude/CLAUDE.md OR root CLAUDE.md<br>Project-level<br>✅ Version-controlled<br>✅ Shared with all teammates"]
    D["subdirectory/CLAUDE.md<br>Directory-level<br>✅ Scoped to that subtree"]
    R[".claude/rules/<br>Path-scoped rules<br>✅ Glob pattern matching<br>✅ Loads only for matching files"]

    U --> P --> D
    P --> R

    style U fill:#c0392b,color:#fff
    style P fill:#27ae60,color:#fff
    style D fill:#2980b9,color:#fff
    style R fill:#8e44ad,color:#fff
```

**Critical exam point**: Instructions in `~/.claude/CLAUDE.md` are **not shared with teammates**. If a new developer doesn't follow team conventions, the most likely root cause is that the instructions are at user level rather than project level.

**`@import` syntax**: keeps CLAUDE.md modular — reference external standards files:
```
@import .claude/standards/api-conventions.md
@import .claude/standards/testing.md
```

**`/memory` command**: diagnose which memory files are loaded in a session. Use this when Claude behaves inconsistently across sessions.

---

### 3.2 `.claude/rules/` — Path-Scoped Conditional Rules

**Official source**: https://docs.anthropic.com/en/docs/claude-code/memory

```mermaid
flowchart TD
    Q{Do conventions apply<br>to spread-out files<br>across many directories?}
    Q -->|Yes — e.g. all *.test.tsx<br>regardless of location| R[".claude/rules/<br>with glob frontmatter<br>paths: ['**/*.test.tsx']"]
    Q -->|No — truly scoped<br>to one subtree| D["subdirectory/CLAUDE.md"]

    R --> RL["✅ Loads ONLY when editing<br>matching files<br>✅ Reduces irrelevant context<br>✅ No duplication across dirs"]
    D --> DL["✅ Scoped to that tree<br>❌ Can't span multiple dirs<br>❌ Must duplicate for spread files"]

    style R fill:#8e44ad,color:#fff
    style D fill:#2980b9,color:#fff
```

```yaml
---
paths:
  - "**/*.test.tsx"
---
# Testing conventions apply to all test files regardless of directory location
- Use React Testing Library, never Enzyme
- Mock external dependencies at the module boundary
```

**Why this beats directory-level CLAUDE.md** for spread-out files: test files might be `src/components/Button.test.tsx`, `src/api/auth.test.tsx`, `src/utils/format.test.tsx` — a single glob pattern `**/*.test.tsx` catches all of them. A directory-level CLAUDE.md would need duplicating in every directory.

**Pattern**: Use `.claude/rules/` for conventions that span multiple directories. Use subdirectory CLAUDE.md only for conventions truly scoped to a single subtree.

---

### 3.3 Custom Slash Commands and Skills

**Official source**: https://code.claude.com/docs/en/skills 

```mermaid
flowchart LR
    subgraph Always["Always Loaded — Universal context"]
        CM["CLAUDE.md<br>Coding standards<br>Naming conventions<br>Arch rules"]
    end
    subgraph OnDemand["On-Demand — Task-specific"]
        SK[".claude/skills/<br>SKILL.md<br>Invoked explicitly"]
    end

    SK --> F1["context: fork<br>→ Runs isolated, no<br>pollution of main session"]
    SK --> F2["allowed-tools: [Write]<br>→ Restrict tools during<br>skill execution"]
    SK --> F3["argument-hint: '...'<br>→ Prompt for params<br>if invoked without args"]

    subgraph Scope["Command Scope"]
        PC[".claude/commands/<br>✅ Shared via version control<br>✅ Available to all teammates"]
        UC["~/.claude/commands/<br>❌ Personal only<br>❌ Not version-controlled"]
    end

    style Always fill:#27ae60,color:#fff
    style OnDemand fill:#2980b9,color:#fff
    style PC fill:#27ae60,color:#fff
    style UC fill:#e67e22,color:#fff
```

```yaml
---
context: fork          # run in isolated sub-agent; output does not pollute main session
allowed-tools:         # restrict tool access during skill execution
  - Write
  - Read
argument-hint: "Enter the module name to analyse"  # shown when invoked without args
---
```

**`context: fork`** is the key mechanism: verbose or exploratory skills (codebase analysis, alternative brainstorming) run in isolation so their output doesn't contaminate the main conversation context.

**Skills vs CLAUDE.md**: skills are invoked on-demand for specific tasks; CLAUDE.md is always loaded as universal context.

Personal skill variants: create `~/.claude/skills/` with a different name to override without affecting teammates.

---

### 3.4 Plan Mode vs Direct Execution

**Official source**: https://docs.anthropic.com/en/docs/claude-code

```mermaid
flowchart TD
    Q1{Is complexity<br>already stated<br>in requirements?}
    Q1 -->|Yes| Q2{Multi-file?<br>Architectural?<br>Multiple valid approaches?}
    Q1 -->|No — might emerge| Q2
    Q2 -->|Yes| PM[Plan Mode<br>🗺️ Explore first, then commit]
    Q2 -->|No — single file<br>clear scope| DE[Direct Execution<br>⚡ Well-understood change]

    PM --> EX[Direct Execution<br>for implementation]

    E1["monolith → microservices (45+ files)"]:::ex --> PM
    E2["library migration"]:::ex --> PM
    E3["single bug fix with stack trace"]:::ex --> DE
    E4["add one validation check"]:::ex --> DE

    classDef ex fill:#ecf0f1,stroke:#bdc3c7
    style PM fill:#27ae60,color:#fff
    style DE fill:#2980b9,color:#fff
```

| Mode | Use when | Examples |
|---|---|---|
| **Plan mode** | Complex, architectural, multi-file, multiple valid approaches | Monolith → microservices (45+ files), library migrations, choosing between integration strategies |
| **Direct execution** | Well-scoped, single-file, clear change | Single bug fix with stack trace, adding one validation conditional |

**Plan mode enables**: safe codebase exploration and design before committing to changes. Without it, dependencies discovered late cause costly rework.

**Common exam trap**: "Start in direct execution and switch to plan mode if complexity emerges" — **wrong**. If complexity is stated upfront in the requirements, use plan mode from the start.

**Combining both**: plan mode for investigation → direct execution for implementation of the planned approach.

**Explore subagent**: use during verbose discovery phases to prevent context window exhaustion. Subagent runs discovery, returns summary to main session.

---

### 3.5 Iterative Refinement Techniques

**Official source**: https://docs.anthropic.com/en/docs/claude-code

```mermaid
flowchart TD
    PROB{What's the problem?}

    PROB -->|Prose produces<br>inconsistent output| EX["Add 2–3 concrete<br>input → output examples"]
    PROB -->|Unfamiliar domain<br>risk of missing edge cases| INT["Interview pattern:<br>Have Claude ask questions<br>before implementing"]
    PROB -->|Need to validate<br>behavior systematically| TDD["Test-driven iteration:<br>Write test suite first<br>Iterate by sharing failures"]
    PROB -->|Multiple issues<br>to address| Q2{Do fixes<br>interact?}
    Q2 -->|Yes| SINGLE["Single message with<br>all issues at once"]
    Q2 -->|No| SEQ["Sequential messages<br>one fix at a time"]

    style EX fill:#27ae60,color:#fff
    style INT fill:#2980b9,color:#fff
    style TDD fill:#8e44ad,color:#fff
    style SINGLE fill:#e67e22,color:#fff
    style SEQ fill:#e67e22,color:#fff
```

---

### 3.6 CI/CD Integration

**Official source**: https://docs.anthropic.com/en/docs/claude-code/cli-reference

```mermaid
flowchart TD
    CI([CI Pipeline needs<br>non-interactive Claude Code])

    CI --> CORRECT["✅ claude -p 'prompt'<br>or claude --print 'prompt'<br>Processes prompt → stdout → exits"]

    CI --> WRONG1["❌ CLAUDE_HEADLESS=true<br>Does NOT exist — distractor"]
    CI --> WRONG2["❌ claude --batch 'prompt'<br>Does NOT exist — distractor"]
    CI --> WRONG3["❌ claude 'prompt' < /dev/null<br>Unix workaround — not correct approach"]

    CORRECT --> JSON["--output-format json<br>--json-schema <file><br>→ Machine-parseable PR comments"]

    style CORRECT fill:#27ae60,color:#fff
    style WRONG1 fill:#c0392b,color:#fff
    style WRONG2 fill:#c0392b,color:#fff
    style WRONG3 fill:#c0392b,color:#fff
    style JSON fill:#2980b9,color:#fff
```

| Flag | Purpose | Exam relevance |
|---|---|---|
| `-p` or `--print` | Non-interactive mode for pipelines | **Only correct CI flag** |
| `--output-format json` | Machine-parseable output | Combine with `--json-schema` |
| `--json-schema` | Enforce output schema in CI | For inline PR comments |

**Non-existent flags (exam distractors)**:
- `CLAUDE_HEADLESS=true` — does not exist ❌
- `--batch` flag — does not exist ❌
- `< /dev/null` — Unix workaround, not the correct approach ❌

**CLAUDE.md in CI**: provides project context (testing standards, fixture conventions, review criteria) to CI-invoked Claude Code. Document valuable test criteria and available fixtures here to improve generation quality.

**Self-review anti-pattern**: the same Claude instance that generated code should not review its own changes — it retains reasoning context from generation and is less likely to question its own decisions. Use an independent review instance.

**De-duplication across runs**: when re-running a review after new commits, include prior findings in context and instruct Claude to report **only new or still-unaddressed issues**.

---

## Afternoon Block (2:00–4:00) — Exercises

### Exercise 1: Hierarchy Diagnosis

A team of 6 developers uses Claude Code. Three of them consistently follow API naming conventions; three don't. All six work on the same repository. CLAUDE.md exists at the project root with the naming conventions.

**Question**: What is the most likely root cause?

A) The project-level CLAUDE.md is missing the conventions  
B) The conventions are in `~/.claude/CLAUDE.md` on only three machines  
C) The `.claude/rules/` files override project-level instructions  
D) Claude Code ignores root CLAUDE.md for user-level instructions

Write the diagnosis and fix.

---

### Exercise 2: Rule File Design

A monorepo has:
- React components under `src/components/**`
- Express API handlers under `src/api/**`
- Database models under `src/db/**`
- Test files scattered throughout as `*.test.ts` alongside source files

Design the `.claude/rules/` file structure. Write the YAML frontmatter for each rule file and specify what conventions each would contain.

---

### Exercise 3: Plan Mode Decision

For each task, decide: plan mode or direct execution?

1. Fix a null pointer exception; stack trace points to line 47 of `UserService.ts`
2. Migrate from Axios to the native Fetch API across 38 service files
3. Add a missing null check before an API call in `auth.service.ts`
4. Restructure the authentication module to support OAuth 2.0 and SAML simultaneously
5. Add a console.log for debugging in `payment.controller.ts`

Answers: 1→direct, 2→plan, 3→direct, 4→plan, 5→direct

---

### Exercise 4: CI/CD Script

Write the correct shell command to run Claude Code in a GitHub Actions pipeline that:
1. Analyses a pull request for security issues
2. Outputs structured JSON findings
3. Does not hang waiting for user input

Then write the command that uses an incorrect flag (as a distractor study exercise) and explain why it would fail.

---

### Exercise 5: Skill Design

You need a skill for "analyse this module's dependencies and produce a dependency map." It will generate verbose output (200+ lines). You don't want this to pollute the main conversation.

Write the complete SKILL.md frontmatter for this skill, including all relevant options.

---

## Related Resources

- [Flashcards — Domain 3](web/flashcards.html?domain=d3)
- [Practice — Domain 3](web/practice.html?domain=3)
- [Practice — Scenario S2](web/practice.html?scenario=S2) · [S4](web/practice.html?scenario=S4) · [S5](web/practice.html?scenario=S5)
- [Dashboard — Day 3 progress](web/index.html)

## Day 3 Summary Checklist

- [ ] Draw the CLAUDE.md hierarchy from memory (3 levels, which is version-controlled)
- [ ] What does `@import` do in CLAUDE.md?
- [ ] What does `context: fork` do in SKILL.md frontmatter?
- [ ] What are the three SKILL.md frontmatter options tested on the exam?
- [ ] What is the only correct flag for CI non-interactive mode?
- [ ] Name 3 flags/env vars that do NOT exist (distractors)
- [ ] When should you use `.claude/rules/` over a subdirectory CLAUDE.md?
- [ ] Why must self-review use an independent instance?
