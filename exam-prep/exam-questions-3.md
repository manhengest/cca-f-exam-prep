# Anthropic Architecture Exam - Practice Questions (Set 3)

---

## Section 1: Customer Support Resolution Agent

---

### Question 1 of 14

**Scenario:** Customer Support Resolution Agent

The development team is implementing the agentic loop for the support agent. After sending a message to Claude, the code checks the response and decides whether to continue the loop or return a final answer to the customer.

**Which mechanism should the team use to determine whether Claude wants to invoke a tool or has finished its response?**

- **A.** Parse the response text for keywords like "I will now call" to detect tool invocation intent
- **B.** Check the `stop_reason` field: `"tool_use"` means Claude wants to call a tool, `"end_turn"` means it has finished responding
- **C.** Set a maximum iteration count and always run that many iterations regardless of Claude's output
- **D.** Use a separate classifier model to determine whether the response contains a tool call

<details>
<summary>Correct Answer</summary>

**B** — Check the `stop_reason` field: `"tool_use"` means Claude wants to call a tool, `"end_turn"` means it has finished responding.

The agentic loop in the Claude Agent SDK is driven by the `stop_reason` field in the API response. When `stop_reason` is `"tool_use"`, Claude is requesting to call a tool and the loop should execute that tool and send the result back. When `stop_reason` is `"end_turn"`, Claude has completed its response and the loop should terminate. Parsing response text (A) is fragile and unreliable. A fixed iteration count (C) ignores Claude's actual intent. Using a separate classifier (D) adds unnecessary complexity when the API provides this signal directly.

</details>

---

### Question 2 of 14

**Scenario:** Customer Support Resolution Agent

The support agent must verify a customer's identity before processing any refund. The team is debating how to enforce this rule. One engineer suggests adding "Always verify customer identity before processing refunds" to the system prompt. Another suggests adding a programmatic check in the agentic loop code that gates `process_refund` calls on a prior successful `get_customer` call.

**Which approach is most reliable?**

- **A.** The system prompt instruction is sufficient because Claude reliably follows explicit instructions in the system prompt
- **B.** Programmatic enforcement in the agentic loop code, because prompt-based instructions can be bypassed or forgotten, while code-level gates provide deterministic enforcement
- **C.** Add the rule to both the system prompt and the tool description for `process_refund`, making prompt-based guidance redundant with itself
- **D.** Use `tool_choice: forced` on `get_customer` for every turn to guarantee it is always called first

<details>
<summary>Correct Answer</summary>

**B** — Programmatic enforcement in the agentic loop code.

Programmatic enforcement is always more reliable than prompt-based guidance for safety-critical rules. A code-level gate that checks whether `get_customer` has been successfully called before allowing `process_refund` to execute provides deterministic enforcement. Prompt instructions (A) can be bypassed through prompt injection or simply forgotten by the model in complex conversations. Duplicating the instruction (C) is still prompt-based and not deterministic. Forcing `get_customer` every turn (D) is wasteful and does not actually gate refund processing.

</details>

---

### Question 3 of 14

**Scenario:** Customer Support Resolution Agent

The team notices that Claude sometimes calls `escalate_to_human` for simple questions it could answer itself, and sometimes fails to escalate genuinely complex issues. They want to improve tool selection accuracy.

**What is the primary mechanism Claude uses to decide which tool to call?**

- **A.** The tool name alone — Claude matches the user's intent to the most semantically similar tool name
- **B.** The tool descriptions — Claude relies on the description field of each tool to understand when and how to use it
- **C.** The order in which tools are defined — Claude preferentially selects the first tool in the list
- **D.** The tool's parameter schema — Claude infers when to use a tool based entirely on the shape of its input parameters

<details>
<summary>Correct Answer</summary>

**B** — The tool descriptions.

Tool descriptions are the primary mechanism Claude uses to decide which tool to call and when. Well-crafted descriptions that explain the tool's purpose, when to use it, and when NOT to use it are the most effective way to guide tool selection. Tool names (A) contribute but are secondary to descriptions. Tool order (C) does not determine selection priority. Parameter schemas (D) help Claude construct valid calls but do not primarily drive the selection decision.

</details>

---

### Question 4 of 14

**Scenario:** Customer Support Resolution Agent

When `process_refund` fails (e.g., the order is outside the refund window), the team wants Claude to provide a helpful explanation to the customer rather than retrying or hallucinating a success.

**How should the tool result be structured to signal an error to Claude?**

- **A.** Return an HTTP 500 status code in the tool result so Claude detects the failure from the status
- **B.** Return the tool result with the `isError` flag set to `true` and include a descriptive error message with the error category (e.g., `"error_type": "policy_violation"`)
- **C.** Return an empty result so Claude infers the tool failed and explains the situation
- **D.** Throw an exception in the tool server and let the SDK propagate it as a system-level error

<details>
<summary>Correct Answer</summary>

**B** — Return the tool result with the `isError` flag set to `true`.

The `isError` flag in the tool result signals to Claude that the tool call failed, prompting it to explain the error to the user rather than treating the result as a success. Including a descriptive error message with an error category (e.g., "policy_violation") gives Claude the context it needs to provide a helpful, specific explanation. HTTP status codes (A) are not part of the tool result schema. Empty results (C) are ambiguous. SDK-level exceptions (D) may crash the loop rather than allowing graceful handling.

</details>

---

### Question 5 of 14

**Scenario:** Customer Support Resolution Agent

After several weeks in production, the team observes that in long conversations with many back-and-forth exchanges, the agent begins to lose track of the customer's original issue and earlier tool results.

**What is the recommended approach to manage context degradation in a long-running support conversation?**

- **A.** Increase `max_tokens` to give Claude more space to work with accumulated context
- **B.** Maintain a persistent case facts block at the top of the conversation that is updated with key information (customer ID, order number, issue summary, actions taken) and carried forward through each turn
- **C.** Periodically summarize the entire conversation using Claude and replace the full history with the summary
- **D.** Clear the conversation history after every 5 turns to keep the context window small and fresh

<details>
<summary>Correct Answer</summary>

**B** — Maintain a persistent case facts block at the top of the conversation.

A persistent case facts block maintained at the top of the conversation is the recommended approach to prevent context degradation. This block contains essential information (customer ID, order number, issue summary, actions taken, tool results) and is updated and carried forward each turn, ensuring Claude always has the critical facts regardless of how long the conversation becomes. Progressive summarization (C) is a known trap — summaries lose important details over time. Increasing max_tokens (A) does not solve the attention problem. Clearing history (D) loses essential context.

</details>

---

### Question 6 of 14

**Scenario:** Customer Support Resolution Agent

The agent needs to hand off to a human agent when it detects certain conditions. The team wants to define clear, deterministic escalation triggers.

**Which implementation approach best balances reliability with flexibility?**

- **A.** Rely entirely on Claude's judgment by prompting it to "escalate when you think the issue is too complex"
- **B.** Define programmatic escalation triggers in code (e.g., after 3 failed refund attempts, or when the customer explicitly requests a human) while also providing prompt-level guidance for Claude to call `escalate_to_human` for nuanced situations it can detect but code cannot
- **C.** Hard-code every possible escalation condition in a rules engine and remove Claude's ability to call `escalate_to_human` directly
- **D.** Let the customer decide when to escalate by presenting an "escalate" button in the UI and removing all automated escalation logic

<details>
<summary>Correct Answer</summary>

**B** — Define programmatic escalation triggers in code while also providing prompt-level guidance.

The best approach combines programmatic triggers for deterministic, well-defined escalation conditions (e.g., failed refund attempts exceeding a threshold, explicit customer request) with prompt-level guidance for nuanced situations that are hard to codify in rules (e.g., detecting customer frustration, recognizing domain-specific complexity). Pure prompt-based escalation (A) is unreliable for critical business rules. Pure rules-engine escalation (C) cannot handle nuanced situations. Customer-only escalation (D) misses cases where the system should proactively escalate.

</details>

---

### Question 7 of 14

**Scenario:** Customer Support Resolution Agent

The team wants the agent to return structured data to the backend system after each resolution — including the resolution type, actions taken, and customer satisfaction signal — while still providing a natural language response to the customer.

**What is the most reliable way to extract structured data from Claude's response?**

- **A.** Ask Claude to include a JSON block at the end of its natural language response and parse it with regex
- **B.** Use the `tool_use` pattern: define a dedicated tool (e.g., `submit_resolution_summary`) whose parameters match the desired schema, and have Claude call it when it finishes handling the issue
- **C.** Use a separate API call after the conversation to ask Claude to summarize the resolution in JSON format
- **D.** Parse the natural language response with a second model to extract structured fields

<details>
<summary>Correct Answer</summary>

**B** — Use the `tool_use` pattern with a dedicated tool.

Using the `tool_use` pattern with a dedicated tool (e.g., `submit_resolution_summary`) whose parameters define the exact desired schema is the most reliable way to extract structured data from Claude. The API enforces the parameter schema, guaranteeing valid, well-structured output. Parsing JSON from text responses (A) is fragile. A separate API call (C) adds latency and cost. Using a second model (D) adds complexity and potential for errors.

</details>

---

### Question 8 of 14

**Scenario:** Customer Support Resolution Agent

The handoff to a human agent requires passing the full conversation context, customer data, and a summary of actions taken. The team is designing the `escalate_to_human` tool's input schema.

**What is the best practice for structuring this handoff?**

- **A.** Pass only the customer ID and let the human agent start fresh by looking up the customer manually
- **B.** Design the tool's parameters to accept a structured summary including the customer ID, issue description, actions already attempted, tool results received, and the reason for escalation — ensuring the human agent has full context without re-asking the customer
- **C.** Pass the entire raw conversation history as a single string parameter
- **D.** Have Claude generate a brief one-line reason for escalation and pass only that to the human agent

<details>
<summary>Correct Answer</summary>

**B** — Design the tool's parameters to accept a structured summary with full context.

The handoff tool should accept a structured parameter set that captures all context the human agent needs: customer identification, issue description, actions already attempted and their results, and the specific reason for escalation. This ensures a smooth handoff where the human agent can pick up without re-asking the customer for information. Minimal context (A, D) forces the human to re-gather information. Raw conversation history (C) is unstructured and hard for humans to quickly parse.

</details>

---

### Question 9 of 14

**Scenario:** Customer Support Resolution Agent

The agent is handling a refund request. The `get_customer` tool returns multiple matches for the customer name provided. Currently, the agent selects the customer with the most recent order, but this causes errors in 15% of multi-match cases.

**How should you address this?**

- **A.** Modify `get_customer` to return only the single most likely match
- **B.** Implement a confidence scoring system to rank matches
- **C.** Instruct Claude to ask for an additional identifier (email, phone, or order number) when `get_customer` returns multiple matches
- **D.** Add few-shot examples of using conversational context to disambiguate

<details>
<summary>Correct Answer</summary>

**C** — Instruct Claude to ask for an additional identifier when multiple matches are returned.

Requesting a unique identifier from the user is the most reliable way to disambiguate `get_customer` results. While this adds a conversational turn, it eliminates the error rate caused by the model attempting to guess between valid matches.

</details>

---

### Question 10 of 14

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

### Question 11 of 14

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

### Question 12 of 14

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

### Question 13 of 14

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

### Question 14 of 14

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

## Section 2: Multi-Agent Research System

---

### Question 1 of 15

**Scenario:** Multi-Agent Research System

The team is choosing the architecture for the multi-agent system. The coordinator receives a query, decomposes it, delegates to subagents, and assembles the final output.

**Which architectural pattern best describes this design, and why is it appropriate here?**

- **A.** A daisy-chain pattern where each subagent passes its output to the next in a fixed linear sequence
- **B.** A hub-and-spoke (orchestrator) pattern where the coordinator acts as the central hub, delegates to subagents as spokes, and aggregates their results — providing centralized control over task decomposition and result assembly
- **C.** A fully peer-to-peer mesh where each subagent communicates directly with every other subagent without a coordinator
- **D.** A single monolithic agent that handles all tasks in one large prompt with all tools available simultaneously

<details>
<summary>Correct Answer</summary>

**B** — A hub-and-spoke (orchestrator) pattern.

The hub-and-spoke (orchestrator) pattern is the appropriate architecture for this system. The coordinator acts as the central hub, decomposing tasks, delegating to specialized subagents (spokes), and aggregating results. This provides centralized control over task decomposition, progress tracking, and result assembly. A daisy-chain (A) imposes an unnecessary fixed sequence. Peer-to-peer mesh (C) creates coordination complexity without a clear authority. A monolithic agent (D) suffers from attention dilution and tool overload.

</details>

---

### Question 2 of 15

**Scenario:** Multi-Agent Research System

The team wants to ensure that subagents operate with the minimum necessary context and tools. For example, the web search agent should not have access to the document analysis tools, and the document analysis agent should not have access to web search.

**What principle guides this design?**

- **A.** Subagent specialization is purely a performance optimization and has no impact on reliability
- **B.** Subagent isolation — each subagent should receive only the tools and context relevant to its specific task, reducing the chance of unintended tool usage and keeping each agent focused on its narrow responsibility
- **C.** All subagents should share the same tool set so any subagent can help with any subtask if needed
- **D.** Subagents should be isolated by running them in separate physical servers, not by limiting their tool access

<details>
<summary>Correct Answer</summary>

**B** — Subagent isolation.

Subagent isolation is a design principle where each subagent receives only the tools and context needed for its specific task. This reduces the risk of unintended tool usage (e.g., the document analysis agent accidentally triggering web searches), keeps each agent focused, and makes the system easier to debug and maintain. Sharing all tools (C) undermines specialization. Physical server isolation (D) addresses infrastructure separation but not the tool/context scoping that matters for agent behavior.

</details>

---

### Question 3 of 15

**Scenario:** Multi-Agent Research System

During testing, the coordinator decomposes a research query about "the impact of AI on healthcare" into a single task: "Research the impact of AI on healthcare." This is sent as one monolithic delegation to the web search agent. The results are superficial and miss key subtopics.

**What decomposition anti-pattern is this, and how should it be fixed?**

- **A.** This is the correct approach — broad queries produce comprehensive results
- **B.** This is a failure to decompose narrowly — the coordinator should break the query into specific, focused subtasks (e.g., "AI in medical diagnostics," "AI in drug discovery," "AI in patient data management") and delegate each to the appropriate subagent
- **C.** The fix is to increase the web search agent's `max_tokens` so it can produce longer, more detailed results
- **D.** The fix is to run the same broad query against all subagents in parallel and merge results

<details>
<summary>Correct Answer</summary>

**B** — A failure to decompose narrowly.

This is a narrow decomposition failure — the coordinator failed to break the broad query into specific, manageable subtasks. A monolithic delegation forces the subagent to handle a vague, broad topic, leading to superficial coverage. The fix is to decompose into focused subtasks (e.g., "AI in medical diagnostics," "AI in drug discovery," "AI in clinical trials") and delegate each to the appropriate subagent. Increasing max_tokens (C) produces more text but not more depth. Running the same broad query everywhere (D) duplicates the same problem.

</details>

---

### Question 4 of 15

**Scenario:** Multi-Agent Research System

The coordinator needs to send tasks to the web search agent and the document analysis agent simultaneously since their work is independent. When both finish, their results feed into the synthesis agent.

**How should the coordinator handle this?**

- **A.** Run the web search agent first, wait for results, then run the document analysis agent — sequential execution avoids concurrency issues
- **B.** Spawn the web search and document analysis subagents in parallel since their tasks are independent, then pass both results to the synthesis agent once both complete
- **C.** Send both tasks to a single subagent that handles both web search and document analysis to avoid coordination overhead
- **D.** Have the synthesis agent pull results from the other agents directly using inter-agent messaging

<details>
<summary>Correct Answer</summary>

**B** — Spawn the web search and document analysis subagents in parallel.

Since the web search and document analysis tasks are independent — neither depends on the other's output — they should be spawned in parallel to reduce total pipeline latency. Once both complete, their results are passed to the synthesis agent. Sequential execution (A) wastes time on independent tasks. Combining into a single agent (C) undermines the specialization architecture. Direct inter-agent messaging (D) bypasses the coordinator and complicates the architecture.

</details>

---

### Question 5 of 15

**Scenario:** Multi-Agent Research System

The coordinator passes the research query to the web search subagent. The subagent returns results, but the coordinator needs to track which subagent produced which findings for attribution in the final report.

**What is the recommended approach for context passing between the coordinator and subagents?**

- **A.** Include all findings in a single flat list and let the report agent guess which source produced each finding
- **B.** Pass context between agents using structured metadata — each subagent's results should include source attribution (subagent name, source URLs, timestamps) so the coordinator and downstream agents can preserve provenance throughout the pipeline
- **C.** Have each subagent write its results to a shared database and let downstream agents query the database
- **D.** Append the subagent's name to each sentence in its text output as a simple attribution method

<details>
<summary>Correct Answer</summary>

**B** — Pass context between agents using structured metadata.

Context should be passed between agents using structured metadata that includes source attribution — the subagent name, source URLs, document references, timestamps, and confidence levels. This ensures provenance is maintained as data flows through the pipeline. A flat list (A) loses attribution. Database-mediated communication (C) adds infrastructure complexity without solving the attribution problem. Appending names to sentences (D) is fragile and pollutes the text.

</details>

---

### Question 6 of 15

**Scenario:** Multi-Agent Research System

The web search agent finds that Source A claims a drug is effective, while Source B (a more recent peer-reviewed study) contradicts this finding. The synthesis agent must handle these conflicting sources.

**What is the best approach?**

- **A.** Always prefer the most recent source and discard older conflicting information
- **B.** The synthesis agent should present both findings with their source attributions, note the conflict explicitly, and apply source quality heuristics (e.g., peer-reviewed vs. news article, recency, sample size) to provide a weighted analysis rather than silently choosing one
- **C.** Randomly select one source's finding to avoid confusing the reader
- **D.** Omit the conflicting finding entirely and only present information where sources agree

<details>
<summary>Correct Answer</summary>

**B** — Present both findings with source attributions and note the conflict explicitly.

When sources conflict, the synthesis agent should present both findings with full attribution, explicitly note the conflict, and apply source quality heuristics (peer-reviewed vs. news, recency, methodology quality) to provide weighted analysis. This gives the reader transparency into the conflict and the reasoning behind any weighting. Always preferring recency (A) ignores source quality. Random selection (C) is arbitrary. Omitting conflicts (D) hides important nuance.

</details>

---

### Question 7 of 15

**Scenario:** Multi-Agent Research System

The web search subagent encounters a rate limit error from the search API. The coordinator needs to handle this gracefully without crashing the entire research pipeline.

**How should errors from subagents propagate to the coordinator?**

- **A.** The subagent should silently return an empty result so the coordinator does not need to handle errors
- **B.** The subagent should return a structured error response to the coordinator indicating the failure type (e.g., rate limit, timeout, no results), allowing the coordinator to decide whether to retry, skip, or use alternative sources
- **C.** The entire pipeline should abort immediately if any subagent encounters an error
- **D.** The coordinator should set a global timeout and ignore any subagent that does not respond in time

<details>
<summary>Correct Answer</summary>

**B** — Return a structured error response to the coordinator.

Subagents should return structured error responses to the coordinator that include the failure type, details, and any partial results. This allows the coordinator to make informed decisions — retry with backoff for rate limits, fall back to cached results, skip and note the gap, or try alternative sources. Silent empty results (A) hide failures. Aborting the entire pipeline (C) is disproportionate. Global timeouts (D) do not provide actionable error information.

</details>

---

### Question 8 of 15

**Scenario:** Multi-Agent Research System

The research report must include proper citations for every claim. The team is concerned that during the multi-hop processing (web search → synthesis → report), attribution details might be lost or fabricated.

**What architectural practice best preserves attribution integrity?**

- **A.** Have the report agent independently verify every claim by re-running web searches at the end
- **B.** Carry source metadata (URLs, publication dates, author names) as structured fields through every stage of the pipeline — from subagent results through synthesis to the final report — so attribution is never reconstructed from memory but always passed as data
- **C.** Add a prompt instruction to the report agent saying "do not fabricate citations" and trust it to comply
- **D.** Use a single monolithic agent for the entire pipeline to avoid attribution loss during handoffs

<details>
<summary>Correct Answer</summary>

**B** — Carry source metadata as structured fields through every stage.

Attribution integrity is maintained by carrying source metadata as structured fields through every stage of the pipeline. Each subagent attaches source information (URLs, dates, authors) to its findings, the synthesis agent preserves these fields when combining results, and the report agent uses them to generate citations. This is a data-passing pattern, not a memory-based pattern. Re-running searches (A) is expensive and may yield different results. Prompt instructions alone (C) are not reliable. A monolithic agent (D) does not solve the problem and introduces other issues.

</details>

---

### Question 9 of 15

**Scenario:** Multi-Agent Research System

A web search subagent times out. You need to design how this failure information flows back to the coordinator.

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

### Question 14 of 15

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

## Section 3: Claude Code for Continuous Integration (CI)

---

### Question 1 of 11

**Scenario:** Claude Code for CI

The team needs to run Claude Code in the CI environment. A developer proposes using the `CLAUDE_HEADLESS=true` environment variable to run Claude Code without a terminal. Another suggests using the `--batch` flag.

**What is the correct approach for running Claude Code non-interactively in CI?**

- **A.** Set the `CLAUDE_HEADLESS=true` environment variable before invoking Claude Code
- **B.** Use the `--batch` flag to suppress interactive prompts
- **C.** Use the `-p` flag (print mode), which runs Claude Code non-interactively, accepts a prompt as an argument, and outputs the result directly — this is the designed mechanism for CI/CD integration
- **D.** Pipe the prompt via stdin and use `--no-interactive` to suppress prompts

<details>
<summary>Correct Answer</summary>

**C** — Use the `-p` flag (print mode).

The `-p` flag (print mode) is the correct and designed mechanism for running Claude Code non-interactively in CI/CD environments. It accepts a prompt as a command-line argument and outputs the result directly to stdout, making it ideal for scripted pipelines. `CLAUDE_HEADLESS` (A) and `--batch` (B) are not the official mechanisms for CI integration. `--no-interactive` (D) is not a valid Claude Code flag.

</details>

---

### Question 2 of 11

**Scenario:** Claude Code for CI

The team wants Claude Code to output its code review findings as structured JSON so the CI pipeline can parse the results and post formatted comments on the PR.

**How should they configure Claude Code's output for structured data?**

- **A.** Ask Claude Code to output JSON in the prompt and hope the formatting is consistent
- **B.** Use the `-p` flag with the `--output-format json` option, which returns a structured JSON response that the CI pipeline can reliably parse
- **C.** Capture Claude Code's terminal output and parse ANSI escape codes to extract structured data
- **D.** Use a separate API call after Claude Code finishes to reformat its output as JSON

<details>
<summary>Correct Answer</summary>

**B** — Use the `-p` flag with the `--output-format json` option.

The `-p` flag combined with `--output-format json` configures Claude Code to return a structured JSON response that CI pipelines can reliably parse and process. This is the designed mechanism for programmatic consumption of Claude Code output. Hoping for consistent formatting (A) is unreliable. Parsing ANSI codes (C) is fragile and complex. A separate reformatting call (D) adds unnecessary cost and latency.

</details>

---

### Question 3 of 11

**Scenario:** Claude Code for CI

The CI pipeline runs Claude Code on multiple PRs concurrently. The team is concerned that context or state from one PR's review might leak into another.

**How does Claude Code handle session isolation in CI?**

- **A.** Claude Code uses a global session that persists across all CI runs, so explicit cleanup is needed between runs
- **B.** Each invocation of Claude Code with the `-p` flag operates in its own isolated session with no shared state, so concurrent CI runs are naturally isolated from each other
- **C.** Claude Code stores session state in a shared `/tmp` directory that must be manually partitioned per PR
- **D.** Claude Code requires a `--session-id` flag to ensure isolation between concurrent runs

<details>
<summary>Correct Answer</summary>

**B** — Each invocation operates in its own isolated session.

Each invocation of Claude Code with the `-p` flag operates in its own isolated session. There is no shared state between invocations, so concurrent CI runs processing different PRs are naturally isolated. No global session (A) exists that would require cleanup. There is no shared `/tmp` state (C) to partition. No `--session-id` flag (D) is needed for isolation.

</details>

---

### Question 4 of 11

**Scenario:** Claude Code for CI

The team's initial code review prompt sends the entire PR diff (sometimes 500+ lines across 15+ files) in a single Claude Code invocation. Reviews are inconsistent — catching issues in some files but missing obvious problems in others.

**What is causing this, and how should the team restructure the review?**

- **A.** The model's `max_tokens` is too low — increasing it will improve review thoroughness
- **B.** This is attention dilution — when too much content is sent in a single prompt, the model's attention is spread thin and it misses details. The team should implement a multi-pass architecture: review each file or logical group separately, then combine findings
- **C.** The model is not powerful enough for code review — switch to a larger model
- **D.** Add more explicit instructions to the prompt telling Claude to "review every file carefully"

<details>
<summary>Correct Answer</summary>

**B** — This is attention dilution.

This is attention dilution — when too much content (500+ lines across 15+ files) is presented in a single prompt, the model's attention is distributed across all the content, causing it to miss details in individual files. The fix is a multi-pass architecture: review each file or logical group in a separate Claude Code invocation, then optionally combine findings. This ensures focused attention on each piece of code. Increasing max_tokens (A) does not solve attention distribution. Adding "be thorough" instructions (D) does not overcome the fundamental attention limitation.

</details>

---

### Question 5 of 11

**Scenario:** Claude Code for CI

The team is choosing between the real-time Messages API and the Message Batches API for their code review pipeline. Reviews are posted as PR comments and do not need immediate turnaround — a delay of up to a few hours is acceptable. The team processes approximately 200 PRs per day.

**Which API is more appropriate?**

- **A.** The real-time Messages API, because it provides streaming responses that make reviews feel faster
- **B.** The Message Batches API, which offers up to 50% cost savings, processes requests within up to 24 hours, and is ideal for non-urgent, high-volume workloads like asynchronous PR reviews — but note it does not support multi-turn tool calling within a batch
- **C.** The real-time API with rate limiting to simulate batch behavior
- **D.** A custom queuing system that calls the real-time API with delays between requests to reduce cost

<details>
<summary>Correct Answer</summary>

**B** — The Message Batches API.

The Message Batches API is ideal for this use case: non-urgent, high-volume PR reviews that can tolerate up to 24 hours of processing time. It offers up to 50% cost savings compared to the real-time API. The key limitation to note is that the Message Batches API does not support multi-turn tool calling within a batch request, so any multi-step tool workflows must be handled outside the batch. The real-time API (A) is more expensive and unnecessary for non-urgent workloads. Custom queuing (D) reinvents batch processing at higher complexity.

</details>

---

### Question 6 of 11

**Scenario:** Claude Code for CI

The team wants to configure Claude Code's behavior specifically for CI runs — for example, instructing it to focus on security vulnerabilities and not suggest style changes. They want this configuration to apply only in the CI environment, not when developers use Claude Code locally.

**How should they configure this?**

- **A.** Add CI-specific instructions to the repository's root `CLAUDE.md` file, which will also affect local developer usage
- **B.** Use a project-level `CLAUDE.md` for general rules, and use a directory-level or path-specific `CLAUDE.md` with CI-specific instructions, or pass CI-specific instructions directly in the `-p` prompt. The `CLAUDE.md` hierarchy (user > project > directory) allows layered configuration
- **C.** Set environment variables in the CI runner to override Claude Code's behavior
- **D.** Create a separate fork of the repository with different Claude Code settings for CI

<details>
<summary>Correct Answer</summary>

**B** — Use the `CLAUDE.md` hierarchy for layered configuration.

The CLAUDE.md hierarchy supports layered configuration: user-level, project-level, and directory-level settings. For CI-specific behavior, the team can pass CI-specific instructions directly in the `-p` prompt or use path-specific configuration. A project-level CLAUDE.md with general rules applies everywhere, while CI-specific instructions can be scoped to the CI context without affecting local development. Putting CI rules in the root CLAUDE.md (A) affects all users. Environment variables (C) are not the designed configuration mechanism. A separate fork (D) is extreme and unmaintainable.

</details>

---

### Question 7 of 11

**Scenario:** Claude Code for CI

The team implements an incremental review strategy: Claude Code reviews only the changed files in a PR rather than the entire codebase. However, a reviewer notices that Claude Code sometimes misses issues that depend on understanding unchanged code (e.g., a changed function call where the function definition was not modified).

**How should the team address this?**

- **A.** Always send the entire codebase to Claude Code to ensure full context
- **B.** Provide the changed files as the primary review target, but also include relevant context files (e.g., imported modules, type definitions, function signatures referenced by the changed code) so Claude Code has enough context to understand cross-file dependencies without reviewing the entire codebase
- **C.** Ignore cross-file issues — they will be caught by unit tests
- **D.** Run two separate reviews — one for changed files and one for the entire codebase — and merge findings

<details>
<summary>Correct Answer</summary>

**B** — Include relevant context files with changed files.

Incremental review should focus on changed files but provide sufficient surrounding context — imported modules, type definitions, function signatures referenced by the changed code — so Claude Code can understand cross-file dependencies. This balances efficiency (not reviewing the entire codebase) with accuracy (understanding the context of changes). Sending the entire codebase (A) causes attention dilution. Ignoring cross-file issues (C) misses real bugs. Two full reviews (D) is wasteful and still suffers from attention dilution on the full-codebase pass.

</details>

---

### Question 8 of 11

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

### Question 9 of 11

**Scenario:** Claude Code for CI

Your pipeline runs Claude Code CLI in `--print` mode. Developers find narrative paragraphs hard to integrate into PR comments. You need structured data (file path, line number, severity).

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

### Question 10 of 11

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

## Section 4: Structured Data Extraction

---

### Question 1 of 7

**Scenario:** Structured Data Extraction

The team needs Claude to output extracted data in a precise JSON schema. They are evaluating two approaches: (1) prompting Claude to output JSON in its text response and parsing it, or (2) using the `tool_use` mechanism with a tool whose parameters match the desired output schema.

**Which approach is more reliable for structured extraction?**

- **A.** Prompting for JSON output is equally reliable and simpler to implement
- **B.** The `tool_use` approach, because Claude's tool calling mechanism enforces the parameter schema at the API level, guaranteeing valid JSON that matches the defined schema — whereas free-text JSON output can have formatting errors, missing fields, or schema mismatches
- **C.** Use regex parsing of free-text output, which is more flexible than either approach
- **D.** Use `tool_use` for simple schemas but switch to free-text JSON for complex nested schemas

<details>
<summary>Correct Answer</summary>

**B** — The `tool_use` approach.

The `tool_use` mechanism is more reliable for structured extraction because it enforces the parameter schema at the API level. When Claude calls a tool, the arguments must conform to the tool's defined parameter schema, guaranteeing valid JSON with the expected structure. Free-text JSON (A) can have formatting issues, missing fields, or extra content. Regex parsing (C) is fragile. Schema complexity (D) does not determine which approach is better — tool_use handles complex nested schemas well.

</details>

---

### Question 2 of 7

**Scenario:** Structured Data Extraction

The team is deciding how to configure `tool_choice` for the extraction pipeline. They want Claude to always call the extraction tool and never respond with plain text.

**Which `tool_choice` setting should they use?**

- **A.** `tool_choice: auto` — Claude decides whether to use the tool based on the input
- **B.** `tool_choice: any` — Claude must call a tool but can choose which one from the available set
- **C.** `tool_choice: { type: "tool", name: "extract_fields" }` (forced) — Claude is required to call the specific extraction tool, ensuring every input produces a structured extraction result with no plain-text fallback
- **D.** Do not set `tool_choice` and rely on prompt instructions to ensure tool use

<details>
<summary>Correct Answer</summary>

**C** — `tool_choice` with a specific tool name (forced mode).

`tool_choice` with a specific tool name (forced mode) requires Claude to call that exact tool on every request. This ensures every document produces a structured extraction result — Claude cannot respond with plain text or skip the extraction. `auto` (A) allows Claude to decide not to use the tool. `any` (B) requires a tool call but allows choosing among multiple tools. No configuration (D) relies on prompt instructions, which are less deterministic.

</details>

---

### Question 3 of 7

**Scenario:** Structured Data Extraction

Some documents have fields that may legitimately not be present (e.g., a "discount" field on an invoice that has no discount). The team notices that when a field is marked as required in the schema, Claude sometimes fabricates a value rather than leaving it blank.

**How should the schema handle optional or missing data?**

- **A.** Mark all fields as required and add a prompt instruction to "leave fields empty if not found"
- **B.** Define fields that may be absent as nullable or optional in the tool's parameter schema, explicitly allowing `null` values — this gives Claude a valid way to represent "not found" without fabricating data
- **C.** Use a sentinel value like `"N/A"` for missing fields and require Claude to output that string
- **D.** Remove optional fields from the schema entirely so Claude never encounters them

<details>
<summary>Correct Answer</summary>

**B** — Define fields as nullable or optional in the parameter schema.

Defining fields as nullable or optional in the parameter schema gives Claude a legitimate way to represent "data not found" by returning `null`. Without this, when a field is required, Claude may fabricate a plausible value rather than violating the schema. Prompt instructions to "leave fields empty" (A) conflict with a required schema constraint. Sentinel values (C) mix metadata with data. Removing fields (D) means you can never extract them even when they are present.

</details>

---

### Question 4 of 7

**Scenario:** Structured Data Extraction

During testing, the team finds that Claude occasionally extracts dates in inconsistent formats (e.g., "03/18/2026" vs. "2026-03-18" vs. "March 18, 2026"). They want to ensure consistent formatting without post-processing.

**What is the most effective approach?**

- **A.** Add a post-processing step to normalize date formats after extraction
- **B.** Provide few-shot examples in the prompt showing the exact expected format for each field type — few-shot examples are the most effective way to establish consistent output formatting patterns
- **C.** Add "use ISO format" to the system prompt and trust Claude to comply consistently
- **D.** Define a regex pattern in the tool schema's field description and expect Claude to match it exactly

<details>
<summary>Correct Answer</summary>

**B** — Provide few-shot examples in the prompt.

Few-shot examples are the most effective way to establish consistent output formatting. By including 2-3 examples showing the exact expected format (e.g., dates as "2026-03-18"), Claude strongly follows the demonstrated pattern. System prompt instructions (C) are less reliable for precise formatting. Post-processing (A) works but adds complexity and latency. Regex in descriptions (D) is not reliably followed by the model.

</details>

---

### Question 5 of 7

**Scenario:** Structured Data Extraction

The extraction pipeline uses the Message Batches API to process thousands of invoices overnight. The team wants to add a validation step: after extraction, if a result has errors (e.g., a total that does not match line items), the system should send the document back to Claude with the error details for re-extraction.

**Can this validation-and-retry workflow be implemented within a single batch request?**

- **A.** Yes — the Message Batches API supports multi-turn tool calling, so the retry can happen within the same batch request
- **B.** No — the Message Batches API does not support multi-turn tool calling. The initial extraction can be batched, but the retry-with-error-feedback step requires a separate request (either another batch or a real-time API call) that includes the original extraction, the validation error, and a prompt to correct the specific issue
- **C.** Yes — use the `tool_choice: forced` option to make the batch automatically retry on errors
- **D.** No — the Message Batches API cannot be used for extraction at all; only the real-time API supports tool use

<details>
<summary>Correct Answer</summary>

**B** — No — the Message Batches API does not support multi-turn tool calling.

The Message Batches API does not support multi-turn tool calling. Each request in a batch is a single-turn interaction. The initial extraction can be batched efficiently, but if validation fails and a retry with error feedback is needed, that retry must be a separate request — either in a new batch or via the real-time Messages API. The retry should include the original document, the failed extraction, the specific validation error, and instructions to correct the issue. Option A incorrectly claims multi-turn support. Option D incorrectly claims the Batches API cannot use tools at all.

</details>

---

### Question 6 of 7

**Scenario:** Structured Data Extraction

The team has implemented a self-review step: after Claude extracts data, the same session sends the extraction back to Claude and asks it to verify the results. The team notices that the self-review almost never catches errors that were in the original extraction.

**Why is this happening, and how should they address it?**

- **A.** The self-review model is not powerful enough — use a larger model for verification
- **B.** Self-review within the same session retains the original reasoning context, making it likely to repeat the same errors. The team should use a separate session or a different verification approach (e.g., programmatic validation rules, a separate Claude session with only the document and extracted data, or human spot-checks) to get an independent review
- **C.** The self-review prompt is not detailed enough — adding more specific review instructions will fix the issue
- **D.** Self-review works well in general but fails on extraction tasks specifically due to the structured output format

<details>
<summary>Correct Answer</summary>

**B** — Self-review within the same session retains original reasoning context.

Self-review within the same session is fundamentally limited because the session retains the original reasoning context. Claude is essentially reviewing its own work with the same "state of mind" that produced it, making it likely to repeat the same errors and overlook the same issues. Effective verification requires an independent perspective: a separate Claude session that receives only the document and the extraction (not the original reasoning), programmatic validation rules, or human review. Prompt quality (C) does not overcome the fundamental same-session bias.

</details>

---

### Question 7 of 7

**Scenario:** Structured Data Extraction

The team is evaluating extraction accuracy across document types. They sample 50 invoices and find 98% field-level accuracy. They conclude the system is production-ready. A senior architect raises a concern about this evaluation approach.

**What is the likely issue?**

- **A.** The sample size is too small — they need at least 10,000 documents
- **B.** They may be falling into the aggregate metrics trap — a single aggregate accuracy number can mask poor performance on specific document types, edge cases, or specific fields. They should use stratified sampling that includes different document types, layouts, edge cases, and importantly includes high-confidence items (not just difficult ones) to get a representative accuracy picture across all segments
- **C.** 98% accuracy is already perfect and there is no issue with this evaluation
- **D.** They should only evaluate on documents where Claude reported low confidence to focus on the hardest cases

<details>
<summary>Correct Answer</summary>

**B** — The aggregate metrics trap.

This is the aggregate metrics trap. A single accuracy number (98%) can mask significant problems: the system might achieve 99.5% on standard invoices but only 85% on handwritten invoices, or might systematically fail on specific fields like tax calculations. Stratified sampling is needed — evaluating accuracy broken down by document type, layout, specific fields, and edge cases. Importantly, stratified sampling should include high-confidence items (not just difficult ones) to get a representative picture. The sample size (A) may be adequate if properly stratified. Evaluating only low-confidence items (D) creates a biased evaluation that misses systematic errors on "easy" documents.

</details>

---

## Section 5: Code Generation with Claude Code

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

## Answer Key & Study Guide

---

### Performance Summary by Domain

| Domain | Questions | Key Topics |
|--------|-----------|------------|
| Customer Support Resolution Agent | 14 | Agentic loops, tool use, context management, escalation |
| Multi-Agent Research System | 15 | Orchestrator pattern, subagent isolation, error handling, attribution |
| Claude Code for Continuous Integration | 11 | CI/CD integration, batch processing, attention dilution |
| Structured Data Extraction | 7 | Tool use for extraction, schema design, validation strategies |
| Code Generation with Claude Code | 12 | Custom commands, MCP servers, skills, plan mode, context management |

---

### Quick Answer Reference

| Q# | Section | Answer | Domain | Topic |
|----|---------|--------|--------|-------|
| 1 | Customer Support | B | D3 | Agentic loop mechanics |
| 2 | Customer Support | B | D3 | Programmatic enforcement |
| 3 | Customer Support | B | D3 | Tool descriptions |
| 4 | Customer Support | B | D3 | Error handling |
| 5 | Customer Support | B | D1 | Context management |
| 6 | Customer Support | B | D3 | Escalation design |
| 7 | Customer Support | B | D2 | Structured output via tool_use |
| 8 | Customer Support | B | D3 | Handoff context |
| 9 | Multi-Agent | B | D1 | Orchestrator architecture |
| 10 | Multi-Agent | B | D1 | Subagent isolation |
| 11 | Multi-Agent | B | D1 | Task decomposition |
| 12 | Multi-Agent | B | D3 | Parallel execution |
| 13 | Multi-Agent | B | D1 | Context passing |
| 14 | Multi-Agent | B | D1 | Handling conflicts |
| 15 | Multi-Agent | B | D3 | Error propagation |
| 16 | Multi-Agent | B | D1 | Attribution integrity |
| 17 | CI/CD | C | D5 | Non-interactive mode |
| 18 | CI/CD | B | D5 | Structured output |
| 19 | CI/CD | B | D5 | Session isolation |
| 20 | CI/CD | B | D1 | Attention dilution |
| 21 | CI/CD | B | D5 | Batch API selection |
| 22 | CI/CD | B | D5 | Configuration hierarchy |
| 23 | CI/CD | B | D5 | Incremental review |
| 24 | Extraction | B | D2 | Tool use for extraction |
| 25 | Extraction | C | D2 | Forced tool_choice |
| 26 | Extraction | B | D2 | Nullable schema design |
| 27 | Extraction | B | D2 | Few-shot formatting |
| 28 | Extraction | B | D5 | Batch API limitations |
| 29 | Extraction | B | D4 | Self-review limitations |
| 30 | Extraction | B | D4 | Stratified evaluation |

---

### Key Concepts to Master

- **Agentic Loop Control:** Use the `stop_reason` field (`"tool_use"` vs `"end_turn"`) to determine when Claude wants to invoke tools versus when it has completed its response.

- **Programmatic Enforcement:** For critical business rules (like identity verification before refunds), implement code-level gates rather than relying solely on prompt instructions.

- **Tool Descriptions:** Well-crafted tool descriptions are the primary mechanism for guiding Claude's tool selection. Include clear "use when" and "do not use when" guidance.

- **Context Management:** Maintain persistent case facts blocks to prevent context degradation in long-running conversations. Avoid relying solely on progressive summarization.

- **Orchestrator Pattern:** In multi-agent systems, use a hub-and-spoke architecture with a central coordinator for task decomposition, delegation, and result aggregation.

- **Subagent Isolation:** Provide each subagent only the tools and context relevant to its specific task to prevent unintended tool usage and maintain focus.

- **CI/CD Integration:** Use the `-p` (print) flag with `--output-format json` for non-interactive, structured output in CI pipelines.

- **Attention Dilution:** Combat attention dilution by splitting large reviews into focused per-file passes rather than sending everything in a single prompt.

- **Structured Extraction:** Use `tool_use` with forced `tool_choice` for reliable structured data extraction. Define nullable fields for optional data to prevent fabrication.

- **Batch API Limitations:** The Message Batches API offers cost savings but does not support multi-turn tool calling. Reserve it for single-turn, non-urgent workloads.

- **Evaluation Strategy:** Avoid the aggregate metrics trap by using stratified sampling across document types, layouts, and confidence levels.

- **Independent Verification:** Self-review within the same session is unreliable due to retained reasoning context. Use separate sessions or programmatic validation for true independent verification.
