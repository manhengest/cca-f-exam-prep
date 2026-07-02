# Anthropic Architecture Exam - Domain 2: Tool Design & MCP Integration

---

## Section 2: Tool Design & MCP Integration (18% of Exam)

---

### Question 1 of 10

**Scenario:** Tool Selection Accuracy

A team has deployed an agent with 12 tools, but the agent consistently fails to select the correct tool for customer address updates. Instead, it calls a general `update_record` tool. The team is considering three fixes: adding few-shot examples showing the correct tool, building a routing classifier that pre-selects the tool, or expanding the description of the `update_customer_address` tool to be more explicit about when it should be used.

What is the recommended first step to improve tool selection accuracy?

- **A.** Add few-shot examples in the system prompt demonstrating when to use `update_customer_address`
- **B.** Build a routing classifier that examines the user's request and pre-selects the appropriate tool
- **C.** Expand the tool description for `update_customer_address` to clearly specify its purpose, triggers, and when it should be preferred over `update_record`
- **D.** Add a system prompt keyword that forces the model to always prefer specific tools over generic ones

<details>
<summary>Correct Answer</summary>

**C** — Expand the tool description for `update_customer_address` to clearly specify its purpose, triggers, and when it should be preferred over `update_record`.

Tool descriptions are the primary mechanism by which Claude selects tools. When the model fails to select the right tool, the first intervention should be improving the tool description to be more explicit about the tool's purpose and when to use it. Option A is premature — few-shot examples should not be the first fix when the fundamental description is unclear. Option B introduces unnecessary complexity; a classifier adds a component that must be maintained and can itself make errors. Option D is incorrect because system prompt keywords do not override tool descriptions for selection purposes — descriptions remain the primary selection signal.

</details>

---

### Question 2 of 10

**Scenario:** Tool Splitting for Clarity

An agent has a tool called `process` that handles three different operations: creating orders, updating orders, and cancelling orders. The team notices the model frequently calls `process` with incorrect parameters because it confuses the different operation modes. A developer proposes adding a detailed few-shot example for each operation mode to the system prompt.

What is a more effective structural solution than few-shot examples for this tool confusion problem?

- **A.** Add a routing classifier that determines the operation type before calling `process`
- **B.** Split `process` into three separate tools — `create_order`, `update_order`, and `cancel_order` — with clear, specific descriptions for each
- **C.** Rename `process` to `order_management` and add few-shot examples
- **D.** Add system prompt keywords that map user intent phrases to specific parameter configurations

<details>
<summary>Correct Answer</summary>

**B** — Split `process` into three separate tools — `create_order`, `update_order`, and `cancel_order` — with clear, specific descriptions for each.

Tool splitting is the correct structural solution. By breaking a multi-purpose tool into focused single-purpose tools with specific names and descriptions, the model can select the right tool based on its description rather than having to determine the correct operation mode within a generic tool. Option A adds unnecessary infrastructure when the tool design itself is the problem. Option C merely renames the tool and relies on few-shot examples, which do not address the structural confusion. Option D is incorrect because system prompt keywords do not override tool descriptions as the primary selection mechanism, and mapping intent phrases is fragile.

</details>

---

### Question 3 of 10

**Scenario:** Error Handling with isError Flag

An agent calls an external inventory API, and the API returns an HTTP 503 Service Unavailable error. The tool implementation catches this error and returns a message to Claude saying "Could not retrieve inventory data." without setting the `isError` flag. Claude then tells the user "The product is not available in inventory" based on the lack of data.

What is the fundamental error handling mistake in this implementation?

- **A.** The tool should have retried automatically three times before returning any result
- **B.** The tool failed to set the `isError` flag, causing Claude to interpret the failure message as a valid result; an HTTP 503 is a transient error and should be flagged with `isError` so Claude knows the operation failed and can retry
- **C.** The tool should have returned an empty JSON object instead of a text message
- **D.** The tool should have thrown an exception to halt the agent loop entirely

<details>
<summary>Correct Answer</summary>

**B** — The tool failed to set the `isError` flag, causing Claude to interpret the failure message as a valid result; an HTTP 503 is a transient error and should be flagged with `isError` so Claude knows the operation failed and can retry.

The `isError` flag is critical for telling Claude that a tool call failed versus returned a valid result. Without it, Claude interprets "Could not retrieve inventory data" as actual content and draws incorrect conclusions. An HTTP 503 is a transient error (the service is temporarily unavailable) and is retryable — marking it with `isError` tells Claude the call failed and it can retry. Option A is wrong because automatic retries should be a policy decision, not hard-coded; the key issue is the missing error signal. Option C is wrong because an empty object would be even more ambiguous without the error flag. Option D is wrong because halting the loop is excessive for a transient error that may succeed on retry.

</details>

---

### Question 4 of 10

**Scenario:** Business Rule Error Classification

An agent attempts to transfer funds from a customer's account, but the account has been frozen due to a fraud investigation. The tool returns an error with the `isError` flag set and the message "Account frozen — fraud investigation in progress." The agent's retry logic automatically attempts the transfer three more times.

Why is the automatic retry behaviour incorrect for this error, and what category does this error belong to?

- **A.** It is a transient error, but the retry interval is too short — adding exponential backoff would fix it
- **B.** It is a validation error — the agent should fix the input parameters and retry with a different account
- **C.** It is a business rule error — the account is legitimately frozen and retrying will never succeed; the agent should report the status to the user without retrying
- **D.** It is a permission error — the agent needs elevated credentials and should request them before retrying

<details>
<summary>Correct Answer</summary>

**C** — It is a business rule error — the account is legitimately frozen and retrying will never succeed; the agent should report the status to the user without retrying.

A frozen account due to fraud investigation is a business rule error. The system is working correctly — the freeze is intentional. Retrying will never succeed because the condition is not transient and cannot be fixed by changing parameters. The correct response is to inform the user of the status. Option A is wrong because this is not transient — the freeze will not resolve itself in seconds or minutes. Option B is wrong because this is not a validation issue with the input; the account itself is the problem, and using a "different account" misunderstands the business context. Option D is wrong because this is not a permissions issue — no amount of credential escalation should override a fraud freeze.

</details>

---

### Question 5 of 10

**Scenario:** Tool Set Size Optimization

An agent is deployed with 18 tools covering every possible operation in a customer service workflow. During testing, the team observes that tool selection accuracy has dropped significantly — the agent frequently selects incorrect tools or calls tools with wrong parameters. A developer suggests this is because the model needs more examples in the system prompt.

What is the most likely root cause of the degraded tool selection, and what is the correct fix?

- **A.** The system prompt needs more few-shot examples for each tool to improve selection accuracy
- **B.** The model needs to be fine-tuned on the specific tool set to improve accuracy
- **C.** Having 18 tools degrades selection accuracy — the optimal range is 4-5 tools; the team should consolidate, remove, or scope tools to reduce the active set
- **D.** The `tool_choice` parameter should be set to "any" to force the model to always select a tool

<details>
<summary>Correct Answer</summary>

**C** — Having 18 tools degrades selection accuracy — the optimal range is 4-5 tools; the team should consolidate, remove, or scope tools to reduce the active set.

Research shows that 4-5 tools is the optimal range for reliable tool selection; at 18 tools, selection accuracy degrades significantly. The fix is to reduce the active tool set by consolidating overlapping tools, removing rarely used ones, or scoping tools to specific roles so each agent only sees a relevant subset. Option A does not address the root cause — more examples cannot compensate for an overwhelming number of options. Option B is unnecessary and expensive when the architectural issue is tool count. Option D forces tool use on every turn but does nothing to improve which tool is selected — it would just ensure the agent always picks something, potentially the wrong thing.

</details>

---

### Question 6 of 10

**Scenario:** Cross-Role Tool Access

An agent serves two roles: a "reader" role that only looks up information, and a "writer" role that can modify records. The current implementation gives both roles access to all 12 tools. A developer wants to restrict the reader role to read-only tools, but one tool — `get_record_with_edit_history` — is needed by both roles.

What is the best approach to managing tool access across these two roles?

- **A.** Create two completely separate tool sets with no overlap, duplicating `get_record_with_edit_history` under different names for each role
- **B.** Use `tool_choice` set to "auto" for the reader role and "any" for the writer role to control behaviour
- **C.** Scope tools cross-role where needed — both roles can access `get_record_with_edit_history`, while the reader role is restricted to read-only tools and the writer role gets the full set, replacing any generic tools with constrained versions
- **D.** Give both roles all 12 tools but add a system prompt instruction telling the reader role not to use write tools

<details>
<summary>Correct Answer</summary>

**C** — Scope tools cross-role where needed — both roles can access `get_record_with_edit_history`, while the reader role is restricted to read-only tools and the writer role gets the full set, replacing any generic tools with constrained versions.

Scoped cross-role tools are the correct approach. Tools that are legitimately needed by multiple roles should be shared, while each role's active tool set is restricted to what it needs. Generic tools should be replaced with constrained versions that limit their scope. Option A unnecessarily duplicates tools and creates maintenance burden. Option B misunderstands `tool_choice` — "auto" means the model decides whether to use a tool, "any" means it must use one; neither controls which tools are available. Option D relies on prompt-based enforcement, which is probabilistic and could allow the reader role to call write tools.

</details>

---

### Question 7 of 10

**Scenario:** MCP Server Credential Configuration

A team is setting up MCP servers for their Claude Code project. They need to configure a database server that requires a connection string containing credentials. The project is shared across a team of five developers, each with their own database credentials. One developer proposes putting the connection string directly in the project's `.mcp.json` file.

What is the correct approach for configuring MCP server credentials in a shared project?

- **A.** Store the connection string directly in `.mcp.json` since it is a project configuration file
- **B.** Store the credentials in each developer's `~/.claude.json` personal configuration so they are not shared, using `${VARIABLE}` syntax in `.mcp.json` to reference environment variables for credentials
- **C.** Create a separate `.mcp-secrets.json` file and add it to `.gitignore`
- **D.** Encode the credentials in Base64 in `.mcp.json` so they are not in plain text

<details>
<summary>Correct Answer</summary>

**B** — Store the credentials in each developer's `~/.claude.json` personal configuration so they are not shared, using `${VARIABLE}` syntax in `.mcp.json` to reference environment variables for credentials.

`.mcp.json` is a project-level configuration file shared via git, so credentials must never be placed directly in it. The correct approach is to use `${VARIABLE}` syntax in `.mcp.json` to reference environment variables, with each developer's actual credentials stored in their personal `~/.claude.json` or system environment variables. Option A would commit credentials to version control, exposing them to anyone with repository access. Option C introduces a non-standard file that tooling does not recognise. Option D is security theatre — Base64 is encoding, not encryption, and the credentials would still be committed to the repository.

</details>

---

### Question 8 of 10

**Scenario:** MCP Server Selection Strategy

A team is evaluating whether to build a custom MCP server for connecting Claude Code to their Jira instance, or to use an existing community MCP server. Their requirements are standard: read issues, create issues, update status, and add comments. A developer argues they should build a custom server to ensure quality and security.

What is the recommended approach for integrating with Jira via MCP?

- **A.** Always build custom MCP servers for enterprise tools to maintain full control over security
- **B.** Use a community MCP server first since the requirements are standard; only build custom if the community server does not meet specific needs
- **C.** Build a thin wrapper around the community server to add a security layer
- **D.** Use MCP resources instead of an MCP server for read-only access, and build a custom server only for write operations

<details>
<summary>Correct Answer</summary>

**B** — Use a community MCP server first since the requirements are standard; only build custom if the community server does not meet specific needs.

The recommended approach is to evaluate community servers first when requirements are standard. Community MCP servers for popular tools like Jira are maintained, tested, and cover common operations. Building custom adds development and maintenance burden that is only justified when community options do not meet specific needs. Option A is overly cautious for standard integrations and wastes development resources. Option C adds unnecessary complexity — if the community server is suitable, a wrapper is redundant. Option D artificially splits the integration based on operation type, which is not how MCP resources are intended to be used.

</details>

---

### Question 9 of 10

**Scenario:** Investigation Workflow Tool Selection

A developer is using Claude Code to investigate a bug in a large codebase. They need to find all files that contain a specific error message string, then read the relevant files, and then search within those files for the function that generates the error. The developer is unsure which tool to use for each step.

What is the correct tool sequence for this investigation workflow?

- **A.** Use Read on every file in the project to build a complete understanding, then search manually through the content
- **B.** Use Glob to find all files matching a name pattern, then Read every matching file completely
- **C.** Use Grep to search file contents for the error message string, then Read the relevant files, then Grep within those files for the function definition — an incremental understanding approach
- **D.** Use Glob to search for the error message string in file contents, then use Edit to mark the relevant sections

<details>
<summary>Correct Answer</summary>

**C** — Use Grep to search file contents for the error message string, then Read the relevant files, then Grep within those files for the function definition — an incremental understanding approach.

The correct approach follows incremental understanding: Grep searches file contents (the error message string), Read examines the relevant files, and then Grep again narrows down to the specific function. This is the Grep, Read, Grep pattern — never loading everything upfront. Option A is fundamentally wrong because reading all files upfront is wasteful and overwhelming; incremental understanding means progressively narrowing the search. Option B confuses Glob with content search — Glob finds files by path/name patterns, not by content. Option D is wrong because Glob searches file paths, not file contents, and Edit is for modifying files, not marking them.

</details>

---

### Question 10 of 10

**Scenario:** Targeted File Modifications

A developer needs to make a small change to a configuration file — replacing a single value on one line. They are considering whether to use the Edit tool or to Read the full file and then Write the entire file back with the change.

What is the recommended approach for making small, targeted changes to existing files?

- **A.** Read the file first, then Write the entire file back with the modification to ensure nothing is missed
- **B.** Use Edit first for targeted changes; fall back to Read followed by Write only when Edit cannot express the needed change
- **C.** Always use Write for any file modification to ensure the file is completely rewritten and consistent
- **D.** Use Grep to find the line, then use Write to replace only that line

<details>
<summary>Correct Answer</summary>

**B** — Use Edit first for targeted changes; fall back to Read followed by Write only when Edit cannot express the needed change.

Edit is the preferred tool for targeted modifications because it only sends the diff, reducing the risk of accidentally overwriting unrelated content and clearly expressing the intent of the change. Read followed by Write is the fallback for cases where Edit cannot handle the change (such as complex multi-section rewrites). Option A is unnecessarily risky for a small change — rewriting the entire file increases the chance of introducing errors. Option C is even more aggressive and ignores the benefit of targeted edits. Option D misuses Write — it cannot replace a single line without rewriting the file, and this approach bypasses the purpose-built Edit tool.

</details>

---
