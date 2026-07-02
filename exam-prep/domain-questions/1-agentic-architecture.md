# Anthropic Architecture Exam - Domain 1: Agentic Architecture & Orchestration

---

## Section 1: Agentic Architecture & Orchestration (27% of Exam)

---

### Question 1 of 15

**Scenario:** Agentic Loop Implementation

A developer is building an agentic loop that calls Claude to perform multi-step research. After each API response, the loop needs to determine whether Claude wants to invoke a tool or has finished its work. The developer proposes parsing Claude's text output for phrases like "I will now use the search tool" to decide whether to route to tool execution.

What is the correct mechanism for determining whether Claude intends to use a tool in an agentic loop?

- **A.** Parse the assistant's natural language output for phrases indicating tool usage intent
- **B.** Check the `stop_reason` field: "tool_use" means Claude wants to call a tool, "end_turn" means it has finished
- **C.** Inspect the `content` array type — if it contains a string, the model is done; if it contains an object, a tool call is needed
- **D.** Set an arbitrary cap on the number of loop iterations and assume tool use until the cap is reached

<details>
<summary>Correct Answer</summary>

**B** — Check the `stop_reason` field: "tool_use" means Claude wants to call a tool, "end_turn" means it has finished.

The `stop_reason` field is the authoritative, deterministic signal for controlling an agentic loop. When `stop_reason` is "tool_use", Claude is requesting a tool invocation; when it is "end_turn", Claude has completed its work. Option A is an anti-pattern because parsing natural language is fragile and non-deterministic — Claude may describe its intentions without actually making a tool call. Option C is incorrect because the content array can contain multiple block types and its structure is not the designated control signal. Option D is an anti-pattern because arbitrary iteration caps do not reflect the model's actual state and can cause premature termination or unnecessary looping.

</details>

---

### Question 2 of 15

**Scenario:** Agentic Loop Tool Results

A team has built an agentic loop where Claude performs data analysis using tools. When Claude calls a tool, the system executes the tool and obtains a result. A junior engineer asks where the tool result should go before the next API call.

After executing a tool in an agentic loop, what must happen with the tool result before making the next API call to Claude?

- **A.** The tool result should be stored in a separate database and referenced by ID in the next prompt
- **B.** The tool result should be appended to the conversation history as a tool_result message so Claude can see it in context
- **C.** The tool result should replace Claude's previous assistant message to keep the context window small
- **D.** The tool result should be summarised by a separate model and injected into the system prompt

<details>
<summary>Correct Answer</summary>

**B** — The tool result should be appended to the conversation history as a tool_result message so Claude can see it in context.

Tool results must be appended to the conversation history so that Claude receives them in the natural flow of the conversation. This allows Claude to reason about the result and decide its next action. Option A is wrong because Claude cannot access external databases by reference ID — it needs the content in the message history. Option C is wrong because replacing the assistant message destroys Claude's reasoning chain and breaks the conversation structure. Option D is wrong because summarising via another model adds latency, potential information loss, and unnecessary complexity when the result should simply be part of the conversation.

</details>

---

### Question 3 of 15

**Scenario:** Hub-and-Spoke Orchestration Pattern

An enterprise is designing a multi-agent system where a coordinator agent receives a customer request, then delegates subtasks to specialised agents (a billing agent, a technical support agent, and a shipping agent). The architect proposes that the billing agent should be able to directly call the shipping agent when it discovers a shipping-related issue during billing review.

In a hub-and-spoke orchestration pattern, why is the proposed direct communication between the billing agent and shipping agent problematic?

- **A.** Direct agent-to-agent communication increases latency compared to routing through the coordinator
- **B.** In hub-and-spoke, all communication must flow through the coordinator; direct subagent communication bypasses the orchestration layer and breaks visibility and control
- **C.** The billing agent lacks the computational resources to invoke other agents
- **D.** Direct communication is acceptable but requires both agents to share memory to maintain context

<details>
<summary>Correct Answer</summary>

**B** — In hub-and-spoke, all communication must flow through the coordinator; direct subagent communication bypasses the orchestration layer and breaks visibility and control.

Hub-and-spoke orchestration requires all communication to flow through the central coordinator. This ensures the coordinator maintains full visibility into the workflow, can make informed routing decisions, and retains control over the overall process. Option A is incorrect because the issue is architectural, not about latency — even if direct calls were faster, they violate the pattern's guarantees. Option C is incorrect because agent invocation is not a resource constraint issue; any agent can technically make API calls. Option D is incorrect on two counts: direct communication is not acceptable in this pattern, and shared memory between subagents violates subagent isolation principles.

</details>

---

### Question 4 of 15

**Scenario:** Multi-Agent Integration

A multi-agent system uses a coordinator that delegates research tasks to three subagents. After deployment, the team notices the subagents produce good individual outputs, but the final combined result misses important connections between the subtasks and contains redundant work. The team blames the subagents for not coordinating with each other.

What is the most likely root cause of the poor integration across subagent outputs?

- **A.** The subagents need shared memory so they can see each other's progress and avoid redundancy
- **B.** The subagents should be given broader scopes so each one can handle overlapping concerns
- **C.** The coordinator is performing narrow decomposition poorly — it is the coordinator's responsibility to define clear subtasks and integrate results, not the subagents'
- **D.** The subagents should inherit the coordinator's full context so they understand the bigger picture

<details>
<summary>Correct Answer</summary>

**C** — The coordinator is performing narrow decomposition poorly — it is the coordinator's responsibility to define clear subtasks and integrate results, not the subagents'.

When a multi-agent system produces poorly integrated results, the fault lies with the coordinator's decomposition and integration strategy, not with the subagents. Subagents are designed to execute narrow, well-defined tasks. Option A is wrong because subagent isolation is a design principle — subagents should not have shared memory, as it creates coupling and unpredictable behaviour. Option B is wrong because broadening subagent scope defeats the purpose of decomposition and leads to attention dilution. Option D is wrong because subagents should not inherit the coordinator's context; they operate in isolation and receive only the context explicitly passed to them.

</details>

---

### Question 5 of 15

**Scenario:** Task Tool Configuration

A developer is building a system using Claude Code where a main agent needs to spawn a subagent to handle a specific research task. The developer writes code to invoke the Task tool but the subagent fails to spawn, returning an error that the tool is not available.

What is the most likely cause of the Task tool failing to spawn a subagent?

- **A.** The Task tool can only be used in headless mode with the `-p` flag
- **B.** The system prompt must contain the word "subagent" for the Task tool to activate
- **C.** The `allowedTools` configuration does not include "Task" — the Task tool must be explicitly listed in `allowedTools` to be available
- **D.** The Task tool requires a shared memory space to be initialised before it can spawn subagents

<details>
<summary>Correct Answer</summary>

**C** — The `allowedTools` configuration does not include "Task" — the Task tool must be explicitly listed in `allowedTools` to be available.

The Task tool requires "Task" to be explicitly included in the `allowedTools` configuration. Without this, the tool is not available to the agent and any attempt to use it will fail. Option A is incorrect because the Task tool is not restricted to headless mode. Option B is incorrect because tool availability is controlled by configuration, not by keywords in the system prompt. Option D is incorrect because the Task tool operates with subagent isolation — there is no shared memory space, and none needs to be initialised.

</details>

---

### Question 6 of 15

**Scenario:** Parallel Subagent Attribution

A coordinator agent spawns three subagents in parallel to research different aspects of a customer issue. The architect needs to ensure that when results come back, the coordinator can trace which subagent produced which finding and properly attribute recommendations.

What is the recommended approach for enabling result attribution when spawning parallel subagents?

- **A.** Have each subagent write its results to a shared file with its name as a header
- **B.** Pass structured metadata to each subagent at spawn time and require structured metadata in the response, enabling the coordinator to attribute findings to specific subagents
- **C.** Use `fork_session` instead of parallel spawning so all subagents share the same session and can tag their own outputs
- **D.** Have the coordinator parse the writing style of each response to determine which subagent produced it

<details>
<summary>Correct Answer</summary>

**B** — Pass structured metadata to each subagent at spawn time and require structured metadata in the response, enabling the coordinator to attribute findings to specific subagents.

Explicit context passing with structured metadata is the recommended approach. By passing structured input (including identifiers) and requiring structured output, the coordinator can deterministically attribute results. Option A is wrong because subagents operate in isolation and should not share files — this creates coupling and race conditions. Option C is wrong because `fork_session` creates a branching copy of an existing session for divergent exploration, not for parallel subagent coordination; it also conflates session management with attribution. Option D is wrong because parsing writing style is non-deterministic and unreliable — attribution must be explicit, not inferred.

</details>

---

### Question 7 of 15

**Scenario:** Programmatic Enforcement vs Prompt-Based Rules

A financial services company is building an agent that processes refund requests. The business rule is: refunds over $500 require manager approval before processing. A developer proposes encoding this rule in the system prompt: "Always ask for manager approval when the refund exceeds $500."

What is the correct approach for enforcing the $500 refund approval threshold?

- **A.** Encode it in the system prompt with strong wording like "You MUST always require manager approval for refunds over $500"
- **B.** Use a programmatic enforcement gate that checks the refund amount before allowing the refund tool to execute, blocking any refund over $500 without a manager approval token
- **C.** Add the rule to CLAUDE.md so the agent reads it at the start of every session
- **D.** Train a classifier to detect when the agent is about to process a large refund and intervene

<details>
<summary>Correct Answer</summary>

**B** — Use a programmatic enforcement gate that checks the refund amount before allowing the refund tool to execute, blocking any refund over $500 without a manager approval token.

Financial and security rules require programmatic (deterministic) enforcement, not prompt-based (probabilistic) enforcement. A programmatic gate that checks the amount and blocks execution without approval is deterministic and cannot be bypassed by prompt injection or model variability. Option A is wrong because prompt-based enforcement is probabilistic — the model might occasionally not comply, which is unacceptable for financial controls. Option C has the same problem as A; CLAUDE.md content is still processed as prompt context and is not deterministic. Option D adds unnecessary complexity and is still probabilistic — a classifier can have false negatives, allowing unauthorized refunds.

</details>

---

### Question 8 of 15

**Scenario:** Structured Handoff to Human Agents

An agent handles customer escalations and must hand off to a human agent when it cannot resolve an issue. The current implementation simply sends a message saying "I'm transferring you to a human agent" and ends the conversation. Human agents report they lack context when picking up these escalations.

What should the structured handoff include to ensure human agents can effectively continue the interaction?

- **A.** The full raw conversation transcript so the human agent can read everything from the beginning
- **B.** A structured handoff containing the customer ID, conversation summary, identified root cause, any refund amount discussed, and recommended next action
- **C.** Only the customer ID and a flag indicating the conversation was escalated
- **D.** A link to the agent's internal reasoning logs so the human can understand the agent's decision-making process

<details>
<summary>Correct Answer</summary>

**B** — A structured handoff containing the customer ID, conversation summary, identified root cause, any refund amount discussed, and recommended next action.

A structured handoff should contain the customer ID, a conversation summary, the identified root cause, any relevant amounts (such as refund amounts), and a recommended action. This gives the human agent immediate actionable context. Option A is wrong because raw transcripts are lengthy and force the human to re-process the entire conversation, wasting time. Option C is insufficient — without a summary, root cause, and recommended action, the human agent must start the investigation from scratch. Option D is wrong because internal reasoning logs are verbose, technical, and not designed for human consumption in a customer service context.

</details>

---

### Question 9 of 15

**Scenario:** PostToolUse Hook for Data Transformation

A team is building a system where Claude Code interacts with a database via a tool that returns timestamps in various formats. They want to ensure all timestamps are normalised to ISO 8601 format before they appear in Claude's context. A developer proposes using a PostToolUse hook to transform the tool results.

Is using a PostToolUse hook for timestamp normalisation the correct approach?

- **A.** No, PostToolUse hooks cannot modify tool results — they can only log them
- **B.** Yes, PostToolUse runs after tool execution, making it the correct interception point for normalising output data before it enters Claude's context
- **C.** No, a tool call interception hook (before execution) should be used instead to normalise the query parameters
- **D.** No, normalisation should be done inside the tool itself, and hooks should never be used for data transformation

<details>
<summary>Correct Answer</summary>

**B** — Yes, PostToolUse runs after tool execution, making it the correct interception point for normalising output data before it enters Claude's context.

PostToolUse hooks execute after a tool has completed, making them the appropriate place to normalise or transform tool output before it is appended to Claude's context. This is a legitimate use case — transforming data post-execution. Option A is incorrect because PostToolUse hooks can modify the data that flows into the conversation. Option C is incorrect because normalising output data cannot be done before execution — the data does not exist yet; tool call interception (before execution) is for blocking or modifying inputs, not outputs. Option D is incorrect because while in-tool normalisation is possible, hooks provide a cross-cutting way to apply transformations consistently across multiple tools without modifying each tool individually.

</details>

---

### Question 10 of 15

**Scenario:** Tool Call Interception for Destructive Actions

A compliance team wants to prevent an agent from ever calling a specific tool (`delete_customer_record`) that exists in the tool set for administrative purposes. A developer proposes adding a PostToolUse hook that checks if the tool was `delete_customer_record` and, if so, reverts the action.

Why is using a PostToolUse hook to block the `delete_customer_record` tool fundamentally flawed?

- **A.** PostToolUse hooks cannot identify which tool was called
- **B.** PostToolUse hooks run after the tool has already executed — the record would already be deleted, making blocking at this stage too late
- **C.** PostToolUse hooks only work for read operations, not write operations
- **D.** PostToolUse hooks are only available in headless mode

<details>
<summary>Correct Answer</summary>

**B** — PostToolUse hooks run after the tool has already executed — the record would already be deleted, making blocking at this stage too late.

PostToolUse runs AFTER tool execution. If the goal is to prevent a destructive action like deleting a record, the damage is already done by the time PostToolUse fires. The correct approach is to use tool call interception (before execution) to block the call before it runs. Option A is incorrect because PostToolUse hooks do receive information about which tool was called. Option C is incorrect because PostToolUse hooks work for all tool types regardless of whether they are read or write operations. Option D is incorrect because PostToolUse hooks are not restricted to headless mode.

</details>

---

### Question 11 of 15

**Scenario:** Fixed Pipeline vs Dynamic Orchestration

An engineering team needs to build an agent that processes incoming support tickets. Each ticket follows the same pattern: classify, look up customer history, generate a response, and route to the correct department. The workflow never varies.

What is the most appropriate orchestration approach for this workflow?

- **A.** Dynamic orchestration, because the LLM can optimise the sequence based on ticket content
- **B.** A fixed pipeline, because the workflow is predictable and does not vary — using dynamic orchestration adds unnecessary cost and latency
- **C.** A hybrid approach where the first two steps are fixed and the last two are dynamic
- **D.** A single monolithic prompt that handles all four steps at once

<details>
<summary>Correct Answer</summary>

**B** — A fixed pipeline, because the workflow is predictable and does not vary — using dynamic orchestration adds unnecessary cost and latency.

Fixed pipelines are the correct choice for predictable, non-varying workflows. Each step is known in advance and always follows the same sequence. Dynamic orchestration would add LLM inference overhead at each step to "decide" what is already known, increasing cost and latency for no benefit. Option A is wrong because there is nothing to optimise — the sequence is fixed by design. Option C introduces unnecessary complexity for a fully predictable workflow. Option D is problematic because a monolithic prompt handling multiple distinct steps risks attention dilution and makes the system harder to debug and maintain.

</details>

---

### Question 12 of 15

**Scenario:** Attention Dilution in Multi-File Review

An agent is tasked with reviewing a list of 50 code files for security vulnerabilities. During testing, the team notices that the agent thoroughly reviews the first 10-15 files but produces increasingly shallow reviews for later files. A team member suggests upgrading to a model with a larger context window to fix the issue.

What is the correct diagnosis and solution for the declining review quality?

- **A.** The model's context window is too small — upgrading to a larger context window will allow it to process all 50 files with consistent attention
- **B.** The agent is experiencing attention dilution — processing too many items in a single pass causes quality degradation; the solution is a multi-pass approach with per-item analysis followed by an integration pass
- **C.** The model is running out of output tokens — increasing the max_tokens parameter will fix the issue
- **D.** The agent needs a more detailed system prompt that emphasises the importance of reviewing every file equally

<details>
<summary>Correct Answer</summary>

**B** — The agent is experiencing attention dilution — processing too many items in a single pass causes quality degradation; the solution is a multi-pass approach with per-item analysis followed by an integration pass.

This is a classic attention dilution problem. When an agent processes many items in a single pass, quality degrades for later items regardless of context window size. The solution is a multi-pass architecture: a per-item pass that reviews each file individually, followed by an integration pass that combines findings. Option A is wrong because a larger context window does not fix attention dilution — the problem is about focus degradation, not capacity. Option C is incorrect because the issue is quality, not output length. Option D is incorrect because prompt instructions cannot override the fundamental attention limitations; the architecture must change.

</details>

---

### Question 13 of 15

**Scenario:** Session Management for Alternative Exploration

A developer is working on a complex feature using Claude Code and has built up significant context over a long session. They need to explore an alternative approach without losing their current progress. They are considering three options: using `--resume` to continue the existing session, using `fork_session` to branch off, or starting a new session with a summary of the current state.

Which option best supports exploring an alternative approach while preserving the original session's context?

- **A.** Use `--resume` to continue the existing session and simply ask Claude to explore the alternative
- **B.** Use `fork_session` to create a branching copy of the current session, allowing independent exploration while the original session remains intact
- **C.** Start a completely new session and paste a summary of the current state
- **D.** Use `--resume` and create a manual checkpoint by copying the conversation log

<details>
<summary>Correct Answer</summary>

**B** — Use `fork_session` to create a branching copy of the current session, allowing independent exploration while the original session remains intact.

`fork_session` creates a branching copy of the current session, preserving the full context while allowing independent exploration of an alternative approach. The original session remains untouched and can be resumed later. Option A is wrong because `--resume` continues the same session — exploring an alternative in the same session risks polluting the original context and makes it hard to return to the previous state. Option C loses the rich context built up in the session; a summary is always a lossy compression of the full conversation history. Option D is impractical and error-prone — manually copying logs does not create a usable session state.

</details>

---

### Question 14 of 15

**Scenario:** Multi-Agent System Design Review

A startup is building an AI-powered customer service system. The system needs to: (1) classify incoming requests, (2) look up order information using tools, (3) decide whether to issue a refund or escalate to a human, and (4) enforce a rule that refunds over $200 require manager approval. The team is debating the architecture. One engineer wants a single agent with all capabilities. Another wants a multi-agent system with a coordinator, a lookup subagent, and a refund subagent. The refund subagent would enforce the $200 rule via its system prompt.

What are the TWO most significant architectural issues with the proposed multi-agent design?

- **A.** The system should use a single agent because multi-agent systems are always slower, and the $200 rule should be in the system prompt
- **B.** The multi-agent decomposition is reasonable, but the $200 refund rule must be enforced programmatically (not via system prompt), and the coordinator must handle integration rather than expecting subagents to coordinate among themselves
- **C.** The lookup subagent should share memory with the refund subagent so the refund agent can access order data directly, and the $200 rule should be a PostToolUse hook
- **D.** The system should use dynamic orchestration with the LLM deciding all routing, and the $200 rule should be in CLAUDE.md

<details>
<summary>Correct Answer</summary>

**B** — The multi-agent decomposition is reasonable, but the $200 refund rule must be enforced programmatically (not via system prompt), and the coordinator must handle integration rather than expecting subagents to coordinate among themselves.

Two issues are identified: First, the $200 refund threshold is a financial rule that requires programmatic enforcement — placing it in the system prompt makes it probabilistic and bypassable. Second, in a hub-and-spoke design, the coordinator is responsible for integration and routing; subagents operate in isolation and do not coordinate with each other. Option A is wrong because multi-agent systems are not inherently slower and the prompt-based enforcement is explicitly incorrect for financial rules. Option C is wrong because shared memory violates subagent isolation, and PostToolUse runs after execution, making it too late to block a refund. Option D is wrong because CLAUDE.md is still prompt-based (probabilistic) enforcement, and fully dynamic orchestration is unnecessary for what is partly a predictable workflow.

</details>

---

### Question 15 of 15

**Scenario:** Multi-Pass Architecture for Rule Application

A team is building a document processing pipeline with Claude Code. The pipeline has three phases: extraction, transformation, and loading. During the transformation phase, an agent must apply 30 different normalisation rules to each document. The team notices that when all 30 rules are given to a single agent in one pass, later rules are often skipped or applied inconsistently. They also need to ensure that if a rule involves currency conversion, exact exchange rates from a specific API are used (not approximated).

What combination of architectural decisions best addresses both the rule application and currency conversion concerns?

- **A.** Use a larger context window model for the transformation agent and add a system prompt emphasising that all 30 rules must be applied; enforce currency rates via a system prompt instruction
- **B.** Decompose transformation into a multi-pass architecture — a per-rule or batched-rule pass to avoid attention dilution — and enforce currency conversion rates with a programmatic gate that calls the exchange rate API deterministically
- **C.** Use a fixed pipeline with 30 sequential agents, one per rule, with shared memory so each agent can see prior transformations; handle currency via a PostToolUse hook
- **D.** Switch to dynamic orchestration where the LLM decides which rules to apply based on document content, and add currency rates to CLAUDE.md

<details>
<summary>Correct Answer</summary>

**B** — Decompose transformation into a multi-pass architecture — a per-rule or batched-rule pass to avoid attention dilution — and enforce currency conversion rates with a programmatic gate that calls the exchange rate API deterministically.

Two issues are at play. First, applying 30 rules in one pass causes attention dilution — a multi-pass approach (per-rule or small batches with an integration pass) ensures consistent application. Second, currency conversion using specific exchange rates is a deterministic requirement that must be enforced programmatically, not left to the model's discretion. Option A is wrong because a larger context window does not fix attention dilution, and system prompts provide probabilistic, not deterministic, enforcement for exchange rates. Option C violates subagent isolation with shared memory, and PostToolUse is the wrong interception point for enforcing rates before conversion happens. Option D is wrong because dynamic orchestration might skip rules and CLAUDE.md-based enforcement is probabilistic.

</details>

---
