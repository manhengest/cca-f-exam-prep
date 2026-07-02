# Day 2 — Multi-Agent Orchestration, Subagent Context, Session Management

**Exam weight**: Still Domain 1 (27%) — these task statements complete it.  
**Today's focus**: Coordinator-subagent patterns, context passing, parallel execution, fork/resume.

---

## Morning Block (0:00–2:00) — Read

### 2.1 Hub-and-Spoke Architecture

**Official source**: https://docs.anthropic.com/en/docs/claude-code/sdk

```mermaid
flowchart TD
    C([COORDINATOR<br>hub]) --> A[Web Search<br>Subagent]
    C --> B[Doc Analysis<br>Subagent]
    C --> D[Synthesis<br>Subagent]
    A -->|findings| C
    B -->|findings| C
    D -->|report| C
    C -->|error handling<br>result aggregation| OUT([Final Output])

    style C fill:#c0392b,color:#fff
    style OUT fill:#27ae60,color:#fff
```

**Rules the exam enforces**:
- All inter-subagent communication routes **through the coordinator** — subagents do not talk to each other directly
- The coordinator handles error routing, result aggregation, and deciding which subagents to invoke
- Subagents receive **only what the coordinator explicitly gives them**

---

### 2.2 Subagent Spawning: The Task Tool

**Official source**: https://docs.anthropic.com/en/docs/claude-code/sdk (Task tool section)

Critical mechanics:
- The coordinator's `allowedTools` **must include `"Task"`** to spawn subagents
- Subagents are defined via `AgentDefinition`: description, system prompt, tool restrictions
- **Subagents do not inherit parent context** — findings from prior agents must be included explicitly in the subagent's prompt

**Passing context correctly**:
```
# WRONG
spawn synthesis_agent with: "synthesise the research findings"

# CORRECT
spawn synthesis_agent with: """
Synthesise the following findings:

WEB SEARCH RESULTS:
[full structured output from web_search_agent]

DOCUMENT ANALYSIS:
[full structured output from doc_analysis_agent]

Preserve source attribution (URL, document name, page) for each claim.
"""
```

**Structured metadata separation**: separate content from provenance:
```json
{
  "claim": "...",
  "evidence": "...",
  "source_url": "...",
  "document_name": "...",
  "publication_date": "2024-11-01"
}
```

---

### 2.3 Parallel Subagent Execution

**Official source**: https://docs.anthropic.com/en/docs/claude-code/sdk

```mermaid
sequenceDiagram
    participant C as Coordinator
    participant A as Subagent EU
    participant B as Subagent APAC

    Note over C: ✅ CORRECT — Single response, two Task calls
    C->>A: Task("search EU markets")
    C->>B: Task("search APAC markets")
    A-->>C: findings
    B-->>C: findings

    Note over C: ❌ WRONG — Sequential turns
    C->>A: Task("search EU markets")  [turn N]
    A-->>C: findings
    C->>B: Task("search APAC markets")  [turn N+1]
    B-->>C: findings
```

This is a frequent exam trick — "parallel subagent execution" is always achieved within one coordinator turn, not across turns.

---

### 2.4 Iterative Refinement Loops

The coordinator evaluates synthesis output for coverage gaps and re-delegates:

```mermaid
flowchart TD
    C([Coordinator]) --> SPAWN["Spawn search +<br>analysis subagents"]
    SPAWN --> RECV[Receive findings]
    RECV --> EVAL{Coverage<br>sufficient?}
    EVAL -->|Yes| SYNTH[Invoke synthesis<br>subagent]
    SYNTH --> OUT([Final report])
    EVAL -->|Gaps found| REDELEGATE["Re-delegate to search<br>with targeted queries<br>e.g. 'find music industry<br>AI impact sources'"]
    REDELEGATE --> RECV

    GOAL["Coordinator prompt style:<br>✅ Research goals + quality criteria<br>❌ Step-by-step procedural instructions<br><br>Goal-oriented → subagent adaptability<br>Procedural → rigid, misses tangential sources"]

    style C fill:#c0392b,color:#fff
    style OUT fill:#27ae60,color:#fff
    style GOAL fill:#2980b9,color:#fff
```

---

### 2.5 Session Management: Resume vs Fork vs Fresh

**Official source**: https://docs.anthropic.com/en/docs/claude-code/cli-reference

```mermaid
flowchart TD
    Q1{Prior session exists?}
    Q1 -->|No| NS([New session])
    Q1 -->|Yes| Q2{Are prior<br>tool results stale?}
    Q2 -->|Yes — code changed<br>data updated| FR[Fresh start +<br>injected summary]
    Q2 -->|No — context mostly valid| Q3{Exploring<br>divergent approaches?}
    Q3 -->|Yes — A/B comparison| FK[fork_session]
    Q3 -->|No — continuing same work| R["--resume <session-name>"]

    style FR fill:#e67e22,color:#fff
    style FK fill:#8e44ad,color:#fff
    style R fill:#27ae60,color:#fff
```

| Mechanism | Command | Use case |
|---|---|---|
| Named session resumption | `--resume <session-name>` | Continue a specific prior session when prior context is mostly valid |
| Fork | `fork_session` | Create independent branches from a shared analysis baseline to explore divergent approaches |
| Fresh start with injected summary | new session + structured summary in prompt | Prior tool results are stale (code has changed, data has been updated) |

**Decision rule the exam tests**:
- Resume → prior context is valid
- Fresh + summary injection → tool results are stale (more reliable than resuming with stale data)
- Fork → comparing two parallel approaches from the same baseline

When resuming after file changes: **tell the agent explicitly which files changed** for targeted re-analysis, rather than requiring full re-exploration.

The **Explore subagent** is a built-in for isolating verbose discovery output — it runs exploration and returns a summary, preventing context window exhaustion in the main session.

---

### 2.6 Context Degradation and Scratchpad Files

**Official source**: https://docs.anthropic.com/en/docs/claude-code/sdk

In extended sessions, models begin giving inconsistent answers and referencing "typical patterns" rather than specific classes discovered earlier. Mitigations:

- **Scratchpad files**: agents maintain files recording key findings, referenced on subsequent questions
- **Subagent delegation**: isolate verbose exploration into subagents, main agent preserves high-level coordination
- **Summarise before spawning**: inject phase summaries into subagent initial context
- **Structured state exports (manifests)**: crash recovery — each agent exports state to a known location, coordinator loads manifest on resume
- **`/compact`**: command to reduce context usage during extended exploration

---

## Afternoon Block (2:00–4:00) — Exercises

### Exercise 1: Context Passing

A synthesis subagent produces reports that omit source attribution, making citations unverifiable. The web search subagent correctly returns URLs and publication dates in its output.

**Question**: What is the fix?

A) Add citation requirements to the synthesis agent's system prompt  
B) Include the web search agent's full structured output (claims + URLs + dates) directly in the synthesis subagent's prompt  
C) Have the web search agent send results directly to the synthesis agent  
D) Implement a PostToolUse hook that appends citations to synthesis output

Write why B is correct. Why is A insufficient alone? Why is C an architecture violation?

---

### Exercise 2: Parallel vs Sequential

Draw the turn structure for:

**Scenario A**: A coordinator that researches EU energy policy and APAC energy policy in parallel.

**Scenario B**: A coordinator that first researches EU, then uses those findings to formulate an APAC query.

Which coordinator response(s) emit Task calls, and how many per turn?

---

### Exercise 3: Session Decision

For each situation, choose: `--resume`, `fork_session`, or fresh start with injected summary.

1. You analysed a codebase yesterday. Today you want to continue the analysis — no files have changed.
2. You want to compare two refactoring approaches (option A: extract services, option B: modularise in place) starting from the same codebase understanding.
3. You analysed a codebase two weeks ago. Since then, 40 files have been modified.
4. You want to explore whether adding Redis caching or a CDN layer better solves a latency problem, starting from a shared architecture review.

Answers: 1 → `--resume`, 2 → `fork_session`, 3 → fresh + summary, 4 → `fork_session`

---

### Exercise 4: Error Propagation Design

The web search subagent times out on query "AI regulation in Southeast Asia 2024." It has partial results for Thailand and Vietnam.

Design the structured error object the subagent should return to the coordinator. It must contain all the information the coordinator needs to make a recovery decision (retry with modified query, proceed with partial results, try alternative source).

---

## Related Resources

- [Flashcards — Domain 1](web/flashcards.html?domain=d1)
- [Practice — Domain 1](web/practice.html?domain=1)
- [Practice — Scenario S1](web/practice.html?scenario=S1) · [S3](web/practice.html?scenario=S3)
- [Dashboard — Day 2 progress](web/index.html)

## Day 2 Summary Checklist

- [ ] What must be in `allowedTools` for a coordinator to spawn subagents?
- [ ] How do you achieve parallel subagent execution? (one response vs multiple turns)
- [ ] What is the difference between `--resume` and `fork_session`?
- [ ] When should you start fresh instead of resuming?
- [ ] What is the Explore subagent and when do you use it?
- [ ] What is a scratchpad file and why does it help?
- [ ] What causes context degradation in long sessions?
