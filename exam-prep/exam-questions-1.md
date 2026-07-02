# Anthropic Architecture Exam - Practice Questions

---

## Section 1: Customer Support Resolution Agent

---

### Question 1 of 15

**Scenario:** Customer Support Resolution Agent

Your agent handles single-concern requests with 94% accuracy (e.g., "I need a refund for order #1234"). However, when customers include multiple concerns in one message (e.g., "I need a refund for order #1234 and also want to update my shipping address for order #5678"), tool selection accuracy drops to 58%. The agent typically addresses only one concern or mixes up parameters between requests.

**What's the most effective approach to improve reliability for multi-concern requests?**

- **A.** Implement a preprocessing layer that uses a separate model call to decompose multi-concern messages into individual requests, process each independently, then combine the results.
- **B.** Consolidate related tools into fewer, more general-purpose tools.
- **C.** Implement response validation that detects incomplete responses and automatically re-prompts the agent to address any missed concerns.
- **D.** Add few-shot examples to your prompt demonstrating the correct reasoning and tool sequence for multi-concern requests.

<details>
<summary>Correct Answer</summary>

**D** — Add few-shot examples to your prompt demonstrating the correct reasoning and tool sequence for multi-concern requests.

Adding few-shot examples demonstrating correct reasoning and tool sequencing for multi-concern requests is the most effective approach because the agent already handles individual concerns well at 94% accuracy—it simply needs pattern guidance for handling multiple concerns in one message. This is a low-cost, proven technique that directly addresses the root cause of the agent failing to decompose and properly route parameters across multiple requests.

</details>

---

### Question 2 of 15

**Scenario:** Customer Support Resolution Agent

Production logs show the agent sometimes selects `get_customer` when `lookup_order` would be more appropriate, particularly for ambiguous requests like "I need help with my recent purchase." You decide to add few-shot examples to your system prompt to improve tool selection.

**Which approach will most effectively address this issue?**

- **A.** Add 10-15 examples of clear, unambiguous requests that demonstrate correct tool selection for each tool's typical use cases.
- **B.** Add explicit "use when" and "do not use when" guidelines in each tool's description covering the ambiguous cases.
- **C.** Add examples grouped by tool—all `get_customer` scenarios together, then all `lookup_order` scenarios.
- **D.** Add 4-6 examples targeting ambiguous scenarios, each showing reasoning for why one tool was chosen over plausible alternatives.

<details>
<summary>Correct Answer</summary>

**D** — Add 4-6 examples targeting ambiguous scenarios, each showing reasoning for why one tool was chosen over plausible alternatives.

</details>

---

### Question 3 of 15

**Scenario:** Customer Support Resolution Agent

Your agent achieves 55% first-contact resolution, well below the 80% target. Logs show it escalates straightforward cases (standard damage replacements with photo evidence) while attempting to autonomously handle complex situations requiring policy exceptions.

**What's the most effective way to improve escalation calibration?**

- **A.** Add explicit escalation criteria to your system prompt with few-shot examples demonstrating when to escalate versus resolve autonomously.
- **B.** Implement sentiment analysis to detect customer frustration levels and automatically escalate when negative sentiment exceeds a threshold.
- **C.** Deploy a separate classifier model trained on historical tickets to predict which requests need escalation before the main agent begins processing.
- **D.** Have the agent self-report a confidence score (1-10) before each response and automatically route requests to humans when confidence falls below a threshold.

<details>
<summary>Correct Answer</summary>

**A** — Add explicit escalation criteria to your system prompt with few-shot examples demonstrating when to escalate versus resolve autonomously.

Adding explicit escalation criteria with few-shot examples directly addresses the root cause—unclear decision boundaries between straightforward and complex cases. This is the most proportionate and effective first intervention, as it teaches the agent precisely when to escalate versus resolve autonomously without requiring additional infrastructure.

</details>

---

### Question 4 of 15

**Scenario:** Customer Support Resolution Agent

Your `get_customer` tool returns all matches when searching by name. Claude currently picks the customer with the most recent order when multiple results are returned, but production data shows this causes 15% of multi-match cases to proceed with the wrong customer account.

**How should you address this?**

- **A.** Instruct Claude to ask for an additional identifier (email, phone, or order number) when `get_customer` returns multiple matches, before taking any customer-specific action.
- **B.** Add few-shot examples showing Claude how to use conversational context (products mentioned, dates referenced) to infer the correct customer without requiring clarification.
- **C.** Modify `get_customer` to return only the single most likely match based on a ranking algorithm, simplifying Claude's decision by eliminating ambiguous results.
- **D.** Implement a confidence scoring system that proceeds automatically above 85% confidence and prompts for clarification below that threshold.

<details>
<summary>Correct Answer</summary>

**A** — Instruct Claude to ask for an additional identifier (email, phone, or order number) when `get_customer` returns multiple matches.

Asking the user for an additional identifier (such as email, phone, or order number) is the most reliable way to disambiguate multiple matches, since the user has definitive knowledge of their own identity. One extra conversational turn is a small cost to eliminate the 15% error rate caused by incorrect customer selection.

</details>

---

### Question 5 of 15

**Scenario:** Customer Support Resolution Agent

Your support agent uses progressive summarization—when context reaches 70% capacity, older turns are summarized while recent ones remain verbatim. Production logs reveal a pattern: customers reference specific amounts ("the 15% discount I mentioned"), but the agent responds with incorrect values. Investigation shows these details were stated 20+ turns ago and got condensed into vague summaries like "discussed promotional pricing."

**What's the most effective fix?**

- **A.** Store full conversation history externally and implement retrieval to search it when the agent detects reference phrases like "as I mentioned."
- **B.** Revise the summarization prompt to explicitly preserve all numerical values, percentages, dates, and customer-stated expectations verbatim.
- **C.** Increase the summarization threshold from 70% to 85% capacity so conversations have more room before summarization triggers.
- **D.** Extract transactional facts (amounts, dates, order numbers) into a persistent "case facts" block included in each prompt, outside the summarized history.

<details>
<summary>Correct Answer</summary>

**D** — Extract transactional facts (amounts, dates, order numbers) into a persistent "case facts" block included in each prompt, outside the summarized history.

Extracting transactional facts into a persistent "case facts" block addresses the root cause: summarization is inherently lossy for precise details. By preserving critical information in a structured block outside the summarized history, these facts remain reliably available in every prompt regardless of how many turns are summarized.

**Note:** Revising the summarization prompt to preserve numerical values sounds reasonable but is unreliable in practice—LLMs don't consistently follow such preservation instructions under context pressure, meaning summarization will still be lossy for precise details.

> **Study Area:** Customer Support Resolution Agent — review *Conversation Context Management* concepts in the exam study guide.

</details>

---

### Question 6 of 15

**Scenario:** Customer Support Resolution Agent

You're implementing the agentic loop for your support agent. After each API call to Claude, you need to determine whether to continue the loop (execute the requested tools and call Claude again) or stop (present the final response to the customer).

**What determines this decision?**

- **A.** Parse Claude's response text for phrases like "I've completed" or "Is there anything else?"—these natural language signals indicate the task is finished.
- **B.** Set a maximum iteration count (e.g., 10 calls) and stop when reached, regardless of whether Claude indicates more work is needed.
- **C.** Check whether the response includes any assistant text content—if Claude generated explanatory text, the loop should end.
- **D.** Check the `stop_reason` field in Claude's response—continue when it equals `"tool_use"` and stop when it equals `"end_turn"`.

<details>
<summary>Correct Answer</summary>

**D** — Check the `stop_reason` field in Claude's response.

The `stop_reason` field is Claude's explicit, structured signal for loop control: `"tool_use"` indicates Claude wants to execute a tool and receive the results back, while `"end_turn"` indicates Claude has completed its response and the loop should terminate.

</details>

---

### Question 7 of 15

**Scenario:** Customer Support Resolution Agent

Production metrics show that when your agent resolves complex cases involving billing disputes or multi-order returns, customer satisfaction scores are 15% lower than for simple cases—even when the resolution is technically correct. Root cause analysis reveals the agent provides accurate resolutions but inconsistently explains the reasoning: sometimes omitting relevant policy details, other times missing timeline information or next steps. The specific context gaps vary by case. You want to improve resolution quality without adding human review overhead.

**Which approach is most effective?**

- **A.** Add a confirmation step where the agent asks "Does this fully address your concern?" before closing, letting customers request additional information if needed.
- **B.** Increase the model tier from Haiku to Sonnet for complex cases, routing based on detected case complexity.
- **C.** Add a self-critique step where the agent evaluates its draft response for completeness—ensuring it addresses the customer's concern, includes relevant context, and anticipates follow-up questions.
- **D.** Implement few-shot examples in the system prompt showing complete resolution explanations for five common complex case types, demonstrating how to include policy context, timelines, and next steps.

<details>
<summary>Correct Answer</summary>

**C** — Add a self-critique step where the agent evaluates its draft response for completeness.

A self-critique step (evaluator-optimizer pattern) directly addresses the root cause of inconsistent explanation completeness by having the agent evaluate its own draft against specific criteria—such as policy context, timelines, and next steps—before presenting it. This catches case-specific gaps that vary across different complex scenarios without requiring human review.

> **Study Area:** Customer Support Resolution Agent — review *Self-Evaluation Patterns* concepts in the exam study guide.

</details>

---

### Question 8 of 15

**Scenario:** Customer Support Resolution Agent

In testing, you notice the agent frequently calls `get_customer` when users ask about order status, even though `lookup_order` would be more appropriate.

**What should you examine first to address this issue?**

- **A.** Reduce the number of tools available to the agent to simplify selection.
- **B.** Review tool descriptions to ensure they clearly distinguish each tool's purpose.
- **C.** Add few-shot examples covering every possible order-related query pattern to the system prompt.
- **D.** Implement a pre-processing classifier that detects order queries and routes directly to `lookup_order`.

<details>
<summary>Correct Answer</summary>

**B** — Review tool descriptions to ensure they clearly distinguish each tool's purpose.

Tool descriptions are the primary input the model uses to decide which tool to call. When an agent consistently selects the wrong tool, the first diagnostic step is to examine whether the tool descriptions clearly distinguish each tool's purpose and specify when each should be used.

</details>

---

### Question 9 of 15

**Scenario:** Customer Support Resolution Agent

Production metrics show your agent averages 4+ API round-trips per resolution. Analysis reveals Claude frequently requests `get_customer` and `lookup_order` in separate sequential turns even when both are needed upfront.

**What's the most effective way to reduce round-trips?**

- **A.** Create composite tools like `get_customer_with_orders` that bundle common lookup combinations into single calls.
- **B.** Prompt Claude to batch tool requests per turn, and return all tool results together before the next API call.
- **C.** Implement speculative execution that automatically calls likely-needed tools alongside any requested tool, returning all results regardless of what was requested.
- **D.** Increase `max_tokens` to give Claude more space to plan ahead and naturally batch its tool requests.

<details>
<summary>Correct Answer</summary>

**B** — Prompt Claude to batch tool requests per turn, and return all tool results together before the next API call.

Prompting Claude to batch related tool requests in a single turn, and returning all results together before the next API call, leverages Claude's native ability to request multiple tools simultaneously. This is the most effective approach because it directly addresses the sequential calling pattern with minimal architectural changes.

</details>

---

### Question 10 of 15

**Scenario:** Customer Support Resolution Agent

Production logs reveal that the agent misinterprets data from your MCP tools: Unix timestamps from `get_customer`, ISO 8601 dates from `lookup_order`, and numeric status codes (1=pending, 2=shipped). Some tools are third-party MCP servers you cannot modify.

**What's the most maintainable approach to normalize data formats?**

- **A.** Use a PostToolUse hook to intercept tool results and apply formatting transformations before agent processing.
- **B.** Create a `normalize_data` tool that the agent calls after each data retrieval to transform values.
- **C.** Add detailed format documentation to your system prompt explaining each tool's data conventions.
- **D.** Modify tools you control to return human-readable formats; create wrapper tools for third-party tools.

<details>
<summary>Correct Answer</summary>

**A** — Use a PostToolUse hook to intercept tool results and apply formatting transformations before agent processing.

Using a PostToolUse hook provides a centralized, deterministic point to intercept and normalize all tool outputs—including those from third-party MCP servers—before the agent processes them. This is the most maintainable approach because it applies transformations uniformly via code rather than relying on LLM interpretation or agent behavior.

</details>

---

### Question 11 of 15

**Scenario:** Customer Support Resolution Agent

Production logs reveal a consistent pattern: when customers include "account" in messages (e.g., "I want to check my account for the order I placed yesterday"), the agent calls `get_customer` first 78% of the time. When customers phrase similar requests without "account" (e.g., "I want to check on the order I placed yesterday"), it calls `lookup_order` first 93% of the time. The tool descriptions are well-written and unambiguous.

**What is the most likely root cause of this discrepancy?**

- **A.** The system prompt contains keyword-sensitive instructions that steer behavior based on terms like "account," creating unintended tool selection patterns.
- **B.** The model requires more training data on multi-concept messages and should be fine-tuned on examples that include both account and order language.
- **C.** The tool descriptions need additional negative examples specifying when NOT to use each tool to prevent this keyword-triggered confusion.
- **D.** The model's base training creates associations between "account" terminology and customer-related operations that override the tool descriptions.

<details>
<summary>Correct Answer</summary>

**A** — The system prompt contains keyword-sensitive instructions that steer behavior based on terms like "account."

This is the most likely root cause because the systematic, keyword-triggered pattern (78% vs 93%) strongly suggests explicit routing logic in the system prompt that reacts to the word "account" and directs the agent toward customer-related tools. Since the tool descriptions are already well-written and unambiguous, the discrepancy points to prompt-level instructions creating unintended behavioral steering.

</details>

---

### Question 12 of 15

**Scenario:** Customer Support Resolution Agent

After calling `get_customer` and `lookup_order`, the agent has retrieved all available system data but faces uncertainty.

**Which situation represents the most appropriate trigger for calling `escalate_to_human`?**

- **A.** The customer claims they never received their order, but tracking shows it was delivered and signed for at their address three days ago. The agent should escalate because presenting contradictory evidence might damage the customer relationship.
- **B.** The customer's message mentions both a billing question and a product return. The agent should escalate so a human can coordinate handling both issues in a single interaction.
- **C.** The customer requests a price match against a competitor. Your policies allow adjustments for price drops on your own site within 14 days but are silent on competitor pricing. The agent should escalate for policy interpretation.
- **D.** The customer wants to cancel an order that shipped yesterday, with delivery scheduled for tomorrow. The agent should escalate because the customer might change their mind once they receive the package.

<details>
<summary>Correct Answer</summary>

**C** — The customer requests a price match against a competitor where policies are silent on competitor pricing.

This represents a genuine policy gap where the company's guidelines cover own-site price drops but are silent on competitor price matching, meaning the agent cannot fabricate a policy and must escalate for human judgment on how to interpret or extend existing rules.

</details>

---

### Question 13 of 15

**Scenario:** Customer Support Resolution Agent

Production data shows that in 12% of cases, your agent skips `get_customer` entirely and calls `lookup_order` using only the customer's stated name, occasionally leading to misidentified accounts and incorrect refunds.

**What change would most effectively address this reliability issue?**

- **A.** Enhance the system prompt to state that customer verification via `get_customer` is mandatory before any order operations.
- **B.** Add few-shot examples showing the agent always calling `get_customer` first, even when customers volunteer order details.
- **C.** Add a programmatic prerequisite that blocks `lookup_order` and `process_refund` calls until `get_customer` has returned a verified customer ID.
- **D.** Implement a routing classifier that analyzes each request and enables only the subset of tools appropriate for that request type.

<details>
<summary>Correct Answer</summary>

**C** — Add a programmatic prerequisite that blocks `lookup_order` and `process_refund` calls until `get_customer` has returned a verified customer ID.

Adding a programmatic prerequisite that blocks downstream tools until `get_customer` returns a verified customer ID provides a deterministic guarantee that the required sequence is followed. This is the most effective approach because it removes the possibility of the agent skipping verification, regardless of LLM behavior.

</details>

---

### Question 14 of 15

**Scenario:** Customer Support Resolution Agent

Production logs show that for simple requests like "refund order #1234", your agent succeeds in 3-4 tool calls with 91% resolution rate. However, for complex requests like "I've been charged twice, my discount didn't apply, and I want to cancel", the agent averages 12+ tool calls with only 54% resolution—often investigating concerns sequentially and gathering redundant customer data for each one.

**What's the most effective change to improve complex request handling?**

- **A.** Reduce the number of available tools by consolidating `get_customer`, `lookup_order`, and billing-related lookups into a single `investigate_issue` tool.
- **B.** Add few-shot examples demonstrating ideal tool call sequences for various multi-part billing scenarios to your system prompt.
- **C.** Decompose the request into distinct concerns, then investigate each in parallel using shared customer context before synthesizing a resolution.
- **D.** Add explicit verification gates between steps requiring the agent to checkpoint after resolving each concern before moving to the next.

<details>
<summary>Correct Answer</summary>

**C** — Decompose the request into distinct concerns, then investigate each in parallel using shared customer context before synthesizing a resolution.

Decomposing the request into distinct concerns and investigating them in parallel with shared customer context directly addresses both core issues: it eliminates redundant data fetching by reusing context across concerns and reduces total tool calls by parallelizing investigations before synthesizing a unified resolution.

</details>

---

## Section 2: Claude Code for Continuous Integration

---

### Question 1 of 15

**Scenario:** Claude Code for Continuous Integration

A pull request modifies 14 files across the stock tracking module. Your single-pass review analyzing all files together produces inconsistent results: detailed feedback for some files but superficial comments for others, obvious bugs missed, and contradictory feedback—flagging a pattern as problematic in one file while approving identical code elsewhere in the same PR.

**How should you restructure the review?**

- **A.** Run three independent review passes on the full PR and only flag issues that appear in at least two of the three runs.
- **B.** Split into focused passes: analyze each file individually for local issues, then run a separate integration-focused pass examining cross-file data flow.
- **C.** Require developers to split large PRs into smaller submissions of 3-4 files before the automated review runs.
- **D.** Switch to a higher-tier model with a larger context window to give all 14 files adequate attention in one pass.

<details>
<summary>Correct Answer</summary>

**B** — Split into focused passes: analyze each file individually for local issues, then run a separate integration-focused pass examining cross-file data flow.

Splitting the review into focused per-file passes directly addresses the root cause of attention dilution, ensuring consistent depth and catching local issues reliably. A separate integration-focused pass then handles cross-file concerns like data flow dependencies, covering both dimensions of review quality.

</details>

---

### Question 2 of 15

**Scenario:** Claude Code for Continuous Integration

Your automated code review system shows inconsistent severity ratings—similar issues like null pointer risks receive "critical" severity in some PRs but only "medium" in others. Developer trust is declining because teams can't predict which findings require immediate attention.

**What's the most effective way to improve severity consistency?**

- **A.** Add a CLAUDE.md file that lists issue types and their default severities, instructing Claude to reference this mapping when assigning ratings.
- **B.** Include explicit severity criteria in your prompt with concrete code examples for each severity level.
- **C.** Request that Claude include its reasoning for each severity assignment, then use that reasoning to manually calibrate and adjust ratings during review.
- **D.** Modify the prompt to ask Claude to rate severity relative to other issues in the same PR, so the most severe issue is always marked critical and others rated proportionally.

<details>
<summary>Correct Answer</summary>

**B** — Include explicit severity criteria in your prompt with concrete code examples for each severity level.

Including explicit severity criteria with concrete code examples directly addresses the root cause of inconsistency by removing ambiguity about what each severity level means. This is a proven prompt engineering technique that gives the model clear reference points for classification, leading to more reliable and predictable severity assignments.

</details>

---

### Question 3 of 15

**Scenario:** Claude Code for Continuous Integration

Your CI/CD system performs three types of Claude-powered analysis:
1. Quick style checks on each PR that block merging until complete
2. Comprehensive security audits of the entire codebase run weekly
3. Test case generation triggered nightly for recently-modified modules

The Message Batches API offers 50% cost savings but can take up to 24 hours to process. You want to optimize API costs while maintaining acceptable developer experience.

**Which combination correctly matches each task to its API approach?**

- **A.** Use synchronous calls for PR style checks; use the Message Batches API for weekly security audits and nightly test generation.
- **B.** Use the Message Batches API for all three tasks to maximize the 50% cost savings, and configure the pipeline to poll for batch completion.
- **C.** Use synchronous calls for all three tasks for consistent response times, and rely on prompt caching to reduce costs across all workloads.
- **D.** Use synchronous calls for PR style checks and nightly test generation; use Message Batches API only for weekly security audits.

<details>
<summary>Correct Answer</summary>

**A** — Use synchronous calls for PR style checks; use the Message Batches API for weekly security audits and nightly test generation.

PR style checks block developers and require immediate responses via synchronous calls, while weekly security audits and nightly test generation are scheduled tasks with flexible timelines that can easily tolerate the up-to-24-hour batch processing window, capturing the 50% cost savings on both.

</details>

---

### Question 4 of 15

**Scenario:** Claude Code for Continuous Integration

After an initial automated review generates 12 findings, a developer pushes new commits to address the issues. When the review runs again, it produces 8 findings—but developers report that 5 duplicate earlier comments on code that was already fixed in the new commits.

**What's the most effective way to eliminate this redundant feedback while maintaining thorough analysis?**

- **A.** Add a post-processing filter that removes findings matching previous file paths and issue descriptions before posting comments.
- **B.** Include prior review findings in context, instructing Claude to only report new or still-unaddressed issues.
- **C.** Run reviews only on initial PR creation and final pre-merge state, skipping intermediate commits.
- **D.** Restrict the review scope to only files modified in the most recent push, excluding files from earlier commits.

<details>
<summary>Correct Answer</summary>

**B** — Include prior review findings in context, instructing Claude to only report new or still-unaddressed issues.

Including prior review findings in context allows Claude to intelligently distinguish between new issues and those already addressed by recent commits. This approach maintains thorough analysis while leveraging Claude's reasoning ability to avoid redundant feedback on fixed code.

</details>

---

### Question 5 of 15

**Scenario:** Claude Code for Continuous Integration

Your automated code review averages 15 findings per pull request, with developers reporting a 40% false positive rate. The bottleneck is investigation time: developers must click into each finding to read Claude's reasoning before deciding whether to address or dismiss it. Your CLAUDE.md already contains comprehensive rules for acceptable patterns, and stakeholders have rejected any approach that filters findings before developer review.

**What change would best address the investigation time bottleneck?**

- **A.** Categorize findings as "blocking issues" versus "suggestions" with tiered review requirements.
- **B.** Add a post-processor that analyzes finding patterns and automatically suppresses those matching historical false positive signatures.
- **C.** Require Claude to include its reasoning and confidence assessment inline with each finding.
- **D.** Configure Claude to only surface findings it assesses as high confidence, filtering out uncertain flags before developers see them.

<details>
<summary>Correct Answer</summary>

**C** — Require Claude to include its reasoning and confidence assessment inline with each finding.

Including reasoning and confidence assessments inline with each finding directly addresses the investigation time bottleneck by allowing developers to quickly evaluate findings without clicking into each one separately. This approach respects the constraint against filtering, since all findings remain visible while making triage significantly faster.

> **Study Area:** Claude Code for Continuous Integration — review *False Positive Reduction* concepts in the exam study guide.

</details>

---

### Question 6 of 15

**Scenario:** Claude Code for Continuous Integration

Your CI pipeline includes two Claude-powered code review modes: a pre-merge-commit hook that blocks PR merging until complete, and "deep analysis" that runs overnight, polls for batch completion, then posts detailed suggestions to the PR. You want to reduce API costs using the Message Batches API, which offers 50% cost savings but requires polling and may take up to 24 hours to complete.

**Which mode should use batch processing?**

- **A.** Neither mode.
- **B.** Pre-merge-commit hook only.
- **C.** Deep analysis only.
- **D.** Both modes.

<details>
<summary>Correct Answer</summary>

**C** — Deep analysis only.

Deep analysis is the ideal candidate for batch processing because it already runs overnight, tolerates latency, and uses a polling model to check for completion before posting results—perfectly matching the Message Batches API's asynchronous, poll-based design while capturing the 50% cost savings.

</details>

---

### Question 7 of 15

**Scenario:** Claude Code for Continuous Integration

Your automated review analyzes comments and docstrings. The current prompt instructs Claude to "check that comments are accurate and up-to-date." Findings frequently flag acceptable patterns (TODO markers, straightforward descriptions) while missing comments that describe behavior the code no longer implements.

**What change addresses the root cause of this inconsistent analysis?**

- **A.** Add few-shot examples of misleading comments to help the model recognize similar patterns in the codebase.
- **B.** Filter out TODO, FIXME, and descriptive comment patterns before analysis to reduce noise.
- **C.** Include git blame data so Claude can identify comments that predate recent code modifications.
- **D.** Specify explicit criteria: flag comments only when their claimed behavior contradicts actual code behavior.

<details>
<summary>Correct Answer</summary>

**D** — Specify explicit criteria: flag comments only when their claimed behavior contradicts actual code behavior.

Specifying explicit criteria—flag comments only when their claimed behavior contradicts actual code behavior—directly addresses the root cause by replacing the vague instruction with a precise definition of what constitutes a problem. This eliminates both false positives on acceptable patterns and false negatives on genuinely misleading comments.

> **Study Area:** Claude Code for Continuous Integration — review *Prompt Specificity* concepts in the exam study guide.

</details>

---

### Question 8 of 15

**Scenario:** Claude Code for Continuous Integration

Your automated review generates test case suggestions for each PR. When reviewing a PR that adds course completion tracking, Claude suggests 10 test cases but developer feedback indicates 6 duplicate scenarios already covered in the existing test suite.

**What change would most effectively reduce duplicate suggestions?**

- **A.** Include the existing test file in the context so Claude can identify what scenarios are already covered.
- **B.** Reduce requested suggestions from 10 to 5, assuming Claude will prioritize the most valuable cases first.
- **C.** Implement post-processing that filters suggestions whose descriptions match keywords from existing test names.
- **D.** Add instructions directing Claude to focus exclusively on edge cases and error conditions rather than successful paths.

<details>
<summary>Correct Answer</summary>

**A** — Include the existing test file in the context so Claude can identify what scenarios are already covered.

Including the existing test file in the context directly addresses the root cause of duplication: Claude can only avoid suggesting already-covered scenarios if it knows what tests already exist. This gives Claude the information needed to reason about which suggestions would be genuinely new and valuable.

</details>

---

### Question 9 of 15

**Scenario:** Claude Code for Continuous Integration

Your automated reviews identify valid issues but developers report the feedback isn't actionable. Findings say things like "complex ticket allocation logic" or "potential null pointer" without specifying what to change. When you add detailed instructions like "always include specific fix suggestions," the model still produces inconsistent output—sometimes detailed, sometimes vague.

**What prompting technique would most reliably produce consistently actionable feedback?**

- **A.** Expand the context window to include more of the surrounding codebase so the model has sufficient information to suggest specific fixes.
- **B.** Add 3-4 few-shot examples showing the exact format you want: issue identified, code location, specific fix suggestion.
- **C.** Further refine the instructions with more explicit requirements for each part of the feedback format (location, issue, severity, suggested fix).
- **D.** Implement a two-pass approach where one prompt identifies issues and a second prompt generates fixes, allowing specialization.

<details>
<summary>Correct Answer</summary>

**B** — Add 3-4 few-shot examples showing the exact format you want: issue identified, code location, specific fix suggestion.

Few-shot examples are the most effective technique for achieving consistent output format when instructions alone produce variable results. Providing 3-4 examples showing the exact desired format (issue, location, specific fix) gives the model a concrete pattern to follow, which is more reliable than abstract instructions.

> **Study Area:** Claude Code for Continuous Integration — review *Few-Shot Prompting* concepts in the exam study guide.

</details>

---

### Question 10 of 15

**Scenario:** Claude Code for Continuous Integration

Analysis of your automated code review shows significant variation in false positive rates across finding categories:

| Category | False Positive Rate |
|----------|-------------------|
| Security & Correctness | 8% |
| Performance | 18% |
| Style & Naming | 52% |
| Documentation | 48% |

Developer surveys indicate growing distrust—many have started dismissing findings without review because "half are wrong." The high false positive categories are undermining confidence in the accurate categories.

**What approach best restores developer trust while improving the system?**

- **A.** Temporarily disable high false positive categories (style, naming, documentation) and run only high-precision categories while improving prompts.
- **B.** Apply a uniform strictness reduction across all categories to bring the overall false positive rate to an acceptable level.
- **C.** Keep all categories but display a confidence score with each finding, letting developers decide which to investigate.
- **D.** Keep all categories enabled while adding few-shot examples to improve each category's accuracy over the coming weeks.

<details>
<summary>Correct Answer</summary>

**A** — Temporarily disable high false positive categories (style, naming, documentation) and run only high-precision categories while improving prompts.

Temporarily disabling the high false positive categories immediately stops trust erosion by removing the noise that causes developers to dismiss all findings, while preserving the value of high-precision categories like security and correctness. This approach allows time to improve prompts for the problematic categories before re-enabling them, rebuilding trust through demonstrated accuracy.

> **Study Area:** Claude Code for Continuous Integration — review *False Positive Reduction* concepts in the exam study guide.

</details>

---

### Question 11 of 15

**Scenario:** Claude Code for Continuous Integration

Your pipeline script runs `claude "Analyze this pull request for security issues"` but the job hangs indefinitely. Logs indicate Claude Code is waiting for interactive input.

**What's the correct approach to run Claude Code in an automated pipeline?**

- **A.** Add the `-p` flag: `claude -p "Analyze this pull request for security issues"`
- **B.** Redirect stdin from /dev/null: `claude "Analyze this pull request for security issues" < /dev/null`
- **C.** Add the `--batch` flag: `claude --batch "Analyze this pull request for security issues"`
- **D.** Set the environment variable `CLAUDE_HEADLESS=true` before running the command.

<details>
<summary>Correct Answer</summary>

**A** — Add the `-p` flag: `claude -p "Analyze this pull request for security issues"`

The `-p` (or `--print`) flag is the documented way to run Claude Code in non-interactive mode. It processes the given prompt, outputs the result to stdout, and exits without waiting for user input, making it ideal for CI/CD pipelines.

</details>

---

### Question 12 of 15

**Scenario:** Claude Code for Continuous Integration

Your team wants to reduce API costs for automated analysis. Currently, real-time Claude calls power two workflows: (1) a blocking pre-merge check that must complete before developers can merge, and (2) a technical debt report generated overnight for review the next morning. Your manager proposes switching both to the Message Batches API for its 50% cost savings.

**How should you evaluate this proposal?**

- **A.** Keep real-time calls for both workflows to avoid batch result ordering issues.
- **B.** Switch both workflows to batch processing with status polling to check for completion.
- **C.** Use batch processing for the technical debt reports only; keep real-time calls for pre-merge checks.
- **D.** Switch both to batch processing with a timeout fallback to real-time if batches take too long.

<details>
<summary>Correct Answer</summary>

**C** — Use batch processing for the technical debt reports only; keep real-time calls for pre-merge checks.

This is the correct approach because the Message Batches API's up to 24-hour processing time with no guaranteed latency SLA makes it ideal for overnight technical debt reports but unsuitable for blocking pre-merge checks where developers are waiting. This matches each workflow to the appropriate API based on its latency requirements.

</details>

---

### Question 13 of 15

**Scenario:** Claude Code for Continuous Integration

Your CI pipeline runs the Claude Code CLI (with `--print` mode) using CLAUDE.md to provide project context for code reviews, and developers generally find the reviews insightful. However, they report that integrating findings into your workflow is difficult—Claude produces narrative paragraphs that must be manually copied into PR comments. Your team wants to automatically post each finding as a separate inline PR comment at the relevant code location, which requires structured data with file path, line number, severity, and suggested fix.

**What's the most effective approach?**

- **A.** Use CLI flags `--output-format json` and `--json-schema` to enforce structured findings, then parse output to post inline comments via the GitHub API.
- **B.** Include explicit formatting instructions in your review prompt requiring each finding to follow a parseable template like `[FILE:path] [LINE:n] [SEVERITY:level] ...`.
- **C.** Add a "Review Output Format" section to CLAUDE.md with examples showing structured findings, so Claude learns the expected format from project context.
- **D.** Keep the narrative review format but add a summarization step that uses Claude to generate a structured JSON summary of the findings.

<details>
<summary>Correct Answer</summary>

**A** — Use CLI flags `--output-format json` and `--json-schema` to enforce structured findings, then parse output to post inline comments via the GitHub API.

Using `--output-format json` with `--json-schema` enforces structured output at the CLI level, guaranteeing well-formed JSON with the required fields (file path, line number, severity, suggested fix) that can be reliably parsed and posted as inline PR comments via the GitHub API. This is the most effective approach because it leverages native CLI capabilities designed specifically for structured output enforcement.

</details>

---

### Question 14 of 15

**Scenario:** Claude Code for Continuous Integration

Your team uses Claude Code to generate code suggestions, but you notice a pattern: subtle issues—performance optimizations that break edge cases, cleanups that change behavior unexpectedly—only surface when a different team member reviews the PR. Claude's reasoning during generation shows it considered these cases but concluded its approach was correct.

**Which approach directly addresses the root cause of this self-review limitation?**

- **A.** Include comprehensive test files and documentation in the prompt context so Claude better understands expected behavior during generation.
- **B.** Enable extended thinking mode for the generation pass, allowing more thorough deliberation before producing suggestions.
- **C.** Have a second, independent Claude Code instance review the changes without seeing the generator's reasoning.
- **D.** Add explicit self-review instructions to the generation prompt, asking Claude to critique its own suggestions before finalizing output.

<details>
<summary>Correct Answer</summary>

**C** — Have a second, independent Claude Code instance review the changes without seeing the generator's reasoning.

Using a second, independent Claude Code instance without access to the generator's reasoning directly addresses the root cause by eliminating confirmation bias. This fresh perspective mirrors the benefit of human peer review, where a different team member catches issues the original author rationalized away.

</details>

---

### Question 15 of 15

**Scenario:** Claude Code for Continuous Integration

The code review component works iteratively: Claude analyzes a changed file, then may request related files (imports, base classes, tests) via tool calling to understand context before providing final feedback. Your application defines a tool that lets Claude request file contents; Claude invokes this tool, receives results, and continues its analysis. You're evaluating batch processing to reduce API costs.

**What is the primary technical constraint when considering batch processing for this workflow?**

- **A.** The asynchronous model prevents executing tools mid-request and returning results for Claude to continue analysis.
- **B.** Batch processing latency of up to 24 hours is too slow for pull request feedback, though the workflow could otherwise function.
- **C.** Batch processing lacks request correlation identifiers for matching outputs to input requests.
- **D.** The batch API doesn't support tool definitions in request parameters.

<details>
<summary>Correct Answer</summary>

**A** — The asynchronous model prevents executing tools mid-request and returning results for Claude to continue analysis.

The batch API's asynchronous fire-and-forget model means there is no mechanism to intercept a tool call mid-request, execute the tool, and return results for Claude to continue its analysis. This fundamentally breaks iterative tool-calling workflows that require multiple rounds of tool invocation and response within a single logical interaction.

> **Study Area:** Claude Code for Continuous Integration — review *Batch Processing* concepts in the exam study guide.

</details>

---

## Section 3: Code Generation with Claude Code

---

### Question 1 of 15

**Scenario:** Code Generation with Claude Code

You've created a `/commit` skill in `.claude/skills/commit/SKILL.md` that your team uses. One developer wants to customize it for their personal workflow (different commit message format, additional checks) without affecting teammates.

**What should you recommend?**

- **A.** Add username-based conditional logic to the project skill's frontmatter.
- **B.** Create a personal version at `~/.claude/skills/commit/SKILL.md` with the same name.
- **C.** Set `override: true` in the personal skill's frontmatter to take precedence over the project version.
- **D.** Create a personal version in `~/.claude/skills/` with a different name like `/my-commit`.

<details>
<summary>Correct Answer</summary>

**D** — Create a personal version in `~/.claude/skills/` with a different name like `/my-commit`.

Since project skills take precedence over personal skills with the same name, the developer must use a different skill name (like `/my-commit`) in their personal `~/.claude/skills/` directory to ensure their custom version is accessible alongside the team's project skill.

> **Study Area:** Code Generation with Claude Code — review *Custom Slash Commands* concepts in the exam study guide.

</details>

---

### Question 2 of 15

**Scenario:** Code Generation with Claude Code

You've found that including 2-3 full exemplar endpoint implementations as context significantly improves consistency when generating new API endpoints. However, this context is only useful for creating new endpoints—not for bug fixes, code reviews, or other API directory work.

**What's the most efficient configuration approach?**

- **A.** Configure path-specific rules in `.claude/rules/api/` that include the exemplar code and activate when working in the API directory.
- **B.** Create a skill that references the exemplar endpoints and includes pattern-following instructions, invoked on-demand via slash command.
- **C.** Reference the exemplar endpoints manually in each generation request by copying relevant code into your prompt.
- **D.** Add the exemplar endpoint code with pattern documentation to the project CLAUDE.md file so it's automatically available.

<details>
<summary>Correct Answer</summary>

**B** — Create a skill that references the exemplar endpoints and includes pattern-following instructions, invoked on-demand via slash command.

Creating a skill with the exemplar endpoints and pattern-following instructions allows on-demand invocation via a slash command, ensuring the context is loaded only when generating new endpoints and not during unrelated tasks like bug fixes or code reviews.

</details>

---

### Question 3 of 15

**Scenario:** Code Generation with Claude Code

Your team has been using Claude Code for several months. Recently, three developers report that Claude correctly follows your "always include comprehensive error handling" guideline, but a fourth developer who just joined reports Claude isn't following this guideline. All four developers are working in the same repository and have the latest code pulled.

**What's the most likely cause and appropriate fix?**

- **A.** Claude Code caches CLAUDE.md contents after first read. The original developers have cached versions while the new developer loaded after the file was modified. Have all developers clear their Claude Code cache.
- **B.** The new developer's `~/.claude/CLAUDE.md` contains conflicting instructions that override the project settings. Have them remove the conflicting section from their user-level configuration.
- **C.** The guideline exists in the original developers' `~/.claude/CLAUDE.md` files (user-level) instead of the project's `.claude/CLAUDE.md`. Move the instruction to the project-level file so all team members receive it.
- **D.** Claude Code builds per-user preference models over time through repeated interactions. The new developer needs to repeatedly specify the error handling requirement until Claude learns their preferences.

<details>
<summary>Correct Answer</summary>

**C** — The guideline exists in the original developers' `~/.claude/CLAUDE.md` files (user-level) instead of the project's `.claude/CLAUDE.md`.

If the error handling guideline was added to each original developer's user-level `~/.claude/CLAUDE.md` rather than the project's `.claude/CLAUDE.md`, new team members would not receive it. Moving the instruction to the project-level configuration file ensures all current and future team members automatically receive the guideline.

> **Study Area:** Code Generation with Claude Code — review *CLAUDE.md Configuration Hierarchy* concepts in the exam study guide.

</details>

---

### Question 4 of 15

**Scenario:** Code Generation with Claude Code

Your CLAUDE.md has grown to over 400 lines containing coding standards, testing conventions, a detailed PR review checklist, deployment workflow instructions, and database migration procedures. You want Claude to always follow the coding standards and testing conventions, but only apply PR review, deployment, and migration guidance when you're actually performing those tasks.

**What's the most effective restructuring approach?**

- **A.** Keep universal standards in CLAUDE.md and create Skills for task-specific workflows (PR reviews, deployments, migrations) with trigger keywords.
- **B.** Move all guidance into separate Skills files organized by workflow type, keeping only a brief project description in CLAUDE.md.
- **C.** Keep all content in CLAUDE.md but use `@import` syntax to organize it into separately maintained files by category.
- **D.** Split the CLAUDE.md into files in `.claude/rules/` with path-specific glob patterns so each rule loads only for matching file types.

<details>
<summary>Correct Answer</summary>

**A** — Keep universal standards in CLAUDE.md and create Skills for task-specific workflows (PR reviews, deployments, migrations) with trigger keywords.

This is the most effective approach because CLAUDE.md content is loaded for every conversation, ensuring coding standards and testing conventions are always applied, while Skills are invoked on-demand when Claude detects relevant trigger keywords, making them ideal for task-specific workflows like PR reviews, deployments, and migrations.

</details>

---

### Question 5 of 15

**Scenario:** Code Generation with Claude Code

You're adding error handling wrappers to external API calls across a 120-file codebase. The task has three phases: (1) discovering all API call locations and patterns, (2) designing the error handling approach collaboratively, and (3) implementing wrappers consistently. During Phase 1, Claude generates verbose output listing hundreds of call sites with context. Your context window is filling rapidly before you've finished discovery.

**What's the most effective approach to complete this while maintaining implementation consistency?**

- **A.** Define your error handling pattern in CLAUDE.md, then process files in batches across multiple sessions, relying on the shared memory file for consistency.
- **B.** Use the Explore subagent for Phase 1 to isolate verbose output and return a summary, then continue Phases 2-3 in the main conversation.
- **C.** Switch to headless mode with `--continue`, passing explicit context summaries between batch invocations to maintain continuity.
- **D.** Continue all phases in the main conversation, using `/compact` periodically to reduce context usage as you progress through the files.

<details>
<summary>Correct Answer</summary>

**B** — Use the Explore subagent for Phase 1 to isolate verbose output and return a summary, then continue Phases 2-3 in the main conversation.

Using the Explore subagent for Phase 1 is ideal because it isolates the verbose discovery output in a separate context, returning only a concise summary to the main conversation. This preserves the main context window for the collaborative design and consistent implementation phases where retained context is most valuable.

</details>

---

### Question 6 of 15

**Scenario:** Code Generation with Claude Code

You're creating a custom `/explore-alternatives` skill that your team uses to brainstorm and evaluate different implementation approaches before committing to one. However, developers report that after running this skill, Claude's subsequent responses are influenced by the exploration discussion—sometimes referencing abandoned approaches or maintaining exploratory context that confuses actual implementation work.

**What's the most effective way to configure this skill?**

- **A.** Create the skill in `~/.claude/skills/` instead of `.claude/skills/`.
- **B.** Split the skill into two separate skills—`/explore-start` and `/explore-end`—to demarcate when exploration context should be discarded.
- **C.** Use the `!` prefix in the skill to execute the exploration logic as a bash subprocess.
- **D.** Add `context: fork` to the skill's frontmatter.

<details>
<summary>Correct Answer</summary>

**D** — Add `context: fork` to the skill's frontmatter.

The `context: fork` frontmatter option runs the skill in an isolated sub-agent context, so the exploration discussion does not pollute the main conversation history. This prevents abandoned approaches and exploratory context from influencing subsequent implementation work.

</details>

---

### Question 7 of 15

**Scenario:** Code Generation with Claude Code

You've been assigned to restructure the team's monolithic application into microservices. This will involve changes across dozens of files and requires decisions about service boundaries and module dependencies.

**Which approach should you take?**

- **A.** Enter plan mode to explore the codebase, understand dependencies, and design an implementation approach before making changes.
- **B.** Use direct execution with comprehensive upfront instructions detailing exactly how each service should be structured.
- **C.** Start with direct execution and make changes incrementally, letting the implementation reveal the natural service boundaries.
- **D.** Begin in direct execution mode and only switch to plan mode if you encounter unexpected complexity during implementation.

<details>
<summary>Correct Answer</summary>

**A** — Enter plan mode to explore the codebase, understand dependencies, and design an implementation approach before making changes.

Using plan mode to explore the codebase, understand dependencies, and design an approach before making changes is the correct strategy for a complex architectural restructuring like breaking apart a monolith. This allows safe exploration and informed decision-making about service boundaries before committing to potentially costly changes across dozens of files.

</details>

---

### Question 8 of 15

**Scenario:** Code Generation with Claude Code

Your team's CLAUDE.md file has grown to over 500 lines, mixing TypeScript conventions, testing guidelines, API patterns, and deployment procedures. Developers find it difficult to locate and update relevant sections.

**What approach does Claude Code support for organizing project-level instructions into focused, topic-specific modules?**

- **A.** Split instructions into README.md files in relevant subdirectories, which Claude automatically loads as instructions.
- **B.** Define a `.claude/config.yaml` file that maps file patterns to specific sections within CLAUDE.md.
- **C.** Create separate markdown files in `.claude/rules/`, each covering one topic (e.g., `testing.md`, `api-conventions.md`).
- **D.** Create multiple files named CLAUDE.md at different levels of the directory tree, each one overriding the parent's instructions.

<details>
<summary>Correct Answer</summary>

**C** — Create separate markdown files in `.claude/rules/`, each covering one topic.

Claude Code supports a `.claude/rules/` directory where you can create separate markdown files for topic-specific guidelines (e.g., `testing.md`, `api-conventions.md`), allowing teams to organize large instruction sets into focused, maintainable modules.

> **Study Area:** Code Generation with Claude Code — review *CLAUDE.md Modular Organization* concepts in the exam study guide.

</details>

---

### Question 9 of 15

**Scenario:** Code Generation with Claude Code

You want to create a custom `/review` slash command that runs your team's standard code review checklist. This command should be available to every developer when they clone or pull the repository.

**Where should you create this command file?**

- **A.** In a `.claude/config.json` file with a commands array.
- **B.** In the CLAUDE.md file at the project root.
- **C.** In the `.claude/commands/` directory in the project repository.
- **D.** In `~/.claude/commands/` in each developer's home directory.

<details>
<summary>Correct Answer</summary>

**C** — In the `.claude/commands/` directory in the project repository.

Placing custom slash commands in the `.claude/commands/` directory within the project repository is correct because these files are version-controlled and automatically available to every developer who clones or pulls the repo. This is the designated location for project-scoped custom commands in Claude Code.

</details>

---

### Question 10 of 15

**Scenario:** Code Generation with Claude Code

You've asked Claude Code to implement a function that transforms API responses into a normalized internal format. After two iterations, the output structure still doesn't match expectations—some fields are nested differently and timestamps aren't formatted correctly. You've been describing the requirements in prose, but Claude seems to interpret them differently each time.

**What's the most effective approach for the next iteration?**

- **A.** Rewrite your requirements with greater technical precision, specifying exact field mappings, nesting rules, and timestamp format strings.
- **B.** Ask Claude to explain its current interpretation of the requirements so you can identify where understanding diverges.
- **C.** Provide 2-3 concrete input-output examples showing the expected transformation for representative API responses.
- **D.** Write a JSON schema defining the expected output structure and validate Claude's output against it after each iteration.

<details>
<summary>Correct Answer</summary>

**C** — Provide 2-3 concrete input-output examples showing the expected transformation for representative API responses.

Providing concrete input-output examples is the most effective approach because it eliminates the ambiguity inherent in prose descriptions by showing Claude exactly what the expected transformation looks like. This directly addresses the root cause—misinterpretation of prose requirements—by giving unambiguous, concrete targets for field nesting and timestamp formatting.

</details>

---

### Question 11 of 15

**Scenario:** Code Generation with Claude Code

Your team created an `/analyze-codebase` skill that performs comprehensive code analysis—dependency scanning, test coverage calculation, and code quality metrics. After running this command, team members report that Claude becomes less responsive in the session and loses track of their original task.

**What's the most effective way to address this while preserving full analysis capability?**

- **A.** Add `context: fork` to the skill's frontmatter to run the analysis in an isolated sub-agent context.
- **B.** Split the skill into three smaller skills that each generate less output.
- **C.** Add `model: haiku` to the frontmatter to use a faster, more efficient model for the analysis.
- **D.** Add instructions to the skill to compress all outputs into a brief summary before displaying.

<details>
<summary>Correct Answer</summary>

**A** — Add `context: fork` to the skill's frontmatter to run the analysis in an isolated sub-agent context.

Using `context: fork` in the skill's frontmatter runs the analysis in an isolated sub-agent context, which prevents the verbose output from polluting the main conversation's context window and causing Claude to lose track of the original task. This preserves full analysis capability while keeping the main session responsive.

</details>

---

### Question 12 of 15

**Scenario:** Code Generation with Claude Code

You need to add Slack as a new notification channel. The existing codebase has clear, consistent patterns for email, SMS, and push channels. However, the Slack API offers fundamentally different integration approaches:
- **Incoming webhooks** (simple, one-way only)
- **Bot tokens** (enables delivery confirmation and programmatic control)
- **Slack Apps** (bidirectional events, requires workspace approval)

Your ticket says "add Slack support" without specifying which integration method or whether advanced features like delivery tracking will be needed.

**How should you approach this task?**

- **A.** Start direct execution using the bot token approach to enable delivery confirmation capabilities.
- **B.** Enter plan mode to explore the integration options and their architectural implications, then present a recommendation before implementing.
- **C.** Start direct execution to scaffold the Slack channel class following existing patterns, deferring the integration method decision until later.
- **D.** Start direct execution using incoming webhooks to match the existing one-way notification pattern.

<details>
<summary>Correct Answer</summary>

**B** — Enter plan mode to explore the integration options and their architectural implications, then present a recommendation before implementing.

The Slack integration involves multiple valid approaches with significantly different architectural implications, and the requirements are ambiguous. Using plan mode to explore trade-offs between webhooks, bot tokens, and Slack Apps allows for an informed recommendation and team alignment before committing to an implementation path.

</details>

---

### Question 13 of 15

**Scenario:** Code Generation with Claude Code

Your codebase has distinct areas with different coding conventions:
- React components use functional style with hooks
- API handlers use async/await with specific error handling
- Database models follow a repository pattern

Test files are spread throughout the codebase alongside the code they test (e.g., `Button.test.tsx` next to `Button.tsx`), and you want all tests to follow the same conventions regardless of location.

**What's the most maintainable way to ensure Claude automatically applies the correct conventions when generating code?**

- **A.** Place a separate CLAUDE.md file in each subdirectory containing that area's specific conventions.
- **B.** Consolidate all conventions in the root CLAUDE.md file under headers for each area, relying on Claude to infer which section applies.
- **C.** Create rule files in `.claude/rules/` with YAML frontmatter specifying glob patterns to conditionally apply conventions based on file paths.
- **D.** Create skills in `.claude/skills/` for each code type that include the relevant conventions in their SKILL.md files.

<details>
<summary>Correct Answer</summary>

**C** — Create rule files in `.claude/rules/` with YAML frontmatter specifying glob patterns to conditionally apply conventions based on file paths.

Using rule files in `.claude/rules/` with YAML frontmatter and glob patterns (e.g., `**/*.test.tsx`, `src/api/**/*.ts`) allows conventions to be automatically and deterministically applied based on file paths, regardless of where those files are located in the directory structure. This is the most maintainable approach because it handles cross-cutting concerns like test files spread throughout the codebase without requiring duplication or manual intervention.

</details>

---

---

## Section 4: Multi-Agent Research System

---

### Question 1 of 15

**Scenario:** Multi-Agent Research System

Your coordinator agent delegates research tasks to three subagents: web search, document analysis, and synthesis. After running on the topic "impact of AI on creative industries," you observe that each subagent completes successfully individually, but the final report covers only visual arts—completely missing music, writing, and film production.

**What is the most likely root cause?**

- **A.** The synthesis agent lacks instructions for identifying coverage gaps in the findings it receives from other agents.
- **B.** The coordinator agent's task decomposition is too narrow, resulting in subagent assignments that don't cover all relevant domains of the topic.
- **C.** The web search agent's queries are not comprehensive enough and need to be expanded to cover more creative industry sectors.
- **D.** The document analysis agent is filtering out sources related to non-visual creative industries due to overly restrictive relevance criteria.

<details>
<summary>Correct Answer</summary>

**B** — The coordinator agent's task decomposition is too narrow, resulting in subagent assignments that don't cover all relevant domains of the topic.

The coordinator's logs reveal it decomposed "creative industries" into only visual arts subtasks (digital art, graphic design, photography), completely omitting music, writing, and film. The subagents executed their assigned tasks correctly—the problem is what they were assigned. This is a coordinator decomposition error, not a downstream agent failure.

> **Study Area:** Multi-Agent Research System — review *Task Decomposition* concepts in the exam study guide.

</details>

---

### Question 2 of 15

**Scenario:** Multi-Agent Research System

The web search subagent times out while researching a complex topic spanning multiple countries. You need to design how this failure information flows back to the coordinator agent.

**Which error propagation approach best enables intelligent recovery?**

- **A.** Return structured error context to the coordinator including the failure type, the attempted query, any partial results, and potential alternative approaches.
- **B.** Implement automatic retry logic with exponential backoff within the subagent, returning a generic "search unavailable" status only after all retries are exhausted.
- **C.** Catch the timeout within the subagent and return an empty result set marked as successful.
- **D.** Propagate the timeout exception directly to a top-level handler that terminates the entire research workflow.

<details>
<summary>Correct Answer</summary>

**A** — Return structured error context to the coordinator including the failure type, the attempted query, any partial results, and potential alternative approaches.

Structured error context gives the coordinator the information needed to make intelligent recovery decisions—whether to retry with a modified query, try an alternative approach, or proceed with partial results. Generic statuses hide valuable context, suppressing errors prevents recovery, and terminating the workflow is unnecessarily destructive.

</details>

---

### Question 3 of 15

**Scenario:** Multi-Agent Research System

During testing, you observe that the synthesis agent frequently needs to verify specific claims while combining findings. Currently, when verification is needed, the synthesis agent returns control to the coordinator, which invokes the web search agent, then re-invokes synthesis with results. This adds 2-3 round trips per verification and increases latency by 40%.

Your evaluation shows that 85% of these verifications are simple fact-checks (dates, names, statistics) while 15% require deeper investigation.

**What's the most effective approach to reduce overhead while maintaining system reliability?**

- **A.** Give the synthesis agent a scoped `verify_fact` tool for simple lookups, while complex verifications continue delegating to the web search agent through the coordinator.
- **B.** Have the synthesis agent accumulate all verification needs and return them as a batch to the coordinator at the end of its pass.
- **C.** Give the synthesis agent access to all web search tools so it can handle any verification need directly without round-trips.
- **D.** Have the web search agent proactively cache extra context around each source during initial research.

<details>
<summary>Correct Answer</summary>

**A** — Give the synthesis agent a scoped `verify_fact` tool for simple lookups, while complex verifications continue delegating through the coordinator.

This applies the principle of least privilege by giving the synthesis agent only what it needs for the 85% common case (simple fact verification) while preserving the existing coordination pattern for complex cases. Batching creates blocking dependencies, giving full web search tools over-provisions the agent, and speculative caching cannot reliably predict what needs verification.

</details>

---

### Question 4 of 15

**Scenario:** Multi-Agent Research System

Your synthesis agent produces reports that attribute claims to "various industry sources" or "research indicates" without specifying which source supported which claim. When stakeholders ask for source verification, you cannot trace specific statements back to their origins.

**What change would most effectively address this provenance problem?**

- **A.** Require subagents to output structured claim-source mappings (source URLs, document names, relevant excerpts) that downstream agents preserve through synthesis.
- **B.** Add post-processing that extracts citations from the synthesis output and attempts to match them against the original subagent inputs.
- **C.** Instruct the synthesis agent to include more detailed prose descriptions of sources in its output.
- **D.** Increase the synthesis agent's context window so it can retain all source details throughout the synthesis process.

<details>
<summary>Correct Answer</summary>

**A** — Require subagents to output structured claim-source mappings that downstream agents preserve through synthesis.

Source attribution is lost during summarization when findings are compressed without preserving claim-source mappings. Requiring structured output with claim, evidence, source URL, publication date, and methodology note from each subagent ensures provenance is maintained through the synthesis process.

</details>

---

### Question 5 of 15

**Scenario:** Multi-Agent Research System

Your coordinator needs to spawn three subagents simultaneously at the start of research: one for web search, one for document analysis, and one for data extraction. Each subagent works independently on different aspects of the query.

**What is the correct implementation pattern for parallel subagent execution?**

- **A.** Emit multiple Task tool calls in a single coordinator response rather than across separate turns.
- **B.** Chain the Task calls sequentially, waiting for each subagent to complete before spawning the next.
- **C.** Create a separate coordinator agent instance for each subagent and run them in parallel processes.
- **D.** Use a message queue to dispatch tasks to subagents asynchronously outside the agent framework.

<details>
<summary>Correct Answer</summary>

**A** — Emit multiple Task tool calls in a single coordinator response rather than across separate turns.

The correct pattern is having the coordinator emit multiple Task tool calls in a single response, which enables parallel execution. The Agent SDK handles the parallelism. Sequential chaining defeats the purpose, separate coordinator instances add unnecessary complexity, and external message queues bypass the built-in coordination mechanisms.

</details>

---

### Question 6 of 15

**Scenario:** Multi-Agent Research System

Your research system receives findings from two credible sources with conflicting statistics:
- Source A (IEA, 2024): "Renewable energy capacity grew 34% year-over-year"
- Source B (IRENA, 2024): "Renewable energy generation increased 28% in 2023"

The synthesis agent currently reports: "Renewable energy grew approximately 31% globally in 2023."

**What is the fundamental problem with this synthesis approach?**

- **A.** It arbitrarily averages two different metrics from different sources without acknowledging the methodological differences.
- **B.** It fails to recognize that IEA data is more authoritative than IRENA data and should be preferred.
- **C.** It doesn't account for the fact that both sources are reporting on different time periods.
- **D.** It should defer to the coordinator to resolve the conflict before finalizing the synthesis.

<details>
<summary>Correct Answer</summary>

**A** — It arbitrarily averages two different metrics from different sources without acknowledging the methodological differences.

The sources report different metrics (installed capacity vs. generation output) using different methodologies. Arbitrarily averaging them into a single figure misrepresents both sources. The correct approach is to preserve both values with source attribution and explain the methodological difference, letting readers understand the distinction between capacity and generation measurements.

</details>

---

### Question 7 of 15

**Scenario:** Multi-Agent Research System

Your web search subagent and document analysis subagent both return findings about market growth. When the synthesis agent combines these findings, you notice that claims from the web search agent are consistently treated as more reliable than document findings, even when the documents are primary sources and the web results are news articles.

**What is the most likely cause of this bias?**

- **A.** The synthesis agent's system prompt contains keyword-sensitive instructions that inadvertently favor web sources.
- **B.** The web search subagent formats its output more prominently than the document analysis subagent.
- **C.** The synthesis agent has a training bias toward web-based information.
- **D.** The document analysis subagent is not including sufficient metadata about source reliability.

<details>
<summary>Correct Answer</summary>

**A** — The synthesis agent's system prompt contains keyword-sensitive instructions that inadvertently favor web sources.

System prompt wording can create unintended tool associations and biases. Phrases like "recent data" or "latest reports" may inadvertently prioritize web search results (which tend to be recent) over document analysis findings. The fix is reviewing system prompts for keyword-sensitive instructions that might override well-structured subagent outputs.

</details>

---

### Question 8 of 15

**Scenario:** Multi-Agent Research System

After implementing your multi-agent system, you notice the coordinator is routing web search tasks to the synthesis agent and synthesis tasks to the document analysis agent. Each agent is attempting work outside its specialization, producing poor results.

**What is the root cause and appropriate fix?**

- **A.** The agent definitions lack clear descriptions distinguishing their roles and responsibilities.
- **B.** The Task tool descriptions don't differentiate between the types of work each subagent should receive.
- **C.** The coordinator has too many tools available and is experiencing decision fatigue.
- **D.** The subagents are not properly isolated and are sharing context incorrectly.

<details>
<summary>Correct Answer</summary>

**A** — The agent definitions lack clear descriptions distinguishing their roles and responsibilities.

When agent definitions have minimal or overlapping descriptions, the coordinator cannot reliably distinguish which agent should handle which task. Expanding each agent's description to clearly define its purpose, expected inputs, outputs, and boundaries versus similar alternatives directly addresses the root cause.

</details>

---

### Question 9 of 15

**Scenario:** Multi-Agent Research System

Your coordinator needs to pass the full context of a research query to each subagent, including the original question, constraints, and any intermediate findings from other agents.

**Which approach correctly handles context passing in the Claude Agent SDK?**

- **A.** Subagents automatically inherit the coordinator's conversation history; no explicit context passing is needed.
- **B.** Include complete findings from prior agents directly in the subagent's prompt parameter when invoking the Task tool.
- **C.** Store context in a shared database that all subagents can access using a custom tool.
- **D.** Use the coordinator's session ID to link subagents to the parent's context.

<details>
<summary>Correct Answer</summary>

**B** — Include complete findings from prior agents directly in the subagent's prompt parameter when invoking the Task tool.

Subagents do not automatically inherit parent context or share memory between invocations. Context must be explicitly provided in the prompt parameter when spawning subagents via the Task tool. Using structured data formats to separate content from metadata (source URLs, document names, page numbers) when passing context between agents preserves attribution.

> **Study Area:** Multi-Agent Research System — review *Subagent Context Management* concepts in the exam study guide.

</details>

---

### Question 10 of 15

**Scenario:** Multi-Agent Research System

Your research system encounters a document that is too large for the document analysis subagent's context window. The subagent successfully processes the first 60% but cannot complete the analysis.

**What is the correct error handling approach?**

- **A.** Return a structured error response indicating partial success, including processed sections and a specific recommendation to retry with chunked processing.
- **B.** Return only the successfully processed content without mentioning the incomplete analysis.
- **C.** Terminate the entire research workflow and report complete failure.
- **D.** Automatically retry the subagent with a smaller document chunk without informing the coordinator.

<details>
<summary>Correct Answer</summary>

**A** — Return a structured error response indicating partial success, including processed sections and a specific recommendation to retry with chunked processing.

The subagent should implement local recovery for transient failures and only propagate errors it cannot resolve locally. Returning structured error context (failure type, attempted processing, partial results, alternatives) enables the coordinator to make intelligent decisions about retry strategies, proceeding with partial results, or adjusting the research scope.

</details>

---

### Question 11 of 15

**Scenario:** Multi-Agent Research System

The final synthesis report from your multi-agent system contains excellent findings but fails to distinguish between claims supported by multiple sources versus claims based on single sources. Stakeholders cannot assess the confidence level of different findings.

**How should the synthesis output be restructured?**

- **A.** Organize findings into explicit sections: well-supported (3+ sources), contested (conflicting sources), and coverage gaps (unavailable sources).
- **B.** Add a numeric confidence score to each claim based on the number of supporting sources.
- **C.** Include only findings supported by at least two independent sources, filtering out single-source claims.
- **D.** Append a disclaimer stating that findings should be independently verified before use.

<details>
<summary>Correct Answer</summary>

**A** — Organize findings into explicit sections: well-supported (3+ sources), contested (conflicting sources), and coverage gaps (unavailable sources).

The synthesis output should structure findings by support level, allowing stakeholders to assess confidence appropriately. Coverage annotations indicating which findings are well-supported versus which topic areas have gaps due to unavailable sources provides transparency about the research quality and limitations.

</details>

---

### Question 12 of 15

**Scenario:** Multi-Agent Research System

Your research system needs to process findings from a web search agent and a document analysis agent. Both agents are currently configured to use the same `analyze_content` tool with similar descriptions.

You notice that the coordinator sometimes routes document analysis tasks to the web search agent and web content tasks to the document agent.

**What is the most effective first step to improve agent selection reliability?**

- **A.** Rename the tools to be purpose-specific: `extract_web_results` and `extract_document_insights` with descriptions specific to each data type.
- **B.** Add few-shot examples to the coordinator's system prompt showing correct task routing.
- **C.** Implement a routing layer that pre-classifies tasks before assigning them to agents.
- **D.** Consolidate both agents into a single general-purpose analysis agent.

<details>
<summary>Correct Answer</summary>

**A** — Rename the tools to be purpose-specific with descriptions specific to each data type.

Tools with near-identical descriptions cause misrouting. The first step is making tools purpose-specific with clear input/output contracts and boundaries. Renaming `analyze_content` to `extract_web_results` (web-specific) and `extract_document_insights` (document-specific) with differentiated descriptions directly addresses the root cause. Few-shot examples and routing layers are secondary optimizations.

</details>

---

### Question 13 of 15

**Scenario:** Multi-Agent Research System

Your multi-agent system produces research reports, but you discover that the same source is cited multiple times with different metadata—sometimes as "MIT Tech Review, 2024" and other times as "technologyreview.mit.edu, March 2024." This makes it appear as though there are multiple distinct sources when there is really one.

**What change would address this source deduplication issue?**

- **A.** Require subagents to use canonical source identifiers (standardized URLs or DOIs) and include these in structured output.
- **B.** Implement post-processing that attempts to match and merge similar citations based on string similarity.
- **C.** Restrict subagents to using only sources with formal academic identifiers.
- **D.** Increase the synthesis agent's instructions to watch for and merge duplicate sources.

<details>
<summary>Correct Answer</summary>

**A** — Require subagents to use canonical source identifiers (standardized URLs or DOIs) and include these in structured output.

Requiring structured output with canonical identifiers from subagents prevents the deduplication problem at the source. Post-processing similarity matching is fragile, restricting source types limits research scope, and adding synthesis instructions doesn't fix inconsistent subagent output.

</details>

---

### Question 14 of 15

**Scenario:** Multi-Agent Research System

The coordinator agent's allowedTools configuration currently includes 18 different tools spanning web search, document parsing, data visualization, and report generation.

**What is the primary concern with this configuration?**

- **A.** The coordinator is likely to experience tool selection degradation due to decision complexity.
- **B.** The coordinator will exceed its context window with too many tool definitions.
- **C.** API costs will be significantly higher with 18 tools defined.
- **D.** The system will experience higher latency due to tool discovery overhead.

<details>
<summary>Correct Answer</summary>

**A** — The coordinator is likely to experience tool selection degradation due to decision complexity.

Giving an agent access to too many tools (e.g., 18 instead of 4-5) degrades tool selection reliability by increasing decision complexity. Agents should be restricted to only the tools needed for their role. Tools outside an agent's specialization tend to be misused.

> **Study Area:** Multi-Agent Research System — review *Tool Distribution* concepts in the exam study guide.

</details>

---

### Question 15 of 15

**Scenario:** Multi-Agent Research System

Your research system receives two findings on AI investment trends:
- Finding A: "AI investment reached $50B in 2023" (source: 2024 report citing 2023 data)
- Finding B: "AI investment declined to $45B in 2024" (source: mid-2024 report)

The synthesis agent reports these as contradictory trends, suggesting the market became volatile.

**What is the actual issue with this synthesis?**

- **A.** The synthesis failed to account for temporal differences—the findings describe different years, not contradictory trends.
- **B.** The sources have different methodological approaches that make them incomparable.
- **C.** The findings are actually measuring different investment categories.
- **D.** One of the sources is likely unreliable and should have been excluded.

<details>
<summary>Correct Answer</summary>

**A** — The synthesis failed to account for temporal differences—the findings describe different years, not contradictory trends.

Requiring subagents to include publication or data collection dates in structured outputs enables correct temporal interpretation. Without dates, temporal differences can be misinterpreted as contradictions. The 2023 and mid-2024 figures describe sequential years, not conflicting views of the same period.

</details>

---

## Section 5: Developer Productivity with Claude

---

### Question 1 of 15

**Scenario:** Developer Productivity with Claude

You need to find all locations in your codebase where a specific error message "USER_NOT_FOUND" is handled. The codebase has approximately 200 files across multiple directories.

**Which built-in tool combination is most appropriate for this task?**

- **A.** Use `Glob` to find all JavaScript files, then `Read` each file to search for the error message.
- **B.** Use `Grep` to search file contents for "USER_NOT_FOUND" directly.
- **C.** Use `Bash` to run a find command with grep.
- **D.** Use `Edit` to modify files while searching for the pattern.

<details>
<summary>Correct Answer</summary>

**B** — Use `Grep` to search file contents for "USER_NOT_FOUND" directly.

`Grep` is designed for searching file contents for patterns like error messages, function names, or import statements. It efficiently searches across the entire codebase without reading every file individually. `Glob` finds files by name patterns but doesn't search contents. Using `Read` on all files is inefficient for this search task.

> **Study Area:** Developer Productivity with Claude — review *Built-in Tools* concepts in the exam study guide.

</details>

---

### Question 2 of 15

**Scenario:** Developer Productivity with Claude

You need to locate all test files in your React codebase, which follows the convention of naming test files with `.test.tsx` suffix. Test files are distributed throughout the `src/` directory structure alongside the components they test.

**Which built-in tool is most appropriate for this task?**

- **A.** Use `Grep` to search for "test" in file contents.
- **B.** Use `Glob` with the pattern `**/*.test.tsx`.
- **C.** Use `Read` to examine the `src/` directory structure manually.
- **D.** Use `Bash` to run `find src -name "*test*"`.

<details>
<summary>Correct Answer</summary>

**B** — Use `Glob` with the pattern `**/*.test.tsx`.

`Glob` is designed for finding files by name or extension patterns. The pattern `**/*.test.tsx` will find all test files regardless of their location in the directory structure. This is more precise than content search or manual directory browsing.

</details>

---

### Question 3 of 15

**Scenario:** Developer Productivity with Claude

You're modifying a configuration file and need to update a specific key's value. The key appears multiple times in the file, but you need to update only a specific occurrence that appears near a unique comment.

**What is the correct approach?**

- **A.** Use `Edit` with unique anchor text that includes both the comment and the key to target the specific occurrence.
- **B.** Use `Read` to load the file, then `Write` to replace the entire file with the modified content.
- **C.** Use `Bash` to run sed or awk commands to perform the replacement.
- **D.** Use `Edit` with just the key name as the old_string.

<details>
<summary>Correct Answer</summary>

**A** — Use `Edit` with unique anchor text that includes both the comment and the key to target the specific occurrence.

When the text to replace appears multiple times, you must provide enough surrounding context to make the match unique. Using a combination of the unique comment and the key ensures the edit targets only the intended occurrence. Using just the key would fail due to non-unique matches.

</details>

---

### Question 4 of 15

**Scenario:** Developer Productivity with Claude

You attempt to use `Edit` to modify a function in a large file, but the operation fails with an error indicating the old_string is not unique.

**What is the appropriate fallback approach?**

- **A.** Use `Read` to load the full file contents, then `Write` to replace the entire file with the modified content.
- **B.** Add more context to the old_string and retry the `Edit` operation.
- **C.** Use `Bash` with sed to perform the replacement.
- **D.** Split the file into smaller files first, then edit.

<details>
<summary>Correct Answer</summary>

**A** — Use `Read` to load the full file contents, then `Write` to replace the entire file with the modified content.

When `Edit` fails due to non-unique text matches, the reliable fallback is using `Read` to load the full file followed by `Write` to replace the entire file. This is the documented pattern for handling cases where unique anchor text cannot be found.

> **Study Area:** Developer Productivity with Claude — review *Read/Write Fallback* concepts in the exam study guide.

</details>

---

### Question 5 of 15

**Scenario:** Developer Productivity with Claude

You're exploring an unfamiliar codebase to understand how the authentication flow works. You know the entry point is likely a function named `authenticateUser` but you're not sure where it's defined or how it's called.

**What is the correct exploration sequence?**

- **A.** Use `Glob` to find all files, then `Read` each one to understand the structure.
- **B.** Use `Grep` to find where `authenticateUser` is defined, then `Read` that file, then `Grep` for callers.
- **C.** Use `Read` on the main entry file and follow imports manually through each file.
- **D.** Use `Bash` to run a recursive grep and save results to a file for analysis.

<details>
<summary>Correct Answer</summary>

**B** — Use `Grep` to find where `authenticateUser` is defined, then `Read` that file, then `Grep` for callers.

The correct exploration sequence is: `Grep` to find entry points, `Read` to understand found locations, `Grep` again to trace usage. Building codebase understanding incrementally is more effective than reading all files upfront. This follows the pattern of starting with search, then reading specific files, then searching again based on findings.

</details>

---

### Question 6 of 15

**Scenario:** Developer Productivity with Claude

Your team has set up an MCP server for Jira integration that everyone should use. You also have a personal experimental MCP server for testing new features that shouldn't affect your teammates.

**What is the correct MCP server configuration approach?**

- **A.** Configure both servers in `.mcp.json` at the project root.
- **B.** Configure the shared Jira server in `.mcp.json` (project-scoped) and your personal server in `~/.claude.json` (user-scoped).
- **C.** Configure both servers in `~/.claude.json` to keep them separate from the repository.
- **D.** Create a separate `.mcp.json` file in each developer's home directory.

<details>
<summary>Correct Answer</summary>

**B** — Configure the shared Jira server in `.mcp.json` (project-scoped) and your personal server in `~/.claude.json` (user-scoped).

MCP server scoping: project-level (`.mcp.json`) for shared team tooling vs user-level (`~/.claude.json`) for personal/experimental servers. Tools from all configured MCP servers are discovered at connection time and available simultaneously to the agent.

> **Study Area:** Developer Productivity with Claude — review *MCP Server Configuration* concepts in the exam study guide.

</details>

---

### Question 7 of 15

**Scenario:** Developer Productivity with Claude

Your MCP server for database access returns timestamps in Unix format (seconds since epoch), while your API expects ISO 8601 format. The agent needs to work with both data sources seamlessly.

**What is the appropriate approach to handle this data format inconsistency?**

- **A.** Implement a PostToolUse hook that normalizes timestamps to ISO 8601 format before the agent processes them.
- **B.** Add instructions to the system prompt asking the agent to convert timestamps when processing tool results.
- **C.** Modify the database MCP server to return ISO 8601 format instead.
- **D.** Create a separate conversion tool that the agent calls explicitly when needed.

<details>
<summary>Correct Answer</summary>

**A** — Implement a PostToolUse hook that normalizes timestamps to ISO 8601 format before the agent processes them.

PostToolUse hooks intercept tool results for transformation before the model processes them. This is the appropriate pattern for normalizing heterogeneous data formats from different MCP tools. Prompt-based instructions have probabilistic compliance and don't guarantee consistent transformation.

</details>

---

### Question 8 of 15

**Scenario:** Developer Productivity with Claude

You need to understand how a specific utility function `formatDate` is used across your codebase. It might be imported directly, used through a wrapper, or called via a re-export from another module.

**What is the correct tool sequence to trace this function's usage?**

- **A.** Use `Grep` to find the function definition, identify exported names, then search for each name across the codebase.
- **B.** Use `Read` on the main utility file, then manually check each file that imports it.
- **C.** Use `Glob` to find all files, then search each one for imports of the utility file.
- **D.** Use `Bash` to generate a dependency graph using external tools.

<details>
<summary>Correct Answer</summary>

**A** — Use `Grep` to find the function definition, identify exported names, then search for each name across the codebase.

The correct pattern for tracing function usage across wrapper modules is: first identify all exported names using `Grep`, then search for each name across the codebase. This accounts for cases where functions are re-exported or wrapped, which a simple import search would miss.

</details>

---

### Question 9 of 15

**Scenario:** Developer Productivity with Claude

Your team has configured an MCP server that provides database schema information as a resource. However, Claude consistently uses `Bash` with `psql` commands to explore the schema instead of using the MCP resource.

**What would most effectively improve MCP tool adoption?**

- **A.** Enhance the MCP tool descriptions to explain capabilities and outputs in detail, making them more attractive than built-in tools.
- **B.** Disable the `Bash` tool so Claude is forced to use the MCP resource.
- **C.** Add instructions to CLAUDE.md directing Claude to prefer MCP tools over Bash commands.
- **D.** Rename the MCP resource to have "schema" in the name.

<details>
<summary>Correct Answer</summary>

**A** — Enhance the MCP tool descriptions to explain capabilities and outputs in detail, making them more attractive than built-in tools.

Claude may prefer built-in tools (like `Bash`) over MCP tools if the MCP tool descriptions don't clearly explain their capabilities. Enhancing descriptions to detail what the tool does, what it returns, and how it compares to alternatives helps Claude make better tool selection decisions.

</details>

---

### Question 10 of 15

**Scenario:** Developer Productivity with Claude

You need to add comprehensive error handling to a function that makes multiple external API calls. The existing code follows a consistent pattern for error handling that you want to maintain.

**What is the most efficient approach?**

- **A.** Ask Claude to analyze the existing error handling patterns in similar functions, then apply those patterns to the target function.
- **B.** Manually implement the error handling based on your memory of the patterns.
- **C.** Copy the error handling code from another function without analysis.
- **D.** Create a new error handling approach that's more modern than the existing patterns.

<details>
<summary>Correct Answer</summary>

**A** — Ask Claude to analyze the existing error handling patterns in similar functions, then apply those patterns to the target function.

The most efficient approach is having Claude analyze existing patterns using `Grep` and `Read` to find similar functions, understand their error handling patterns, and then apply those patterns consistently. This maintains codebase consistency while leveraging Claude's ability to understand and replicate patterns.

</details>

---

### Question 11 of 15

**Scenario:** Developer Productivity with Claude

You're working with a legacy codebase and need to understand the data flow between several related modules. The codebase lacks comprehensive documentation.

**What approach would help you understand the data flow most effectively?**

- **A.** Use `Grep` to find data structure definitions, then trace their usage through imports and function calls.
- **B.** Read all files in the modules sequentially to build a complete mental model.
- **C.** Generate documentation first, then read it to understand the flow.
- **D.** Use `Bash` to run the application and observe data flow at runtime.

<details>
<summary>Correct Answer</summary>

**A** — Use `Grep` to find data structure definitions, then trace their usage through imports and function calls.

Building codebase understanding incrementally is most effective: start with `Grep` to find entry points and data structures, then use `Read` to follow imports and trace data flows. This targeted approach is more efficient than reading all files upfront.

</details>

---

### Question 12 of 15

**Scenario:** Developer Productivity with Claude

Your team has an MCP server configured for internal API documentation. You want to ensure all developers can access it when they clone the repository, but credentials should not be committed to version control.

**What is the correct configuration approach?**

- **A.** Configure the server in `.mcp.json` with environment variable expansion like `${API_TOKEN}` for the credential.
- **B.** Include the credentials directly in `.mcp.json` since it's project-scoped.
- **C.** Configure the server in each developer's `~/.claude.json` to avoid credential issues.
- **D.** Create a separate configuration file outside version control that developers must set up manually.

<details>
<summary>Correct Answer</summary>

**A** — Configure the server in `.mcp.json` with environment variable expansion like `${API_TOKEN}` for the credential.

Environment variable expansion in `.mcp.json` (e.g., `${GITHUB_TOKEN}`) enables credential management without committing secrets. This is the supported pattern for project-scoped MCP servers that require authentication.

</details>

---

### Question 13 of 15

**Scenario:** Developer Productivity with Claude

You need to make the same modification to 15 files across your codebase—adding a specific import statement and a configuration line to each file.

**What is the most reliable approach?**

- **A.** Use `Grep` to find the files, then use `Edit` on each file with unique anchor text to make the modifications.
- **B.** Use `Bash` to run a shell script that performs sed replacements across all files.
- **C.** Use `Read` and `Write` on each file individually to ensure accuracy.
- **D.** Use `Glob` to list files, then apply the changes using a single `Edit` with multiple old_string/new_string pairs.

<details>
<summary>Correct Answer</summary>

**A** — Use `Grep` to find the files, then use `Edit` on each file with unique anchor text to make the modifications.

The most reliable approach is using Claude's built-in tools with proper context. `Edit` with unique anchor text ensures precise modifications. While `Bash` with sed might work, using Claude's native tools provides better visibility and error handling. Processing files individually with `Edit` is safer than batch operations when precision matters.

</details>

---

### Question 14 of 15

**Scenario:** Developer Productivity with Claude

You're investigating a bug where user sessions occasionally expire prematurely. You suspect the issue is related to session timeout configuration but don't know where it's defined.

**What tool sequence should you use to locate the timeout configuration?**

- **A.** Use `Grep` to search for "timeout", "session", "expir" patterns, then `Read` relevant configuration files.
- **B.** Use `Glob` to find all configuration files, then `Read` each one manually.
- **C.** Use `Bash` to grep through files and output matches to a temporary file.
- **D.** Use `Edit` to add logging to track when sessions expire.

<details>
<summary>Correct Answer</summary>

**A** — Use `Grep` to search for "timeout", "session", "expir" patterns, then `Read` relevant configuration files.

`Grep` is the appropriate tool for searching content across files for specific patterns like configuration keywords. Once potential locations are identified, `Read` allows examination of the configuration details. This is more efficient than reading all configuration files manually.

</details>

---

### Question 15 of 15

**Scenario:** Developer Productivity with Claude

You have configured an MCP server that exposes a catalog of available API endpoints as a resource. However, Claude still makes exploratory `Bash` calls to list endpoints instead of using the resource.

**What would most effectively change this behavior?**

- **A.** Expose the endpoint catalog as an MCP resource so Claude can see available data without exploratory tool calls.
- **B.** Remove the `Bash` tool from Claude's available tools.
- **C.** Add a CLAUDE.md instruction telling Claude to check MCP resources before using Bash.
- **D.** Create a wrapper script that calls the MCP resource and returns the catalog via Bash.

<details>
<summary>Correct Answer</summary>

**A** — Expose the endpoint catalog as an MCP resource so Claude can see available data without exploratory tool calls.

MCP resources are a mechanism for exposing content catalogs (e.g., API endpoints, documentation hierarchies, database schemas) to give agents visibility into available data without requiring exploratory tool calls. If the resource is properly exposed but not being used, enhancing the resource description to explain what it contains and when to use it would help.

</details>

---

## Section 6: Structured Data Extraction

---

### Question 1 of 15

**Scenario:** Structured Data Extraction

You're designing a data extraction pipeline for invoice processing. Invoices vary in format—some have line items in tables, others embed them in prose. Some include tax breakdowns, others don't.

**What schema design approach prevents the model from fabricating values for missing fields?**

- **A.** Make all fields required with default values to ensure consistent output.
- **B.** Design schema fields as optional (nullable) when source documents may not contain the information.
- **C.** Include "unknown" as a valid value for all enum fields.
- **D.** Use strict mode to reject any output that doesn't include all schema fields.

<details>
<summary>Correct Answer</summary>

**B** — Design schema fields as optional (nullable) when source documents may not contain the information.

Designing schema fields as optional (nullable) when source documents may not contain the information prevents the model from fabricating values to satisfy required fields. Strict schemas eliminate syntax errors but do not prevent semantic errors like fabricated values.

> **Study Area:** Structured Data Extraction — review *JSON Schema Design* concepts in the exam study guide.

</details>

---

### Question 2 of 15

**Scenario:** Structured Data Extraction

Your extraction pipeline processes 50,000 invoices monthly. Current real-time API calls cost $2,500/month. You're evaluating the Message Batches API which offers 50% cost savings.

**What is the primary constraint that would prevent using batch processing for this workflow?**

- **A.** The batch API's 24-hour processing window is too slow for monthly invoice processing.
- **B.** The batch API doesn't support JSON schema validation.
- **C.** The workflow requires same-day processing for financial reporting deadlines.
- **D.** The batch API has a limit of 10,000 requests per batch submission.

<details>
<summary>Correct Answer</summary>

**C** — The workflow requires same-day processing for financial reporting deadlines.

The Message Batches API offers 50% cost savings but has processing times up to 24 hours with no guaranteed latency SLA. If the workflow requires same-day processing for financial reporting, batch processing is inappropriate regardless of cost savings. Match the API approach to workflow latency requirements.

</details>

---

### Question 3 of 15

**Scenario:** Structured Data Extraction

You're extracting data from various contract documents. Some contracts specify payment terms as "Net 30," others as "Payment due within thirty (30) days of invoice date," and others embed the terms in a paragraph.

**What approach would most improve extraction consistency across these format variations?**

- **A.** Add few-shot examples demonstrating extraction from documents with varied formats (inline citations vs. bibliographies, narrative descriptions vs. structured tables).
- **B.** Pre-process all documents to normalize them to a standard format before extraction.
- **C.** Create separate extraction schemas for each document format type.
- **D.** Use a more capable model with better natural language understanding.

<details>
<summary>Correct Answer</summary>

**A** — Add few-shot examples demonstrating extraction from documents with varied formats.

Few-shot examples enable the model to generalize judgment to novel patterns rather than matching only pre-specified cases. Providing examples showing correct extraction from documents with varied formats (inline vs. structured, prose vs. tables) addresses the root cause of format variation better than pre-processing or separate schemas.

</details>

---

### Question 4 of 15

**Scenario:** Structured Data Extraction

Your extraction pipeline sometimes returns JSON with syntax errors—missing commas, unclosed brackets, or improperly escaped strings. These errors cause downstream processing failures.

**What approach guarantees schema-compliant structured output without JSON syntax errors?**

- **A.** Use tool_use with JSON schemas as the most reliable approach for guaranteed schema compliance.
- **B.** Add post-processing with a JSON linter to catch and request corrections for syntax errors.
- **C.** Include detailed JSON formatting instructions in the system prompt.
- **D.** Use a higher-capacity model that produces more reliable JSON output.

<details>
<summary>Correct Answer</summary>

**A** — Use tool_use with JSON schemas as the most reliable approach for guaranteed schema compliance.

Tool use (`tool_use`) with JSON schemas is the most reliable approach for guaranteed schema-compliant structured output, eliminating JSON syntax errors. This is the documented pattern for structured extraction. While other approaches might help, tool_use provides deterministic schema compliance.

> **Study Area:** Structured Data Extraction — review *Structured Output* concepts in the exam study guide.

</details>

---

### Question 5 of 15

**Scenario:** Structured Data Extraction

Your extraction system categorizes documents into types (invoice, contract, receipt, etc.). Sometimes documents don't clearly fit any category, and the model is forced to choose the "closest" option, introducing errors.

**What schema design pattern handles these ambiguous cases?**

- **A.** Use an enum with an "other" value plus a detail string field for extensible categorization.
- **B.** Add "unclear" as an enum value for ambiguous cases.
- **C.** Make the document type field optional so it can be omitted when unclear.
- **D.** Create a separate "confidence" field to indicate how well the document fits the assigned type.

<details>
<summary>Correct Answer</summary>

**A** — Use an enum with an "other" value plus a detail string field for extensible categorization.

The recommended pattern for extensible categorization is using enum values with "other" plus a detail string field. This allows the model to flag unclear cases while still providing useful information about what the document appears to be. Simply making the field optional loses potentially useful information.

</details>

---

### Question 6 of 15

**Scenario:** Structured Data Extraction

You submit 1,000 documents to the Message Batches API. After 4 hours, you receive results for 950 documents. The remaining 50 have status "failed" with no additional details.

**What is the correct approach to handle these failures?**

- **A.** Use the custom_id fields to identify which documents failed, then resubmit only those with modifications (e.g., chunking oversized documents).
- **B.** Resubmit all 1,000 documents to ensure complete processing.
- **C.** Process the 950 successful results and ignore the 50 failures.
- **D.** Contact Anthropic support to investigate the batch failure.

<details>
<summary>Correct Answer</summary>

**A** — Use the custom_id fields to identify which documents failed, then resubmit only those with modifications.

The `custom_id` fields enable correlating batch request/response pairs. Failed documents should be identified by custom_id and resubmitted with appropriate modifications (e.g., chunking documents that exceeded context limits). This is the documented pattern for handling batch failures efficiently.

</details>

---

### Question 7 of 15

**Scenario:** Structured Data Extraction

Your extraction pipeline uses Pydantic for output validation. Sometimes validation fails due to type mismatches—dates in unexpected formats, numbers as strings, etc.

**What is the correct retry-with-feedback approach?**

- **A.** Send a follow-up request including the original document, the failed extraction, and the specific validation error for model self-correction.
- **B.** Simply retry the same extraction request hoping for better results.
- **C.** Skip validation for fields that frequently fail and accept the raw output.
- **D.** Pre-process all documents to normalize formats before extraction.

<details>
<summary>Correct Answer</summary>

**A** — Send a follow-up request including the original document, the failed extraction, and the specific validation error for model self-correction.

The retry-with-error-feedback pattern involves appending specific validation errors to the prompt on retry to guide the model toward correction. Simply retrying without feedback wastes tokens, and skipping validation undermines data quality. Pre-processing can help but doesn't address the core issue of format variation.

</details>

---

### Question 8 of 15

**Scenario:** Structured Data Extraction

Your pipeline extracts line items from invoices. Validation shows that in some cases, the sum of extracted line item amounts doesn't match the stated invoice total.

**What self-correction validation pattern would catch this discrepancy?**

- **A.** Extract both "calculated_total" (sum of line items) and "stated_total" (from document), then add a "total_mismatch" boolean to flag discrepancies.
- **B.** Use a separate validation step after extraction to verify totals match.
- **C.** Add instructions to the prompt asking the model to verify totals before returning results.
- **D.** Reduce the extraction to only the invoice total and ignore line item details.

<details>
<summary>Correct Answer</summary>

**A** — Extract both "calculated_total" and "stated_total", then add a "total_mismatch" boolean to flag discrepancies.

Self-correction validation flows should include redundant extraction fields that can be compared—extracting "calculated_total" alongside "stated_total" to flag discrepancies. This enables automated detection of extraction errors directly in the structured output.

</details>

---

### Question 9 of 15

**Scenario:** Structured Data Extraction

Your extraction system reports 97% overall accuracy, which seems excellent. However, when you analyze by document type:
- Standard invoices: 99.5% accuracy
- Handwritten receipts: 68% accuracy
- Multi-column contracts: 74% accuracy

**What does this reveal about the accuracy metrics?**

- **A.** Aggregate accuracy masks significant performance variation across document types.
- **B.** The overall accuracy is miscalculated and should be lower.
- **C.** The system should be retrained with more diverse training data.
- **D.** Standard invoices should be excluded to improve the overall metric.

<details>
<summary>Correct Answer</summary>

**A** — Aggregate accuracy masks significant performance variation across document types.

The risk that aggregate accuracy metrics (e.g., 97% overall) may mask poor performance on specific document types or fields is a key concept. Stratified analysis by document type and field segment is required before automating high-confidence extractions or reducing human review.

> **Study Area:** Structured Data Extraction — review *Accuracy Segmentation* concepts in the exam study guide.

</details>

---

### Question 10 of 15

**Scenario:** Structured Data Extraction

Your extraction system outputs field-level confidence scores. You want to route low-confidence extractions to human review while auto-processing high-confidence ones.

**How should you determine the threshold for routing?**

- **A.** Calibrate review thresholds using labeled validation sets, not intuition or the model's self-reported values alone.
- **B.** Use a fixed threshold of 0.8 for all fields based on industry best practice.
- **C.** Set thresholds based on the model's average confidence score across all extractions.
- **D.** Route all extractions to human review to ensure 100% accuracy.

<details>
<summary>Correct Answer</summary>

**A** — Calibrate review thresholds using labeled validation sets, not intuition or the model's self-reported values alone.

Field-level confidence scores must be calibrated using labeled validation sets to determine appropriate routing thresholds. The model's self-reported confidence may not correlate with actual accuracy, and fixed thresholds don't account for variation across document types and fields.

</details>

---

### Question 11 of 15

**Scenario:** Structured Data Extraction

You're processing a batch of 5,000 documents overnight using the Message Batches API. Your SLA requires results within 30 hours. The batch API has a 24-hour processing window.

**What submission strategy ensures you meet your SLA?**

- **A.** Submit batches with a 4-hour processing window buffer to guarantee the 30-hour SLA with 24-hour batch processing.
- **B.** Submit all documents in a single batch at the start of the 30-hour window.
- **C.** Split documents into multiple batches submitted at different times.
- **D.** Use the synchronous API instead to guarantee faster processing.

<details>
<summary>Correct Answer</summary>

**A** — Submit batches with a 4-hour processing window buffer to guarantee the 30-hour SLA with 24-hour batch processing.

Calculating batch submission frequency based on SLA constraints (e.g., 4-hour windows to guarantee 30-hour SLA with 24-hour batch processing) is the correct approach. Submitting all documents at once risks exceeding the SLA if processing takes the full 24 hours plus any submission overhead.

</details>

---

### Question 12 of 15

**Scenario:** Structured Data Extraction

Your extraction pipeline sometimes fails because required information is simply absent from the source document (not a format or structural error).

**What is the correct approach to handling these cases?**

- **A.** Implement retries with error feedback; they are ineffective when information is absent, so flag for human review instead.
- **B.** Increase retry attempts to 5 to handle these persistent failures.
- **C.** Modify the schema to make the field optional when this occurs.
- **D.** Use a different model with better extraction capabilities.

<details>
<summary>Correct Answer</summary>

**A** — Implement retries with error feedback; they are ineffective when information is absent, so flag for human review instead.

Retries are ineffective when the required information is simply absent from the source document (vs format or structural errors). The distinction between resolvable errors (format mismatches) and unresolvable gaps (information absent) determines appropriate handling—human review for the latter, not repeated retries.

</details>

---

### Question 13 of 15

**Scenario:** Structured Data Extraction

You have a two-stage extraction pipeline: first extract metadata, then extract detailed content. Sometimes the second stage runs before the first completes successfully, causing errors.

**What tool_choice configuration ensures the correct extraction sequence?**

- **A.** Use forced tool selection to ensure `extract_metadata` runs first, then process subsequent steps in follow-up turns.
- **B.** Combine both extractions into a single tool definition.
- **C.** Add instructions in the prompt specifying the correct order.
- **D.** Use tool_choice: "any" to guarantee at least one extraction tool is called.

<details>
<summary>Correct Answer</summary>

**A** — Use forced tool selection to ensure `extract_metadata` runs first, then process subsequent steps in follow-up turns.

Using forced tool selection with `tool_choice: {"type": "tool", "name": "extract_metadata"}` ensures a particular extraction runs before enrichment steps, with subsequent steps processed in follow-up turns. This is the documented pattern for enforcing multi-step extraction sequences.

> **Study Area:** Structured Data Extraction — review *tool_choice Configuration* concepts in the exam study guide.

</details>

---

### Question 14 of 15

**Scenario:** Structured Data Extraction

You want to ensure your extraction system doesn't miss novel error patterns that emerge over time. Currently, you only review extractions flagged as low-confidence.

**What sampling approach detects novel error patterns in high-confidence extractions?**

- **A.** Implement stratified random sampling of high-confidence extractions for ongoing error rate measurement.
- **B.** Increase the confidence threshold so more extractions are reviewed.
- **C.** Use a secondary model to double-check high-confidence results.
- **D.** Review all extractions regardless of confidence level.

<details>
<summary>Correct Answer</summary>

**A** — Implement stratified random sampling of high-confidence extractions for ongoing error rate measurement.

Stratified random sampling for measuring error rates in high-confidence extractions detects novel error patterns that the confidence score misses. Reviewing only flagged low-confidence extractions misses errors in the supposedly high-confidence bucket.

</details>

---

### Question 15 of 15

**Scenario:** Structured Data Extraction

Your extraction pipeline processes purchase orders that specify item quantities. Some orders use numeric quantities ("5"), others use spelled-out numbers ("five"), and some use both ("5 (five)").

**What approach handles these format variations consistently?**

- **A.** Include format normalization rules in prompts alongside strict output schemas to handle inconsistent source formatting.
- **B.** Pre-process documents to convert all quantities to numeric format.
- **C.** Create separate schema fields for numeric and text quantities.
- **D.** Use a two-pass extraction that first normalizes text, then extracts values.

<details>
<summary>Correct Answer</summary>

**A** — Include format normalization rules in prompts alongside strict output schemas to handle inconsistent source formatting.

Including format normalization rules in prompts alongside strict output schemas enables handling inconsistent source formatting while maintaining structured output. This addresses format variation at the extraction layer rather than requiring pre-processing or complex schema designs.

</details>

---

## Summary

| Section | Questions | Key Topics |
|---------|-----------|------------|
| Customer Support Resolution Agent | 15 | Tool selection, escalation, context management, agent loops |
| Claude Code for CI | 15 | Code review, batch processing, severity consistency, false positives |
| Code Generation with Claude Code | 13 | Skills, CLAUDE.md, rules, configuration hierarchy |
| Multi-Agent Research System | 15 | Task decomposition, error propagation, provenance, parallel execution |
| Developer Productivity with Claude | 15 | Built-in tools, MCP integration, codebase exploration |
| Structured Data Extraction | 15 | JSON schemas, batch processing, validation, accuracy calibration |

**Total Questions:** 88

---

*Last updated: March 2026*
