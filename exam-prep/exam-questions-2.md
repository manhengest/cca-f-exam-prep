# Anthropic Architecture Exam - Practice Questions (Set 2)

---

## Section 1: Code Generation with Claude Code

---

### Question 1 of 12

**Scenario:** Code Generation with Claude Code

You want to create a custom `/review` slash command that runs your team's standard code review checklist. This command should be available to every developer when they clone or pull the repository.

**Where should you create this command file?**

- **A.** In `~/.claude/commands/` in each developer's home directory
- **B.** In the `.claude/commands/` directory in the project repository
- **C.** In the CLAUDE.md file at the project root
- **D.** In a `.claude/config.json` file with a commands array

<details>
<summary>Correct Answer</summary>

**B** — In the `.claude/commands/` directory in the project repository.

Placing custom slash commands in the `.claude/commands/` directory within the project repository ensures team-wide consistency. Because these files are version-controlled, they are automatically available to all developers who pull the repository. This represents a project-level scope configuration, which is the designated location for shared custom commands in Claude Code.

</details>

---

### Question 2 of 12

**Scenario:** Code Generation with Claude Code

Your team wants to add a GitHub MCP server to enable PR lookups and CI status checks through Claude Code. Each of the six developers has their own GitHub personal access token. You want consistent tooling across the team without committing credentials to version control.

**What's the most effective configuration approach?**

- **A.** Have each developer configure the server in user scope with `claude mcp add --scope user`
- **B.** Create an MCP server wrapper that reads tokens from a `.env` file and proxies requests to the GitHub API, then add this wrapper to your project `.mcp.json`
- **C.** Configure the server in project scope with a placeholder token value, then instruct developers to override it in their local scope configuration
- **D.** Add the server to a project-scoped `.mcp.json` with environment variable expansion (`${GITHUB_TOKEN}`) for authentication, and document the required environment variable in your project README

<details>
<summary>Correct Answer</summary>

**D** — Add the server to a project-scoped `.mcp.json` with environment variable expansion.

Utilizing a project-scoped `.mcp.json` with environment variable expansion is the idiomatic Anthropic approach. It provides a single, version-controlled source of truth for the team's MCP configuration while allowing developers to securely provide personal credentials via local environment variables. This avoids the risk of hardcoding secrets while maintaining setup uniformity.

</details>

---

### Question 3 of 12

**Scenario:** Code Generation with Claude Code

You've created a `/commit` skill in `.claude/skills/commit/SKILL.md` that your team uses. One developer wants to customize it for their personal workflow (different commit message format, additional checks) without affecting teammates.

**What should you recommend?**

- **A.** Create a personal version at `~/.claude/skills/commit/SKILL.md` with the same name
- **B.** Add username-based conditional logic to the project skill's frontmatter
- **C.** Set `override: true` in the personal skill's frontmatter to take precedence over the project version
- **D.** Create a personal version in `~/.claude/skills/` with a different name like `/my-commit`

<details>
<summary>Correct Answer</summary>

**D** — Create a personal version in `~/.claude/skills/` with a different name like `/my-commit`.

In the Claude Code configuration hierarchy, project-level skills take precedence over user-level skills of the same name. To ensure a custom workflow is accessible without conflict, the developer must use a unique name (e.g., `/my-commit`) within their user-level `~/.claude/skills/` directory.

</details>

---

### Question 4 of 12

**Scenario:** Code Generation with Claude Code

You've been assigned to restructure the team's monolithic application into microservices. This will involve changes across dozens of files and requires decisions about service boundaries and module dependencies.

**Which approach should you take?**

- **A.** Enter plan mode to explore the codebase, understand dependencies, and design an implementation approach before making changes
- **B.** Use direct execution with comprehensive upfront instructions detailing exactly how each service should be structured
- **C.** Start with direct execution and make changes incrementally, letting the implementation reveal the natural service boundaries
- **D.** Begin in direct execution mode and only switch to plan mode if you encounter unexpected complexity during implementation

<details>
<summary>Correct Answer</summary>

**A** — Enter plan mode to explore the codebase, understand dependencies, and design an implementation approach before making changes.

Architectural restructurings across multiple files necessitate **Plan Mode** to allow the model to map dependencies and design a path before committing changes. This facilitates safe exploration and informed decision-making regarding service boundaries before potentially costly modifications are executed across the codebase.

</details>

---

### Question 5 of 12

**Scenario:** Code Generation with Claude Code

Your team has been using Claude Code for several months. Recently, three developers report that Claude correctly follows your "always include comprehensive error handling" guideline, but a fourth developer who just joined reports Claude isn't following this guideline. All four developers are working in the same repository and have the latest code pulled.

**What's the most likely cause and appropriate fix?**

- **A.** Claude Code builds per-user preference models over time; the new developer needs to repeatedly specify the requirement
- **B.** Claude Code caches CLAUDE.md contents; the new developer has a stale cache
- **C.** The guideline exists in the original developers' `~/.claude/CLAUDE.md` files (user-level) instead of the project's `.claude/CLAUDE.md`. Move the instruction to the project-level file
- **D.** The new developer's `~/.claude/CLAUDE.md` contains conflicting instructions that override project settings

<details>
<summary>Correct Answer</summary>

**C** — The guideline exists in user-level files instead of the project's `.claude/CLAUDE.md`. Move the instruction to the project-level file.

Claude Code checks configuration in a specific hierarchy. If the guideline was only added to individual user-level scope configurations (`~/.claude/CLAUDE.md`), new team members will not inherit the setting. Moving the instruction to the project-level scope `.claude/CLAUDE.md` ensures all current and future team members receive the guideline automatically.

</details>

---

### Question 6 of 12

**Scenario:** Code Generation with Claude Code

You've found that including 2-3 full exemplar endpoint implementations as context significantly improves consistency when generating new API endpoints. However, this context is only useful for creating new endpoints—not for bug fixes, code reviews, or other API directory work.

**What's the most efficient configuration approach?**

- **A.** Add the exemplar endpoint code with pattern documentation to the project CLAUDE.md file so it's automatically available
- **B.** Create a skill that references the exemplar endpoints and includes pattern-following instructions, invoked on-demand via slash command
- **C.** Reference the exemplar endpoints manually in each generation request by copying relevant code into your prompt
- **D.** Configure path-specific rules in `.claude/rules/api/` that include the exemplar code and activate when working in the API directory

<details>
<summary>Correct Answer</summary>

**B** — Create a skill that references the exemplar endpoints and includes pattern-following instructions, invoked on-demand via slash command.

Creating a skill for on-demand invocation via a slash command is the most context-efficient strategy. It prevents the context window from being cluttered with verbose code during unrelated tasks like bug fixes, ensuring the exemplars are only loaded when specifically requested for new generation tasks.

</details>

---

### Question 7 of 12

**Scenario:** Code Generation with Claude Code

You're adding error handling wrappers to external API calls across a 120-file codebase. The task has three phases: (1) discovering all API call locations, (2) designing the approach, and (3) implementing wrappers. During Phase 1, Claude generates verbose output listing hundreds of sites. Your context window is filling rapidly.

**What's the most effective approach to complete this while maintaining consistency?**

- **A.** Define patterns in CLAUDE.md, then process files in batches across multiple sessions
- **B.** Continue in the main conversation, using `/compact` periodically
- **C.** Switch to headless mode with `--continue`, passing explicit context summaries
- **D.** Use the Explore subagent for Phase 1 to isolate verbose output and return a summary, then continue Phases 2-3 in the main conversation

<details>
<summary>Correct Answer</summary>

**D** — Use the Explore subagent for Phase 1 to isolate verbose output and return a summary, then continue Phases 2-3 in the main conversation.

The Explore subagent is optimized for high-volume discovery tasks. By isolating the verbose output in a separate context and returning only a concise summary to the main conversation, it preserves the main context window for the design and implementation phases where retained context is most critical.

</details>

---

### Question 8 of 12

**Scenario:** Code Generation with Claude Code

Your team created an `/analyze-codebase` skill that performs comprehensive analysis (dependency scanning, metrics). After running this, team members report Claude becomes less responsive and loses track of the original task.

**What's the most effective way to address this while preserving full analysis capability?**

- **A.** Add `model: haiku` to the frontmatter to use a faster model
- **B.** Add `context: fork` to the skill's frontmatter to run the analysis in an isolated sub-agent context
- **C.** Add instructions to the skill to compress outputs into a brief summary
- **D.** Split the skill into three smaller skills

<details>
<summary>Correct Answer</summary>

**B** — Add `context: fork` to the skill's frontmatter to run the analysis in an isolated sub-agent context.

Implementing `context: fork` in the skill's frontmatter executes the analysis in an isolated sub-agent. This prevents high-volume analysis data from polluting the main session's context window, which is the primary cause of responsiveness degradation and "forgetting" the primary task.

</details>

---

### Question 9 of 12

**Scenario:** Code Generation with Claude Code

Your CLAUDE.md has grown to over 400 lines containing standards, conventions, PR checklists, deployment instructions, and migration procedures. You want Claude to always follow standards but only apply task-specific guidance (like PR reviews) when performing those tasks.

**What's the most effective restructuring approach?**

- **A.** Split CLAUDE.md into files in `.claude/rules/` with path-specific glob patterns
- **B.** Move all guidance into separate Skills files organized by workflow type
- **C.** Keep universal standards in CLAUDE.md and create Skills for task-specific workflows (PR reviews, migrations) with trigger keywords
- **D.** Keep all content in CLAUDE.md but use `@import` syntax

<details>
<summary>Correct Answer</summary>

**C** — Keep universal standards in CLAUDE.md and create Skills for task-specific workflows with trigger keywords.

CLAUDE.md is loaded for every interaction, making it ideal for universal coding standards. However, Skills are invoked on-demand when trigger keywords are detected. This makes Skills the optimal location for specialized workflows, ensuring guidance is available exactly when needed without inflating the general context window.

</details>

---

### Question 10 of 12

**Scenario:** Code Generation with Claude Code

You're creating a custom `/explore-alternatives` skill for brainstorming. Developers report that after running this, subsequent responses are influenced by the exploration—referencing abandoned approaches or maintaining confusing context.

**What's the most effective way to configure this skill?**

- **A.** Split the skill into `/explore-start` and `/explore-end`
- **B.** Use the `!` prefix to execute as a bash subprocess
- **C.** Create the skill in `~/.claude/skills/` instead of `.claude/skills/`
- **D.** Add `context: fork` to the skill's frontmatter

<details>
<summary>Correct Answer</summary>

**D** — Add `context: fork` to the skill's frontmatter.

The `context: fork` option runs the skill in an isolated sub-agent context. This ensures exploratory discussions and abandoned brainstorming paths do not pollute the main conversation history, preventing them from influencing actual implementation work.

</details>

---

### Question 11 of 12

**Scenario:** Code Generation with Claude Code

You've asked Claude Code to implement an API response normalization function. After two iterations, the output still doesn't match expectations (nested fields are wrong, timestamps are misformatted). You've been describing requirements in prose, but Claude interprets them differently each time.

**What's the most effective approach for the next iteration?**

- **A.** Rewrite requirements with greater technical precision (field mappings, nesting rules)
- **B.** Ask Claude to explain its current interpretation
- **C.** Write a JSON schema to validate Claude's output
- **D.** Provide 2-3 concrete input-output examples showing the expected transformation

<details>
<summary>Correct Answer</summary>

**D** — Provide 2-3 concrete input-output examples showing the expected transformation.

Providing concrete I/O examples is the most effective method for eliminating ambiguity. It provides Claude with unambiguous targets for field nesting and timestamp formatting, addressing the root cause of misinterpretation that often persists with prose-based descriptions.

</details>

---

### Question 12 of 12

**Scenario:** Code Generation with Claude Code

Your codebase has distinct conventions: React components use functional hooks, API handlers use async/await, and models follow a repository pattern. Test files are spread throughout the codebase.

**What's the most maintainable way to ensure Claude automatically applies the correct conventions?**

- **A.** Create skills in `.claude/skills/` for each code type
- **B.** Place a separate CLAUDE.md file in each subdirectory
- **C.** Create rule files in `.claude/rules/` with YAML frontmatter specifying glob patterns to conditionally apply conventions based on file paths
- **D.** Consolidate all conventions in the root CLAUDE.md

<details>
<summary>Correct Answer</summary>

**C** — Create rule files in `.claude/rules/` with YAML frontmatter specifying glob patterns.

Rule files within `.claude/rules/` that utilize YAML glob patterns (e.g., `**/*.test.tsx`) allow conventions to be applied automatically based on file paths. This is the most maintainable architectural choice for handling cross-cutting concerns (like tests) without manual intervention or configuration duplication.

</details>

---

## Section 2: Customer Support Resolution Agent

---

### Question 1 of 14

**Scenario:** Customer Support Resolution Agent

Logs reveal that when customers include "account" in messages, the agent calls `get_customer` 78% of the time. Without "account", it calls `lookup_order` 93% of the time. Tool descriptions are well-written.

**What is the most likely root cause?**

- **A.** The tool descriptions need additional negative examples
- **B.** The model requires more training data on multi-concept messages
- **C.** The model's base training creates associations that override descriptions
- **D.** The system prompt contains keyword-sensitive instructions that steer behavior based on terms like "account"

<details>
<summary>Correct Answer</summary>

**D** — The system prompt contains keyword-sensitive instructions that steer behavior.

Systematic, keyword-triggered routing behavior suggests the presence of explicit steering logic in the system prompt. Since tool descriptions are clear and unambiguous, the discrepancy likely stems from prompt-level instructions that override standard tool selection logic.

</details>

---

### Question 2 of 14

**Scenario:** Customer Support Resolution Agent

In testing, the agent frequently calls `get_customer` when users ask about order status, even though `lookup_order` would be more appropriate.

**What should you examine first?**

- **A.** Few-shot examples in the system prompt
- **B.** Pre-processing classifiers
- **C.** The number of tools available
- **D.** Tool descriptions to ensure they clearly distinguish each tool's purpose

<details>
<summary>Correct Answer</summary>

**D** — Tool descriptions to ensure they clearly distinguish each tool's purpose.

Tool descriptions are the primary data Claude uses to determine tool selection. When an agent consistently mis-selects a tool like `get_customer` over `lookup_order`, the first diagnostic step must be ensuring the descriptions provide clear boundaries and specific "use-case" definitions for each tool.

</details>

---

### Question 3 of 14

**Scenario:** Customer Support Resolution Agent

Data shows that in 12% of cases, your agent skips `get_customer` entirely and calls `lookup_order` using only a stated name, leading to misidentified accounts.

**What change would most effectively address this reliability issue?**

- **A.** Add few-shot examples of calling `get_customer` first
- **B.** Enhance the system prompt to state that verification is mandatory
- **C.** Add a programmatic prerequisite that blocks `lookup_order` and `process_refund` calls until `get_customer` has returned a verified customer ID
- **D.** Implement a routing classifier

<details>
<summary>Correct Answer</summary>

**C** — Add a programmatic prerequisite that blocks calls until verification is complete.

Implementing a programmatic prerequisite provides a deterministic guarantee of workflow enforcement. While prompt instructions are probabilistic, a programmatic block ensures `lookup_order` and `process_refund` cannot be executed until the `get_customer` verification has successfully returned a verified ID.

</details>

---

### Question 4 of 14

**Scenario:** Customer Support Resolution Agent

Your `get_customer` tool returns all matches when searching by name. Claude currently picks the one with the most recent order, but data shows this causes a 15% error rate in multi-match cases.

**How should you address this?**

- **A.** Modify `get_customer` to return only the single most likely match
- **B.** Implement a confidence scoring system
- **C.** Instruct Claude to ask for an additional identifier (email, phone, or order number) when `get_customer` returns multiple matches
- **D.** Add few-shot examples of using conversational context

<details>
<summary>Correct Answer</summary>

**C** — Instruct Claude to ask for an additional identifier when multiple matches are returned.

Requesting a unique identifier from the user is the most reliable way to disambiguate `get_customer` results. While this adds a conversational turn, it eliminates the error rate caused by the model attempting to guess between valid matches.

</details>

---

### Question 5 of 14

**Scenario:** Customer Support Resolution Agent

For simple requests, the agent has a 91% resolution rate. For complex requests (e.g., "I've been charged twice and I want to cancel"), the agent takes 12+ tool calls with only a 54% resolution rate, often investigating concerns sequentially.

**What is the most effective change?**

- **A.** Decompose the request into distinct concerns, then investigate each in parallel using shared customer context before synthesizing a resolution
- **B.** Add explicit verification gates between steps
- **C.** Consolidate tools into a single `investigate_issue` tool
- **D.** Add few-shot examples of sequences

<details>
<summary>Correct Answer</summary>

**A** — Decompose the request into distinct concerns and investigate in parallel.

Request decomposition and parallel investigation address efficiency bottlenecks. This approach reduces the number of tool calls by preventing slow sequential steps and avoids redundant data fetching, allowing the agent to synthesize a unified resolution more reliably than a massive `investigate_issue` tool.

</details>

---

### Question 6 of 14

**Scenario:** Customer Support Resolution Agent

The agent sometimes selects `get_customer` when `lookup_order` is better for ambiguous requests. You decide to add few-shot examples.

**Which approach is most effective?**

- **A.** Add examples grouped by tool
- **B.** Add 10-15 examples of clear, unambiguous requests
- **C.** Add explicit "use when" and "do not use when" guidelines
- **D.** Add 4-6 examples targeting ambiguous scenarios, each showing reasoning for why one tool was chosen over plausible alternatives

<details>
<summary>Correct Answer</summary>

**D** — Add 4-6 examples targeting ambiguous scenarios with reasoning.

Providing reasoning-heavy few-shot examples for ambiguous scenarios teaches Claude the comparative decision-making logic required to distinguish between tools like `get_customer` and `lookup_order` in nuanced cases.

</details>

---

### Question 7 of 14

**Scenario:** Customer Support Resolution Agent

Metrics show your agent averages 4+ API round-trips per resolution. Analysis shows Claude often requests `get_customer` and `lookup_order` in separate sequential turns even when both are needed upfront.

**What is the most effective way to reduce round-trips?**

- **A.** Implement speculative execution
- **B.** Prompt Claude to batch tool requests per turn, and return all tool results together before the next API call
- **C.** Increase max_tokens
- **D.** Create composite tools like `get_customer_with_orders`

<details>
<summary>Correct Answer</summary>

**B** — Prompt Claude to batch tool requests per turn.

Leveraging Claude's native ability to batch multiple tool requests in a single turn is the most effective way to reduce API round-trips. This avoids the over-engineering and loss of flexibility associated with creating composite tools like `get_customer_with_orders`.

</details>

---

### Question 8 of 14

**Scenario:** Customer Support Resolution Agent

Satisfaction scores are 15% lower for complex cases. Root cause analysis shows the agent provides accurate resolutions but inconsistently explains the reasoning (omitting policy details or timelines).

**Which approach is most effective?**

- **A.** Implement few-shot examples showing complete explanations
- **B.** Increase the model tier from Haiku to Sonnet
- **C.** Add a confirmation step where the agent asks if the concern was addressed
- **D.** Add a self-critique step where the agent evaluates its draft response for completeness

<details>
<summary>Correct Answer</summary>

**D** — Add a self-critique step where the agent evaluates its draft response.

A self-critique (evaluator-optimizer) step addresses inconsistent explanation depth by requiring the agent to audit its draft against specific policy and detail criteria before final output, catching gaps without manual overhead.

</details>

---

### Question 9 of 14

**Scenario:** Customer Support Resolution Agent

Your agent uses progressive summarization. Logs show that when context reaches 70%, older turns are summarized. Customers reference specific amounts mentioned 20+ turns ago, but the agent responds with incorrect values because they were condensed into vague summaries.

**What is the most effective fix?**

- **A.** Extract transactional facts (amounts, dates, order numbers) into a persistent "case facts" block included in each prompt, outside the summarized history
- **B.** Increase the summarization threshold to 85%
- **C.** Revise the summarization prompt to preserve all numerical values
- **D.** Store history externally and implement retrieval

<details>
<summary>Correct Answer</summary>

**A** — Extract transactional facts into a persistent "case facts" block.

Summarization is inherently lossy for precise numerical details. Extracting critical data into a structured "case facts" block ensures transactional precision is maintained across long conversations, regardless of history summarization.

</details>

---

### Question 10 of 14

**Scenario:** Customer Support Resolution Agent

Logs show the agent misinterprets data from MCP tools: Unix timestamps from `get_customer`, ISO 8601 dates from `lookup_order`, and numeric status codes.

**What is the most maintainable approach to normalize data formats?**

- **A.** Use a PostToolUse hook to intercept tool results and apply formatting transformations before agent processing
- **B.** Add detailed format documentation to the system prompt
- **C.** Modify tools to return human-readable formats
- **D.** Create a `normalize_data` tool that the agent calls after each retrieval

<details>
<summary>Correct Answer</summary>

**A** — Use a PostToolUse hook to intercept and normalize tool results.

A PostToolUse hook provides a centralized, programmatic point for data normalization. This ensures all tool outputs—including those from tools like `get_customer` or `lookup_order`—are consistent before reaching the agent, which is more reliable than using a separate `normalize_data` tool.

</details>

---

### Question 11 of 14

**Scenario:** Customer Support Resolution Agent

The agent achieves 55% first-contact resolution (target is 80%). It escalates straightforward cases (standard damage replacements) while attempting to autonomously handle complex policy exceptions.

**What is the most effective way to improve escalation calibration?**

- **A.** Deploy a separate classifier model
- **B.** Implement sentiment analysis
- **C.** Have the agent self-report a confidence score
- **D.** Add explicit escalation criteria to your system prompt with few-shot examples demonstrating when to escalate versus resolve autonomously

<details>
<summary>Correct Answer</summary>

**D** — Add explicit escalation criteria with few-shot examples.

Providing explicit escalation boundaries and few-shot examples clarifies decision thresholds for the model. This is the most effective intervention for correcting "under-escalation" of complex cases and "over-escalation" of simple ones.

</details>

---

### Question 12 of 14

**Scenario:** Customer Support Resolution Agent

Accuracy is 94% for single-concern requests but drops to 58% for multi-concern messages. The agent typically addresses only one concern or mixes up parameters.

**What is the most effective approach?**

- **A.** Consolidate related tools
- **B.** Add few-shot examples to your prompt demonstrating the correct reasoning and tool sequence for multi-concern requests
- **C.** Implement response validation that detects incomplete responses
- **D.** Implement a preprocessing layer to decompose messages using a separate model

<details>
<summary>Correct Answer</summary>

**B** — Add few-shot examples demonstrating correct reasoning for multi-concern requests.

Since the agent already resolves single concerns effectively, providing few-shot examples of multi-concern reasoning and tool sequencing is the most direct way to improve resolution accuracy for complex user inputs.

</details>

---

### Question 13 of 14

**Scenario:** Customer Support Resolution Agent

After retrieving system data, the agent faces uncertainty. Which situation represents the most appropriate trigger for calling `escalate_to_human`?

- **A.** The customer requests a price match against a competitor. Policies cover own-site price drops but are silent on competitors
- **B.** The customer claims they never received an order, but tracking shows it was delivered three days ago
- **C.** The customer wants to cancel an order that shipped yesterday
- **D.** The message mentions both a billing question and a product return

<details>
<summary>Correct Answer</summary>

**A** — The customer requests a price match against a competitor where policies are silent.

Policy gaps represent the primary trigger for the `escalate_to_human` tool. Agents must never fabricate interpretations where policies are silent; instead, they must escalate to ensure authoritative human decision-making.

</details>

---

### Question 14 of 14

**Scenario:** Customer Support Resolution Agent

You're implementing the agentic loop for your support agent. After each API call, you need to determine whether to continue the loop or stop.

**What determines this decision?**

- **A.** Set a maximum iteration count (e.g., 10) and stop when reached
- **B.** Check if the response includes assistant text content
- **C.** Check the `stop_reason` field in Claude's response—continue when it equals "tool_use" and stop when it equals "end_turn"
- **D.** Parse the response text for phrases like "I've completed"

<details>
<summary>Correct Answer</summary>

**C** — Check the `stop_reason` field—continue for "tool_use", stop for "end_turn".

The `stop_reason` field is Claude's native, structured signal for agentic control. A value of "tool_use" indicates the loop should continue for result processing, while "end_turn" signals that the task is complete and the loop should stop.

</details>

---

## Section 3: Claude Code for Continuous Integration (CI)

---

### Question 1 of 11

**Scenario:** Claude Code for CI

Security and correctness findings have an 8% false positive rate, while style and documentation findings have 48-52%. Developers are starting to dismiss all findings because "half are wrong."

**What approach best restores developer trust while improving the system?**

- **A.** Apply a uniform strictness reduction across all categories
- **B.** Temporarily disable high false positive categories (style, naming, documentation) and run only high-precision categories while improving prompts
- **C.** Keep all categories enabled and add few-shot examples over time
- **D.** Display a confidence score with each finding

<details>
<summary>Correct Answer</summary>

**B** — Temporarily disable high false positive categories while improving prompts.

Stopping the erosion of trust is paramount. By disabling high-noise categories like style and naming, you maintain the utility of high-precision security checks while buying time to refine prompts for the lower-accuracy categories in isolation.

</details>

---

### Question 2 of 11

**Scenario:** Claude Code for CI

Your automated review frequently flags acceptable patterns (TODO markers) but misses comments describing behavior the code no longer implements.

**What change addresses the root cause of this inconsistent analysis?**

- **A.** Add few-shot examples of misleading comments
- **B.** Filter out TODO and FIXME patterns before analysis
- **C.** Specify explicit criteria: flag comments only when their claimed behavior contradicts actual code behavior
- **D.** Include git blame data

<details>
<summary>Correct Answer</summary>

**C** — Specify explicit criteria for flagging comments.

Replacing vague "accuracy" checks with explicit contradiction criteria addresses the root cause of inconsistent reviews. This focuses the model on genuine misleading comments while reducing noise from common developmental markers like TODOs.

</details>

---

### Question 3 of 11

**Scenario:** Claude Code for CI

Your CI pipeline runs Claude Code CLI in `--print` mode. Developers find narrative paragraphs hard to integrate into PR comments. You need structured data (file path, line number, severity).

**What's the most effective approach?**

- **A.** Use CLI flags `--output-format json` and `--json-schema` to enforce structured findings
- **B.** Include explicit formatting instructions and a parseable template in the prompt
- **C.** Add a summarization step to generate JSON from the narrative text
- **D.** Add a "Review Output Format" section to CLAUDE.md

<details>
<summary>Correct Answer</summary>

**A** — Use CLI flags `--output-format json` and `--json-schema`.

Native CLI capabilities like `--output-format json` and schema enforcement provide the most reliable way to produce structured data. This guarantees parseable JSON that can be programmatically integrated into CI systems for inline PR commenting.

</details>

---

### Question 4 of 11

**Scenario:** Claude Code for CI

Your pipeline includes a pre-merge-commit hook (must be fast) and a "deep analysis" that runs overnight. You want to use the Message Batches API for 50% cost savings.

**Which mode should use batch processing?**

- **A.** Deep analysis only
- **B.** Neither mode
- **C.** Both modes
- **D.** Pre-merge-commit hook only

<details>
<summary>Correct Answer</summary>

**A** — Deep analysis only.

The Batch API is asynchronous with latencies up to 24 hours. It is ideal for non-blocking overnight reports but completely unsuitable for pre-merge hooks where developers require immediate feedback.

</details>

---

### Question 5 of 11

**Scenario:** Claude Code for CI

Your pipeline script runs `claude "Analyze this pull request for security issues"`, but the job hangs indefinitely. Logs show Claude is waiting for interactive input.

**What's the correct approach to run Claude Code in an automated pipeline?**

- **A.** Add the `--batch` flag
- **B.** Redirect stdin from /dev/null
- **C.** Set the environment variable `CLAUDE_HEADLESS=true`
- **D.** Add the `-p` flag

<details>
<summary>Correct Answer</summary>

**D** — Add the `-p` (or `--print`) flag.

The `-p` (or `--print`) flag is the documented method for running Claude Code in non-interactive mode. It processes the prompt, outputs results to stdout, and exits. Note that `CLAUDE_HEADLESS=true` is not a documented or supported environment variable.

</details>

---

### Question 6 of 11

**Scenario:** Claude Code for CI

Your application lets Claude request file contents iteratively to understand context before providing feedback. You're evaluating batch processing to reduce costs.

**What is the primary technical constraint when considering batch processing for this workflow?**

- **A.** Lack of request correlation identifiers
- **B.** 24-hour latency is too slow for feedback
- **C.** The asynchronous model prevents executing tools mid-request and returning results for Claude to continue analysis
- **D.** The batch API doesn't support tool definitions

<details>
<summary>Correct Answer</summary>

**C** — The asynchronous model prevents executing tools mid-request.

The fundamental constraint of the Batch API is its asynchronous, fire-and-forget nature. There is no mechanism to execute a tool call mid-request and return results for Claude to continue analysis, effectively breaking iterative tool-calling loops.

</details>

---

### Question 7 of 11

**Scenario:** Claude Code for CI

Your manager proposes switching (1) blocking pre-merge checks and (2) overnight technical debt reports to the Batch API for cost savings.

**How should you evaluate this proposal?**

- **A.** Use batch processing for the technical debt reports only; keep real-time calls for pre-merge checks
- **B.** Switch both to batch processing with polling
- **C.** Switch both to batch with a timeout fallback
- **D.** Keep real-time calls for both

<details>
<summary>Correct Answer</summary>

**A** — Use batch processing for technical debt reports only; keep real-time for pre-merge checks.

Latency tolerance determines API choice. The Message Batches API's 24-hour window makes it ideal for overnight reports but incompatible with the zero-latency requirements of blocking pre-merge developer checks.

</details>

---

### Question 8 of 11

**Scenario:** Claude Code for CI

A PR modifies 14 files. Your single-pass review produces inconsistent results: detailed feedback for some files but superficial or contradictory comments for others.

**How should you restructure the review?**

- **A.** Split into focused passes: analyze each file individually for local issues, then run a separate integration-focused pass for cross-file data flow
- **B.** Run three independent review passes and flag issues that appear in two of the three
- **C.** Require developers to split large PRs
- **D.** Switch to a higher-tier model with a larger context window

<details>
<summary>Correct Answer</summary>

**A** — Split into focused passes: per-file analysis then integration pass.

Focused per-file passes address the "Attention Dilution" and "Lost in the Middle" phenomena. Large context windows do not prevent quality degradation in dense reviews; decomposition ensures uniform depth and more reliable local issue detection.

</details>

---

### Question 9 of 11

**Scenario:** Claude Code for CI

Your automated review has a 40% false positive rate. The bottleneck is investigation time; developers must click into each finding to read Claude's reasoning before deciding to address or dismiss it.

**What change would best address the investigation time bottleneck?**

- **A.** Filter findings to only show "high confidence" results
- **B.** Categorize findings as "blocking issues" vs "suggestions"
- **C.** Add a post-processor to suppress historical false positive signatures
- **D.** Require Claude to include its reasoning and confidence assessment inline with each finding

<details>
<summary>Correct Answer</summary>

**D** — Require Claude to include reasoning and confidence assessment inline.

Including reasoning and confidence metrics directly in the output allows for immediate triage. This respects the constraint against filtering findings while significantly reducing the manual investigation time required for developers to dismiss false positives.

</details>

---

### Question 10 of 11

**Scenario:** Claude Code for CI

Your automated review suggests 10 test cases for each PR, but 6 are typically duplicates of existing tests.

**What change would most effectively reduce duplicate suggestions?**

- **A.** Include the existing test file in the context so Claude can identify what scenarios are already covered
- **B.** Direct Claude to focus exclusively on edge cases
- **C.** Reduce requested suggestions from 10 to 5
- **D.** Implement keyword-matching post-processing

<details>
<summary>Correct Answer</summary>

**A** — Include the existing test file in the context.

Duplicate suggestions stem from a lack of visibility into existing coverage. Providing the relevant test file in the context enables Claude to reason about current tests and prioritize genuinely novel test scenarios.

</details>

---

### Question 11 of 11

**Scenario:** Claude Code for CI

Claude Code generates suggestions, but you notice a pattern: subtle issues like performance regressions or broken edge cases only surface when a different team member reviews the PR. Claude's own reasoning during generation shows it considered these cases but concluded they were correct.

**Which approach directly addresses the root cause of this self-review limitation?**

- **A.** Enable extended thinking mode
- **B.** Add explicit self-review instructions to the generation prompt
- **C.** Have a second, independent Claude instance review the changes without seeing the generator's reasoning
- **D.** Include comprehensive test files in the prompt

<details>
<summary>Correct Answer</summary>

**C** — Have a second, independent Claude instance review the changes.

Utilizing an independent instance for review eliminates "Confirmation Bias." If the same model instance reviews its own work, it is likely to persist in the same logical errors. A separate instance provides the necessary "fresh eyes" required for effective verification.

</details>

---

## Section 4: Multi-Agent Research System

---

### Question 1 of 15

**Scenario:** Multi-Agent Research System

A web search subagent returns results for only 3 of 5 requested categories (timed out on 2). The document analysis subagent succeeded. The synthesis subagent must now produce a summary from this mixed-quality input.

**What is the most effective error propagation strategy?**

- **A.** Have the synthesis subagent return an error to the coordinator
- **B.** Structure the synthesis output with coverage annotations indicating which findings are well-supported versus which topic areas have gaps
- **C.** Have the synthesis subagent request a coordinator retry
- **D.** Proceed with synthesis using only successful sources without indicating gaps

<details>
<summary>Correct Answer</summary>

**B** — Structure the synthesis output with coverage annotations.

This strategy embodies "Graceful Degradation." By providing transparency regarding available versus missing data, the system preserves the value of completed work while allowing end-users to make informed decisions about the confidence of the final synthesis.

</details>

---

### Question 2 of 15

**Scenario:** Multi-Agent Research System

A colleague suggests having the document analysis agent send its output directly to the synthesis agent instead of routing through the coordinator.

**What is the main advantage of keeping the coordinator as the central hub?**

- **A.** Enables automatic retry logic
- **B.** Subagents operate with isolated memory
- **C.** The coordinator can observe all interactions, handle errors consistently, and decide what information each subagent should receive
- **D.** The coordinator batches multiple requests to reduce latency

<details>
<summary>Correct Answer</summary>

**C** — The coordinator can observe all interactions, handle errors consistently, and control information flow.

Centralized coordination provides a hub-and-spoke model that enables consistent error handling and fine-grained data control. This ensures the system remains observable and that subagents receive only the information pertinent to their specific tasks.

</details>

---

### Question 3 of 15

**Scenario:** Multi-Agent Research System

When researching a broad topic, the web search agent and document analysis agent investigate the same subtopics, resulting in significant overlap and doubled token usage.

**What is the most effective way to address this?**

- **A.** Implement a shared state mechanism (logs)
- **B.** Have the coordinator explicitly partition the research space before delegation, assigning distinct subtopics or source types to each agent
- **C.** Convert to sequential execution
- **D.** Have the coordinator deduplicate overlapping findings before synthesis

<details>
<summary>Correct Answer</summary>

**B** — Have the coordinator explicitly partition the research space before delegation.

Explicit partitioning by the coordinator addresses the root cause of semantic overlap. Defining clear boundaries before execution begins prevents redundant subagent behavior, thereby optimizing token consumption and research breadth.

</details>

---

### Question 4 of 15

**Scenario:** Multi-Agent Research System

The synthesis agent frequently returns control to the coordinator to invoke the web search agent for simple fact-checks (dates, names). This adds 2-3 round trips and increases latency by 40%.

**What's the most effective approach to reduce overhead while maintaining reliability?**

- **A.** Give the synthesis agent a scoped `verify_fact` tool for simple lookups, while complex verifications continue delegating to the web search agent
- **B.** Give the synthesis agent access to all web search tools
- **C.** Have the synthesis agent batch all verification needs at the end of its pass
- **D.** Have the web search agent proactively cache extra context

<details>
<summary>Correct Answer</summary>

**A** — Give the synthesis agent a scoped `verify_fact` tool for simple lookups.

Providing a specialized `verify_fact` tool follows the principle of least privilege while addressing 85% of simple lookup needs directly. This significantly reduces latency without compromising the system's overall delegation architecture.

</details>

---

### Question 5 of 15

**Scenario:** Multi-Agent Research System

The document analysis agent has a `fetch_url` tool. Logs reveal it's frequently fetching search engine result pages to conduct ad-hoc web searches—a behavior that should be routed through the web search agent.

**What's the most effective fix?**

- **A.** Remove `fetch_url` and route all URL loading through the coordinator
- **B.** Add instructions to the prompt to only use the tool for documents
- **C.** Replace `fetch_url` with a `load_document` tool that validates URLs point to document formats
- **D.** Implement filtering to block search engine domains

<details>
<summary>Correct Answer</summary>

**C** — Replace `fetch_url` with a `load_document` tool that validates document URLs.

Replacing a general-purpose tool with a document-specific `load_document` tool constrains capability at the interface level. This makes undesired search behavior impossible rather than just discouraged, adhering to the principle of least privilege.

</details>

---

### Question 6 of 15

**Scenario:** Multi-Agent Research System

Requests to "analyze the report I uploaded" are routed to the web search agent 45% of the time instead of the document analysis agent. The web search agent has an `analyze_content` tool, and the document analysis agent has an `analyze_document` tool.

**How should you address this misrouting?**

- **A.** Rename the web search tool to `extract_web_results` and update its description to clearly reference web searches and URLs
- **B.** Add a pre-routing classifier
- **C.** Expand the document analysis tool's description with examples
- **D.** Add few-shot examples to the coordinator's prompt

<details>
<summary>Correct Answer</summary>

**A** — Rename the web search tool to `extract_web_results` with a clear description.

Misrouting is often caused by semantic overlap in tool naming. Renaming `analyze_content` to `extract_web_results` makes the tools semantically distinct, allowing the coordinator to differentiate between web tasks and document tasks reliably.

</details>

---

### Question 7 of 15

**Scenario:** Multi-Agent Research System

The document analysis subagent encounters a corrupted PDF file it cannot parse.

**What is the most effective way to handle this failure?**

- **A.** Return the error with context to the coordinator agent, letting it decide how to proceed
- **B.** Throw an exception that terminates the entire workflow
- **C.** Silently skip the corrupted document
- **D.** Automatically retry parsing three times with exponential backoff

<details>
<summary>Correct Answer</summary>

**A** — Return the error with context to the coordinator agent.

Returning errors to the coordinator allows for informed decision-making. The coordinator can evaluate whether to retry, skip, or escalate the failure, ensuring system-level visibility rather than silent failure.

</details>

---

### Question 8 of 15

**Scenario:** Multi-Agent Research System

A web search agent queries three categories: academic databases (15 papers), industry reports (0 results), and patent databases (connection timeout).

**What approach enables the best recovery decisions?**

- **A.** Distinguish access failures (timeout) needing retry decisions from valid empty results ("0 results") representing successful queries
- **B.** Have the subagent retry transient failures internally
- **C.** Report both as failures requiring coordinator intervention
- **D.** Aggregate outcomes into a single success rate metric

<details>
<summary>Correct Answer</summary>

**A** — Distinguish access failures from valid empty results.

Distinguishing between access failures (transient timeouts) and valid empty results (successful lookups with no findings) allows the coordinator to manage resource budgets and retry strategies more effectively.

</details>

---

### Question 9 of 15

**Scenario:** Multi-Agent Research System

The web search subagent times out. You need to design how this failure information flows back to the coordinator.

**Which approach best enables intelligent recovery?**

- **A.** Return a generic "search unavailable" status after all retries are exhausted
- **B.** Propagate the timeout exception directly to a top-level handler
- **C.** Return structured error context including the failure type, the attempted query, any partial results, and potential alternative approaches
- **D.** Catch the timeout and return an empty result set marked as successful

<details>
<summary>Correct Answer</summary>

**C** — Return structured error context with failure type, query, partial results, and alternatives.

Detailed error context—including query attempts and partial results—enables the coordinator to perform intelligent recovery. This data is critical for deciding whether to adjust search parameters or proceed with a subset of data.

</details>

---

### Question 10 of 15

**Scenario:** Multi-Agent Research System

Combined outputs from search (85k tokens) and document analysis (70k tokens) total 155k tokens, but the synthesis agent performs optimally with inputs under 50k tokens.

**What's the most effective solution?**

- **A.** Modify upstream agents to return structured data (key facts, citations, relevance scores) instead of verbose content and reasoning
- **B.** Store findings in a vector database
- **C.** Have the synthesis agent process findings in sequential batches
- **D.** Add an intermediate summarization agent

<details>
<summary>Correct Answer</summary>

**A** — Modify upstream agents to return structured data instead of verbose content.

Token volume is best managed by requiring upstream agents to return only essential structured data. Eliminating verbose reasoning chains from subagent outputs preserves critical information while ensuring the synthesis agent remains within its optimal processing range.

</details>

---

### Question 11 of 15

**Scenario:** Multi-Agent Research System

Document analysis finds two sources with conflicting statistics (40% growth vs 12% growth). Both appear legitimate.

**What's the most effective way for the document analysis agent to handle this?**

- **A.** Include both figures without flagging them as conflicting
- **B.** Halt analysis and escalate to the coordinator immediately
- **C.** Complete the document analysis with both figures included, explicitly annotate the conflict with source attribution, and let the coordinator decide how to reconcile
- **D.** Apply credibility heuristics to select the most likely accurate figure

<details>
<summary>Correct Answer</summary>

**C** — Annotate the conflict with source attribution and let the coordinator reconcile.

This follows the **separation of concerns** principle. The analysis agent's role is extraction; by annotating the conflict, it enables the coordinator—which has broader research context—to make an informed reconciliation decision.

</details>

---

### Question 12 of 15

**Scenario:** Multi-Agent Research System

For a topic like "impact of AI on creative industries," the system produces a report covering only visual arts, missing music, writing, and film. Subagents completed tasks successfully, but the coordinator's logs show it decomposed the topic into "AI in digital art," "AI in graphic design," and "AI in photography."

**What is the most likely root cause?**

- **A.** The coordinator agent's task decomposition is too narrow, resulting in assignments that don't cover all relevant domains
- **B.** The web search agent's queries are not comprehensive enough
- **C.** The document analysis agent is filtering out non-visual industries
- **D.** The synthesis agent lacks instructions for identifying coverage gaps

<details>
<summary>Correct Answer</summary>

**A** — The coordinator agent's task decomposition is too narrow.

Logs show the missing coverage is a direct result of the coordinator's initial narrow task decomposition. Since subagents performed their assigned tasks successfully, the failure occurred upstream at the delegation stage.

</details>

---

### Question 13 of 15

**Scenario:** Multi-Agent Research System

Web search and document analysis agents have returned findings to the coordinator.

**What is the appropriate next step for producing an integrated research output?**

- **A.** The coordinator concatenates raw outputs and returns them
- **B.** The coordinator passes both sets of findings to the synthesis agent for unified integration
- **C.** Each agent sends findings to the report generation agent directly
- **D.** The document analysis agent requests search results and merges them

<details>
<summary>Correct Answer</summary>

**B** — The coordinator passes findings to the synthesis agent for unified integration.

In orchestrator-worker patterns, the coordinator maintains centralized control by collecting results from specialized workers and routing them to a dedicated synthesis agent for final integration and output production.

</details>

---

### Question 14 of 15

**Scenario:** Multi-Agent Research System

Synthesis quality is inconsistent. The agent reliably cites information from the first 15k and final 10k tokens of a 75k-token input, but frequently omits critical findings from the middle 50k tokens.

**How should you restructure the aggregated input?**

- **A.** Implement rotation of subagent result order
- **B.** Stream subagent results to the synthesis agent incrementally
- **C.** Place a key findings summary at the beginning of the aggregated input and organize detailed results with explicit section headers for easier navigation
- **D.** Summarize all outputs to under 20k tokens total

<details>
<summary>Correct Answer</summary>

**C** — Place a key findings summary at the beginning with explicit section headers.

This leverages the **Primacy Effect** to mitigate the **"Lost in the Middle"** phenomenon. Placing a key findings summary at the beginning ensures essential data occupies the most reliably attended context position, while headers help the model navigate middle-section content.

</details>

---

### Question 15 of 15

**Scenario:** Multi-Agent Research System

PDF parsing frequently encounters failures (corrupted sections, password protection). Currently, these terminate the subagent and trigger coordinator intervention.

**What's the most effective architectural improvement to reduce coordinator involvement in routine error handling?**

- **A.** Create a dedicated error-handling agent
- **B.** Have the coordinator validate all documents before dispatching
- **C.** Configure subagents to always return partial results with "success" status
- **D.** Have the subagent implement local recovery for transient failures and only propagate errors it cannot resolve to the coordinator

<details>
<summary>Correct Answer</summary>

**D** — Have the subagent implement local recovery for transient failures.

Handling errors at the lowest possible level follows the **principle of local recovery**. Enabling subagents to independently resolve routine parsing issues reduces unnecessary coordinator overhead and simplifies global error management.

</details>

---

## Answer Key & Study Guide

---

### Performance Summary by Domain

| Domain | Score | Status |
|--------|-------|--------|
| Code Generation with Claude Code | 11/15 (73%) | Strength |
| Customer Support Resolution Agent | 8/15 (53%) | Area for Improvement |
| Claude Code for Continuous Integration | 5/15 (33%) | Area for Improvement |
| Multi-Agent Research System | 8/15 (53%) | Area for Improvement |

---

### Key Concepts to Master

- **Iterative Refinement:** Prioritize providing 2-3 concrete input-output examples over verbose prose. This eliminates semantic ambiguity and improves generation accuracy.

- **Task Decomposition:** Split large review tasks into focused per-file passes to combat "Attention Dilution" and ensure consistent feedback across large inputs.

- **Context Management:** Use persistent "case facts" blocks to safeguard transactional precision against summarization loss in long-running sessions.

- **Workflow Enforcement:** Implement programmatic prerequisites for critical agent steps to ensure mandatory sequences (e.g., identity verification) are strictly followed.

- **Multi-Instance Verification:** Mitigate "Confirmation Bias" in automated reviews by using a second, independent Claude instance for verification.

- **Error Handling Principles:** Follow the principle of local recovery by resolving transient errors within subagents and only propagating structured failure context for unresolvable issues.

- **Context Optimization:** Combat the "Lost in the Middle" phenomenon by placing critical summaries at the start of long inputs and utilizing structured headers.

- **Configuration Hierarchy:** Distinguish between user-level scope and project-level scope. Shared standards and custom tools should reside in project-level configurations for team-wide consistency.

- **Batch API Strategy:** Reserve the Message Batches API for asynchronous, high-latency tasks like technical debt reporting; it cannot support iterative, real-time tool-calling workflows.
