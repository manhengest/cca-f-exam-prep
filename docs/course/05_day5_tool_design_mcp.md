# Day 5 — Tool Design & MCP Integration

**Exam weight**: Domain 2 is 18%.  
**Today's focus**: Tool descriptions, structured errors, tool distribution, MCP configuration, built-in tools.

---

## Morning Block (0:00–2:00) — Read

### 5.1 Tool Descriptions as Selection Mechanism

**Official source**: https://docs.anthropic.com/en/docs/build-with-claude/tool-use

Tool descriptions are the **primary mechanism** by which LLMs select tools. Minimal descriptions → unreliable selection among similar tools.

```mermaid
flowchart TD
    Q{Agent misrouting<br>between similar tools?}
    Q -->|Yes| FIRST[First step:<br>Expand tool descriptions]
    FIRST --> DESC["Include:<br>1. Purpose<br>2. Input formats + examples<br>3. Output format<br>4. Example queries<br>5. Boundary vs similar tools<br>6. Edge cases"]
    DESC --> FIXED{Fixed?}
    FIXED -->|Yes| DONE([Done])
    FIXED -->|No| SPLIT[Split generic tool into<br>purpose-specific tools]

    ANTI1["❌ Few-shot examples first<br>(adds token overhead,<br>doesn't fix root cause)"]
    ANTI2["❌ Routing classifier<br>(over-engineered,<br>bypasses LLM NLU)"]
    ANTI3["❌ Consolidate tools<br>(valid architecture but<br>not a 'first step')"]

    style FIRST fill:#27ae60,color:#fff
    style ANTI1 fill:#c0392b,color:#fff
    style ANTI2 fill:#c0392b,color:#fff
    style ANTI3 fill:#c0392b,color:#fff
```

**Before/after example**:

```
# BAD — causes misrouting between similar tools
"analyze_content": "Analyzes content"
"analyze_document": "Analyzes documents"

# GOOD — unambiguous selection
"extract_web_results": "Extracts and ranks search results from web pages. 
  Input: URL of a search results page or web page. Returns: structured 
  list of results with title, URL, snippet. Use for web search output. 
  Do NOT use for uploaded PDFs, local files, or database records — use 
  extract_document_data for those."

"extract_document_data": "Extracts structured data from uploaded documents 
  (PDF, DOCX, TXT). Input: document content as string. Returns: extracted 
  fields, tables, and metadata. Do NOT use for URLs or web content."
```

**System prompt keyword sensitivity**: review system prompts for keywords that might create unintended tool associations. "Search for customer data" in a system prompt near a `search_web` tool description may cause misrouting.

**Splitting vs consolidating tools**:
- Split generic tools into purpose-specific ones with defined input/output contracts
- A generic `analyze_document` → `extract_data_points`, `summarise_content`, `verify_claim_against_source`
- Consolidation is rarely the right answer as a "first step" — description improvement is always lower effort

---

### 5.2 Structured Error Responses

**Official source**: https://docs.anthropic.com/en/docs/build-with-claude/tool-use (error handling section)

```mermaid
flowchart TD
    ERR{errorCategory}
    ERR -->|transient| T["isRetryable: true<br>HTTP 503, timeout<br>→ Subagent retries locally<br>→ Escalate if unresolved"]
    ERR -->|validation| V["isRetryable: false<br>Invalid input format<br>→ Fix input, retry differently"]
    ERR -->|permission| P["isRetryable: false<br>Policy violation OR<br>Unauthorised access<br>→ Escalate to human"]

    ANTI["❌ ANTI-PATTERN<br>'Operation failed'<br>'Search unavailable'<br>Coordinator cannot recover"]

    style T fill:#e67e22,color:#fff
    style V fill:#8e44ad,color:#fff
    style P fill:#c0392b,color:#fff
    style ANTI fill:#7f8c8d,color:#fff
```

MCP tools communicate failure via the `isError` flag pattern:

```json
{
  "isError": true,
  "errorCategory": "transient",
  "isRetryable": true,
  "description": "Order lookup service returned HTTP 503. Retry after 2 seconds.",
  "attemptedQuery": "order_id: ORD-9921",
  "partialResults": null
}
```

#### Error categories — know all four

| Category | `isRetryable` | Example | Agent action |
|---|---|---|---|
| **transient** | true | HTTP 503, timeout | Retry with backoff |
| **validation** | false | Invalid input format | Fix input, retry differently |
| **business** | false | Policy violation (refund > threshold) | Communicate to user, escalate |
| **permission** | false | Unauthorised access | Escalate, do not retry |

**Generic errors prevent recovery**: `"Operation failed"` or `"Search unavailable"` without category/retryable fields forces the coordinator to guess. The coordinator cannot make intelligent recovery decisions.

**Access failure vs valid empty result**: these must be distinguished in error responses:
- Access failure (HTTP 503) → coordinator should decide on retry
- Empty result (query succeeded, no matching records) → coordinator should report "no results found," not treat as error

**Local recovery before escalation**: subagents should implement their own retry logic for transient failures. Only propagate to the coordinator errors they cannot resolve locally — and include what was attempted plus partial results.

---

### 5.3 Tool Distribution Across Agents

**Official source**: https://docs.anthropic.com/en/docs/claude-code/sdk (multi-agent tool design)

```mermaid
flowchart TD
    subgraph COORD["Coordinator<br>(Task tool only)"]
        T0[Task]
    end
    subgraph SEARCH["Web Search Agent<br>4–5 tools max"]
        T1[search_web]
        T2[fetch_url]
        T3[extract_links]
        T4[parse_results]
    end
    subgraph DOCS["Doc Analysis Agent<br>4–5 tools max"]
        T5[read_pdf]
        T6[extract_tables]
        T7[extract_citations]
        T8[summarise_document]
    end
    subgraph SYNTH["Synthesis Agent<br>4–5 tools max"]
        T9[synthesise_findings]
        T10[identify_contradictions]
        T11[verify_fact<br>⚠️ scoped cross-role]
        T12[format_report]
    end

    COORD --> SEARCH
    COORD --> DOCS
    COORD --> SYNTH

    ANTI["❌ 18 tools on one agent<br>Degrades selection reliability<br>Agent misuses out-of-role tools"]
    style ANTI fill:#c0392b,color:#fff
    style COORD fill:#7f8c8d,color:#fff
    style SEARCH fill:#2980b9,color:#fff
    style DOCS fill:#27ae60,color:#fff
    style SYNTH fill:#8e44ad,color:#fff
```

**Core principle**: each agent gets only the tools needed for its role.

**18 tools per agent degrades selection accuracy** — the model must reason across more options, increasing the probability of misselection. Target 4–5 tools per agent.

**Scoped cross-role tools**: for high-frequency cross-role needs (e.g., synthesis agent needs fact-checking), provide a constrained version:
```
synthesis_agent tools:
  - synthesise_findings     (primary)
  - verify_fact             (scoped: validates single claims only)
  
# NOT:
  - full web_search tools (would cause synthesis agent to start doing searches)
```

**Replacing generic tools with constrained alternatives**:
- Generic `fetch_url` → `load_document` (validates document URLs, rejects web search URLs)
- This prevents a documentation agent from accidentally browsing the web

---

### 5.4 MCP Server Configuration

**Official source**: https://docs.anthropic.com/en/docs/claude-code/mcp

```mermaid
flowchart LR
    subgraph Repo[".mcp.json  (project-scoped)"]
        direction TB
        S1[GitHub MCP Server<br>${GITHUB_TOKEN}]
        S2[Internal Jira<br>${JIRA_API_KEY}]
    end
    subgraph Home["~/.claude.json  (user-scoped)"]
        direction TB
        S3[Personal experimental<br>server]
    end

    Repo -->|version-controlled<br>shared with team| ALL[All developers<br>see these tools]
    Home -->|local only<br>not shared| ME[Only this developer<br>sees this tool]

    note1["✅ Both available simultaneously<br>at connection time"]

    style Repo fill:#27ae60,color:#fff
    style Home fill:#2980b9,color:#fff
```

| Scope | Location | Shared? | Use for |
|---|---|---|---|
| **Project-level** | `.mcp.json` in repo root | Yes (version control) | Team shared tooling (Jira, internal APIs) |
| **User-level** | `~/.claude.json` | No (local only) | Personal or experimental servers |

Both are available simultaneously — tools from all configured MCP servers are discovered at connection time.

**Environment variable expansion** (credentials without committing secrets):
```json
{
  "mcpServers": {
    "github": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-github"],
      "env": {
        "GITHUB_TOKEN": "${GITHUB_TOKEN}"
      }
    }
  }
}
```
`${GITHUB_TOKEN}` is expanded from the environment at runtime — never store tokens in `.mcp.json` directly.

**Community vs custom servers**: use existing community MCP servers for standard integrations (Jira, GitHub, Slack). Reserve custom server development for team-specific internal workflows.

#### MCP Resources

Resources expose **content catalogs** — not executable actions:
- Issue summaries, documentation hierarchies, database schemas
- Available to agents at connection time without requiring exploratory tool calls
- Reduces unnecessary tool calls just to discover what data is available

---

### 5.5 Built-in Tools: Read, Write, Edit, Bash, Grep, Glob

**Official source**: https://docs.anthropic.com/en/docs/claude-code/cli-reference

```mermaid
flowchart TD
    Q{What do you need to do?}

    Q -->|Find files by name/extension| GLOB[Glob<br>e.g. '**/*.test.tsx']
    Q -->|Search file CONTENTS<br>for patterns| GREP[Grep<br>e.g. find all callers of fn]
    Q -->|Load entire file| READ[Read]
    Q -->|Create or replace<br>full file| WRITE[Write]
    Q -->|Targeted change,<br>small edit| EDIT{Edit —<br>unique text match?}
    Q -->|Run shell command| BASH[Bash]

    EDIT -->|Unique text found| EDIT_OK[Edit ✅]
    EDIT -->|Text not unique<br>in file| FALLBACK[Read → Write<br>fallback ✅]

    EXPLORE["Codebase exploration order:<br>1. Grep entry points<br>2. Read to trace imports<br>3. Grep callers of found fns<br>❌ Never Read all files upfront"]

    style GLOB fill:#8e44ad,color:#fff
    style GREP fill:#c0392b,color:#fff
    style READ fill:#2980b9,color:#fff
    style WRITE fill:#27ae60,color:#fff
    style BASH fill:#7f8c8d,color:#fff
    style EXPLORE fill:#e67e22,color:#fff
```
|---|---|---|
| **Grep** | Search file **contents** for patterns | Finding function callers, locating error messages, finding import statements |
| **Glob** | Find files by **name/path patterns** | `**/*.test.tsx`, `src/api/**/*.ts` |
| **Read** | Load full file contents | When you need the entire file |
| **Write** | Create or replace full file | Full file operations |
| **Edit** | Targeted modification using unique text matching | Small, precise changes |
| **Bash** | Execute shell commands | Running tests, build steps |

**Edit fallback**: when Edit fails because the target text is not unique in the file, use **Read → Write** as the reliable fallback.

**Codebase exploration pattern** (exam tests this sequence):
1. `Grep` to find entry points and key function names
2. `Read` to follow imports and trace execution flows
3. `Grep` again to find all callers of discovered functions
Do **not** Read all files upfront — build understanding incrementally.

---

## Afternoon Block (2:00–4:00) — Exercises

### Exercise 1: Tool Description Rewrite

A customer support agent has two tools with these descriptions:
- `get_customer`: "Gets customer information"
- `lookup_order`: "Gets order information"

Both accept similar identifiers. Production logs show `get_customer` is called when order numbers are provided.

Rewrite both descriptions to eliminate misrouting. Include: purpose, accepted inputs with examples, what each returns, and explicit boundary.

---

### Exercise 2: Error Response Design

Design structured error responses for these failure scenarios in a customer support MCP tool:

1. `get_customer` call times out after 5 seconds
2. `process_refund` called with order ID that doesn't exist
3. `process_refund` called for an amount of €750 (policy limit is €500)
4. `get_customer` called by an agent role that lacks permission to read PII

For each: specify `errorCategory`, `isRetryable`, `description`, and what the coordinator should do.

---

### Exercise 3: Tool Distribution Design

A multi-agent research system has:
- Coordinator agent
- Web search agent
- Document analysis agent
- Synthesis agent

A pool of 16 tools is available:
- Web: `search_web`, `fetch_url`, `extract_links`, `parse_search_results`
- Documents: `read_pdf`, `extract_tables`, `extract_citations`, `summarise_document`
- Synthesis: `synthesise_findings`, `identify_contradictions`, `generate_outline`, `format_report`
- Shared: `verify_fact`, `normalise_date`, `resolve_citation`, `check_recency`

Assign tools to agents. No agent should have more than 6 tools. Justify exclusions.

---

### Exercise 4: MCP Configuration

Write a `.mcp.json` configuration for a team's shared development environment that includes:
- A GitHub MCP server using a `GITHUB_TOKEN` environment variable
- An internal Jira server at `https://mcp.internal.company.com` using a `JIRA_API_KEY`

Then describe separately what you would put in `~/.claude.json` for a personal experimental server.

---

### Exercise 5: Built-in Tool Selection

For each task, select the correct built-in tool:

1. Find all files that end in `.test.ts` in the repository
2. Find all places in the codebase where `UserService.authenticate()` is called
3. Replace a 3-line function implementation in a 500-line file
4. Add a new file `src/utils/validators.ts` with 80 lines of content
5. Load the full content of `package.json` to check dependencies
6. Find all files importing from `'../services/auth'`

Answers: 1→Glob, 2→Grep, 3→Edit (or Read+Write if text not unique), 4→Write, 5→Read, 6→Grep

---

## Related Resources

- [Flashcards — Domain 2](web/flashcards.html?domain=d2)
- [Practice — Domain 2](web/practice.html?domain=2)
- [Practice — Scenario S1](web/practice.html?scenario=S1) · [S4](web/practice.html?scenario=S4)
- [Dashboard — Day 5 progress](web/index.html)

## Day 5 Summary Checklist

- [ ] Name the 5 components a good tool description must include
- [ ] What are the 4 error categories and their `isRetryable` values?
- [ ] What is the difference between an access failure and a valid empty result?
- [ ] What is the optimal number of tools per agent?
- [ ] What is the difference between project-level and user-level MCP scoping?
- [ ] How do you pass credentials in `.mcp.json` without committing secrets?
- [ ] What are MCP Resources and when do you use them?
- [ ] What is the fallback when Edit fails due to non-unique text?
- [ ] What is the correct tool selection sequence for codebase exploration?
