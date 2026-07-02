# Anthropic Architecture Exam - Domain 3: Claude Code Configuration & Workflows

---

## Section 3: Claude Code Configuration & Workflows (20% of Exam)

---

### Question 1 of 12

**Scenario:** CLAUDE.md Configuration Levels

A developer working on a team project wants to add Claude Code instructions that should apply to everyone who works on the repository. They also want personal preferences (like their preferred code style) that only apply to their own sessions. They are confused about where to put each type of instruction.

Which CLAUDE.md configuration correctly separates shared team instructions from personal preferences?

- **A.** Put both in the project-level CLAUDE.md since all instructions should be version-controlled
- **B.** Put team instructions in the project-level CLAUDE.md (shared via git) and personal preferences in the user-level CLAUDE.md (not shared, local to the developer)
- **C.** Put team instructions in `~/.claude.json` and personal preferences in the project CLAUDE.md
- **D.** Put everything in directory-level CLAUDE.md files distributed throughout the project

<details>
<summary>Correct Answer</summary>

**B** — Put team instructions in the project-level CLAUDE.md (shared via git) and personal preferences in the user-level CLAUDE.md (not shared, local to the developer).

The three CLAUDE.md levels serve distinct purposes. Project-level CLAUDE.md is shared via git and applies to all team members — ideal for team instructions. User-level CLAUDE.md is local to the developer and not shared — ideal for personal preferences. Option A would expose personal preferences to all team members and clutter the shared configuration. Option C reverses the intended use — `~/.claude.json` is for tool and MCP configuration, not team instructions, and project CLAUDE.md should not contain personal preferences. Option D scatters instructions without distinguishing between shared and personal, and directory-level files serve a different purpose (directory-specific rules).

</details>

---

### Question 2 of 12

**Scenario:** Understanding the /memory Command

A developer runs the `/memory` command in Claude Code and sees the contents of their CLAUDE.md files. They assume this is a way to edit their configuration and attempt to use it to add new rules.

What is the correct understanding of the `/memory` command's purpose?

- **A.** `/memory` is the primary interface for editing CLAUDE.md files — changes made through it are persisted automatically
- **B.** `/memory` is a diagnostic-only command that displays the current CLAUDE.md contents; it is not an editing interface
- **C.** `/memory` shows the model's internal memory of past sessions and can be used to manage context persistence
- **D.** `/memory` loads all CLAUDE.md files into the active context and makes them editable inline

<details>
<summary>Correct Answer</summary>

**B** — `/memory` is a diagnostic-only command that displays the current CLAUDE.md contents; it is not an editing interface.

The `/memory` command is diagnostic only — it displays the current contents of CLAUDE.md files so the developer can verify what instructions are active. It does not provide editing capabilities. Option A is wrong because `/memory` does not persist changes; editing must be done directly on the CLAUDE.md files. Option C confuses the command with session memory management, which is not its function. Option D is wrong because the command does not make files editable inline — it is a read-only diagnostic view.

</details>

---

### Question 3 of 12

**Scenario:** Project-Level Commands vs Personal Commands

A team wants to create a reusable command that performs a specific code review workflow. The command should be available to all team members working on the project. A developer creates the command file at `~/.claude/commands/review.md`.

Why will this command not be available to other team members?

- **A.** The file extension should be `.yaml` instead of `.md`
- **B.** Commands in `~/.claude/commands/` are personal commands local to that developer; project-level commands shared with the team must be placed in `.claude/commands/` within the project directory
- **C.** The command file needs to be registered in `.claude.json` before it is available
- **D.** Commands must be defined in CLAUDE.md, not as separate files

<details>
<summary>Correct Answer</summary>

**B** — Commands in `~/.claude/commands/` are personal commands local to that developer; project-level commands shared with the team must be placed in `.claude/commands/` within the project directory.

There are two command locations: `~/.claude/commands/` for personal commands (local to the developer, not shared) and `.claude/commands/` in the project directory for project commands (shared via git with the team). Placing the file in the personal directory means only that developer can use it. Option A is wrong because `.md` is the correct extension for command files. Option C is wrong because commands are discovered automatically from their directory locations, not registered in configuration files. Option D is wrong because commands are defined as separate files in the commands directories, not inline in CLAUDE.md.

</details>

---

### Question 4 of 12

**Scenario:** Skill Configuration with SKILL.md

A team is building a complex deployment skill that requires its own context, specific tools, and should run in an isolated session. The skill needs to accept a target environment as an argument. A developer is unsure how to configure the skill's SKILL.md file.

Which SKILL.md configuration correctly sets up this deployment skill?

- **A.** Define the skill entirely in CLAUDE.md with an `@import` directive pointing to the deployment script
- **B.** Create a SKILL.md file specifying `context: fork` for session isolation, `allowed-tools` to restrict available tools, and `argument-hint` to describe the expected environment parameter
- **C.** Create a SKILL.md file with `context: shared` so the skill can access the main session's conversation history for deployment context
- **D.** Define the skill as a regular command in `.claude/commands/` since skills and commands are interchangeable

<details>
<summary>Correct Answer</summary>

**B** — Create a SKILL.md file specifying `context: fork` for session isolation, `allowed-tools` to restrict available tools, and `argument-hint` to describe the expected environment parameter.

Skills with SKILL.md support `context: fork` for session isolation (running in a forked session), `allowed-tools` to restrict which tools the skill can use, and `argument-hint` to describe expected arguments. This configuration provides the required isolation, tool restriction, and parameterisation. Option A is wrong because `@import` is for including content into CLAUDE.md, not for defining skills with execution configuration. Option C is wrong because `context: fork` is needed for isolation — `context: shared` would not provide the isolation requested. Option D is wrong because skills and commands differ — skills are on-demand with their own configuration (SKILL.md), while commands are simpler; skills support features like session forking and tool restriction that commands do not.

</details>

---

### Question 5 of 12

**Scenario:** Cross-Directory Rule Application

A team has coding standards that should apply whenever a developer edits a Python file anywhere in the project — whether it is in `src/`, `tests/`, `scripts/`, or any other directory. A developer proposes creating a directory-level CLAUDE.md in each directory that contains Python files.

What is a better approach than placing directory-level CLAUDE.md files in every directory?

- **A.** Put all rules in the project-level CLAUDE.md with conditional instructions like "If editing a Python file, follow these rules"
- **B.** Use `.claude/rules/` with YAML frontmatter specifying glob patterns like `**/*.py` — the rules auto-load when editing any matching Python file, regardless of directory
- **C.** Create a single directory-level CLAUDE.md in the `src/` directory and instruct developers to only put Python files there
- **D.** Use `@import` in the project CLAUDE.md to include a Python rules file that is always loaded

<details>
<summary>Correct Answer</summary>

**B** — Use `.claude/rules/` with YAML frontmatter specifying glob patterns like `**/*.py` — the rules auto-load when editing any matching Python file, regardless of directory.

`.claude/rules/` files with YAML frontmatter and glob patterns are designed for exactly this use case — applying rules based on file patterns across the entire project. A rule with a `**/*.py` glob pattern auto-loads whenever any Python file is being edited, regardless of which directory it is in. This is better than directory-level CLAUDE.md for cross-directory concerns. Option A relies on the model correctly interpreting conditional instructions, which is less reliable than automatic pattern-based loading. Option C artificially restricts project structure and does not cover existing Python files in other directories. Option D always loads the rules even when the developer is not editing Python files, adding unnecessary context.

</details>

---

### Question 6 of 12

**Scenario:** Rules File Configuration Verification

A developer has a `.claude/rules/` file with the following YAML frontmatter that should apply to all TypeScript test files:

```yaml
---
paths:
  - "**/*.test.ts"
  - "**/*.spec.ts"
---
```

The rules are not loading when editing `src/components/Button.spec.ts`. The developer suspects the rules system is not working.

Assuming the glob patterns are correct and the file does match, what should the developer verify about the `.claude/rules/` configuration?

- **A.** The rules file must be registered in `.claude.json` to be activated
- **B.** The rules file must have a `.yaml` extension, not `.md`
- **C.** The rules file with YAML paths and glob patterns should auto-load when editing matching files — the developer should verify the file is in the correct `.claude/rules/` directory and the glob patterns actually match the file being edited
- **D.** The rules file requires an `@import` directive in the project CLAUDE.md to be discovered

<details>
<summary>Correct Answer</summary>

**C** — The rules file with YAML paths and glob patterns should auto-load when editing matching files — the developer should verify the file is in the correct `.claude/rules/` directory and the glob patterns actually match the file being edited.

`.claude/rules/` files with YAML paths and glob patterns auto-load when editing files that match the patterns. If the rules are not loading, the developer should verify: the file is in the correct `.claude/rules/` directory, and the glob patterns genuinely match the file path. Option A is wrong because rules files do not need to be registered — they are discovered automatically from the `.claude/rules/` directory. Option B is wrong because the file format is not restricted to `.yaml`. Option D is wrong because `@import` is a CLAUDE.md feature for including content, not a mechanism for activating rules files.

</details>

---

### Question 7 of 12

**Scenario:** Plan Mode for Complex Architectural Changes

A senior developer needs to redesign the authentication module of their application. The change involves modifying interfaces across multiple files, updating the database schema, and ensuring backward compatibility. They start by asking Claude Code to immediately implement the changes.

What workflow approach would be more appropriate for this type of task?

- **A.** Direct implementation is fine for experienced developers — plan mode is only for juniors
- **B.** Use plan mode first to have Claude analyse the codebase, propose an architecture, and identify affected files before any implementation begins — complex architectural changes benefit from planning before execution
- **C.** Use the explore subagent to automatically implement changes across all files simultaneously
- **D.** Start implementation immediately but use `--resume` to undo changes if they are wrong

<details>
<summary>Correct Answer</summary>

**B** — Use plan mode first to have Claude analyse the codebase, propose an architecture, and identify affected files before any implementation begins — complex architectural changes benefit from planning before execution.

Plan mode is appropriate for complex and architectural tasks where understanding the full scope and dependencies before implementation reduces risk. This task involves cross-file interface changes, schema modifications, and backward compatibility — all of which benefit from a plan-then-execute approach. Option A is wrong because plan mode is about task complexity, not developer experience. Option C misuses the explore subagent — it is for investigation and understanding, not for implementation. Option D is wrong because `--resume` continues a session; it does not undo changes, and implementing without planning for an architectural change risks cascading errors.

</details>

---

### Question 8 of 12

**Scenario:** Workflow Selection Based on Task Characteristics

A developer has two tasks: (1) rename a variable across a well-understood, small utility file, and (2) investigate why a complex distributed system intermittently drops WebSocket connections. They want to use the same workflow approach for both.

Which workflow strategy correctly matches each task to the appropriate approach?

- **A.** Use plan mode for both tasks since planning always produces better results
- **B.** Use direct mode for the variable rename (well-understood, straightforward) and use the explore subagent for the WebSocket investigation (open-ended, requires investigation before action)
- **C.** Use direct mode for both — the developer knows the codebase well enough
- **D.** Use plan mode for the variable rename (to avoid mistakes) and direct mode for the WebSocket issue (to start fixing it immediately)

<details>
<summary>Correct Answer</summary>

**B** — Use direct mode for the variable rename (well-understood, straightforward) and use the explore subagent for the WebSocket investigation (open-ended, requires investigation before action).

The key distinction is ambiguity, not difficulty. The variable rename is well-understood with a clear action — direct mode is appropriate. The WebSocket issue is open-ended and requires investigation before any action can be taken — the explore subagent is designed for this kind of investigative work. Option A wastes time planning a simple rename. Option C is wrong because jumping to direct implementation on an intermittent distributed systems issue without investigation is premature. Option D reverses the logic — planning a simple rename is unnecessary, and directly implementing a fix for an uninvestigated issue is risky.

</details>

---

### Question 9 of 12

**Scenario:** Concrete Examples for Consistency

A developer is working with Claude Code to implement a REST API. They have written a detailed specification but notice that Claude keeps generating endpoints with inconsistent naming conventions — sometimes using camelCase, sometimes snake_case, and sometimes kebab-case. They have tried asking Claude to "be consistent" but the problem persists.

What is the most effective way to resolve the naming inconsistency?

- **A.** Add a rule to CLAUDE.md stating "Use consistent naming conventions"
- **B.** Provide concrete examples as the first line of defence: "All endpoint paths must use kebab-case (e.g., `/user-profiles`, `/order-items`). All JSON fields must use camelCase (e.g., `firstName`, `orderDate`)."
- **C.** Switch to a different model that is more consistent with naming
- **D.** Manually fix each inconsistency after Claude generates the code

<details>
<summary>Correct Answer</summary>

**B** — Provide concrete examples as the first line of defence: "All endpoint paths must use kebab-case (e.g., `/user-profiles`, `/order-items`). All JSON fields must use camelCase (e.g., `firstName`, `orderDate`)."

Concrete examples are the first-line fix for inconsistency problems. Showing the model exactly what the expected format looks like with specific examples eliminates ambiguity. The model can follow a clear, concrete pattern far more reliably than a vague instruction. Option A is too vague — "be consistent" does not specify which convention to use and is effectively what the developer already tried. Option C is unnecessary when the issue is instruction clarity, not model capability. Option D is a reactive workaround that wastes time on every generation rather than solving the root cause.

</details>

---

### Question 10 of 12

**Scenario:** Test-Driven Iteration for Design Discovery

A developer needs Claude Code to build a data validation library. They are unsure of the exact API design. Instead of specifying every detail upfront, they want Claude to help them iteratively discover the right design. A colleague suggests writing all the tests first and then having Claude implement them.

What approach best supports iterative design discovery?

- **A.** Write a complete specification document and have Claude implement it in one shot
- **B.** Use test-driven iteration — write a few initial tests capturing core behaviour, have Claude implement them, then write more tests based on what is learned, iterating toward the final design
- **C.** Ask Claude to generate both the tests and implementation simultaneously to save time
- **D.** Use the interview pattern where Claude asks clarifying questions, and only start coding after all questions are answered

<details>
<summary>Correct Answer</summary>

**B** — Use test-driven iteration — write a few initial tests capturing core behaviour, have Claude implement them, then write more tests based on what is learned, iterating toward the final design.

Test-driven iteration is ideal for design discovery. Writing a few tests first captures the core expected behaviour without over-committing to a design. Claude implements those tests, the developer evaluates, and then writes additional tests that refine or extend the design. This is iterative by nature. Option A contradicts the goal — the developer explicitly does not know the full design upfront. Option C undermines test-driven development because the model may generate tests that match its own implementation rather than capturing independent design intent. Option D is better suited for unfamiliar domains where the developer lacks domain knowledge; here the developer understands the domain but wants to iterate on the API design.

</details>

---

### Question 11 of 12

**Scenario:** Non-Interactive CI/CD Pipeline

A team wants to integrate Claude Code into their CI/CD pipeline to automatically review pull requests before merging. The pipeline runs in a non-interactive environment. A developer proposes using the `CLAUDE_HEADLESS` environment variable to enable non-interactive mode.

What is the correct way to run Claude Code in a non-interactive CI/CD pipeline?

- **A.** Set the `CLAUDE_HEADLESS` environment variable to `true`
- **B.** Use the `--batch` flag when invoking Claude Code
- **C.** Use the `-p` flag to run Claude Code in non-interactive (pipe) mode
- **D.** Configure `headless: true` in `.claude.json`

<details>
<summary>Correct Answer</summary>

**C** — Use the `-p` flag to run Claude Code in non-interactive (pipe) mode.

The `-p` flag is the correct mechanism for running Claude Code in non-interactive (pipe) mode, suitable for CI/CD pipelines. Option A is wrong because `CLAUDE_HEADLESS` is not the correct mechanism for enabling non-interactive mode. Option B is wrong because `--batch` is not the designated flag for this purpose. Option D is wrong because headless mode is not configured through `.claude.json`.

</details>

---

### Question 12 of 12

**Scenario:** Structured CI Output and Review

A team has Claude Code running in their CI pipeline for automated code review. They want the output in a structured format that conforms to a specific schema so their downstream tools can parse the results. They also need to ensure the review is thorough, so a developer suggests having Claude review the code in the same session that generated it.

What is the correct approach for structured CI output and effective review?

- **A.** Parse Claude's natural language output with regex to extract structured data, and have Claude review code in the same session for continuity
- **B.** Use `--output-format json` combined with `--json-schema` to get structured output conforming to the required schema, and use a separate session for review because the same session is less effective at self-review
- **C.** Use the Batch API for pre-merge reviews to save costs, and format output manually in a post-processing step
- **D.** Set `--output-format json` only, without a schema, and have Claude review in the same session to leverage existing context

<details>
<summary>Correct Answer</summary>

**B** — Use `--output-format json` combined with `--json-schema` to get structured output conforming to the required schema, and use a separate session for review because the same session is less effective at self-review.

`--output-format json` combined with `--json-schema` produces structured output that conforms to a specific schema, which downstream tools can reliably parse. A separate session for review is important because the same session is less effective at self-review — the model tends to be less critical of its own recent output. Option A is fragile — parsing NL with regex is unreliable, and same-session review reduces thoroughness. Option C is wrong because the Batch API is unsuitable for pre-merge reviews (it has higher latency and is designed for bulk processing, not real-time CI gates). Option D misses the schema enforcement, meaning output structure is not guaranteed, and same-session review is less effective.

</details>

---
