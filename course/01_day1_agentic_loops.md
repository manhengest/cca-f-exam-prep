# Day 1 — Agentic Architecture: Loops, Decomposition, Enforcement

**Exam weight**: Domain 1 is 27% — the single largest domain.  
**Today's focus**: Agentic loop lifecycle, task decomposition, programmatic enforcement, hooks.

---

## Morning Block (0:00–2:00) — Read

### 1.1 Agentic Loop Lifecycle

**Official source**: https://docs.anthropic.com/en/docs/claude-code/sdk

The agentic loop has one control variable: `stop_reason`.

```mermaid
flowchart TD
    A([Send Request to Claude]) --> B{Inspect stop_reason}
    B -->|"tool_use"| C[Execute Requested Tool]
    C --> D[Append tool_result to History]
    D --> A
    B -->|"end_turn"| E([Present Final Response])

    style B fill:#c0392b,color:#fff
    style E fill:#27ae60,color:#fff
```

**What the exam tests**:

- The loop continues **only** when `stop_reason === "tool_use"`.
- Tool results must be **appended to conversation history** so the model reasons about what happened.
- The model decides which tool to call next based on context — this is model-driven, not a pre-configured sequence.

**Anti-patterns (all appear as wrong answers)**:
- Parsing assistant message text for phrases like "task complete" to decide termination ❌
- Setting an arbitrary max-iterations cap as the primary stop condition ❌
- Checking whether the response contains text content as a completion indicator ❌

**Read in the SDK docs**: the section on agentic loop control flow and `stop_reason` handling.

---

### 1.2 Task Decomposition Strategies

**Official source**: https://docs.anthropic.com/en/docs/claude-code/sdk (task decomposition section)

```mermaid
flowchart LR
    subgraph PC["Prompt Chaining — Predictable tasks"]
        direction LR
        F1[Analyse File 1] --> F2[Analyse File 2] --> FN[Cross-file Integration Pass]
    end
    subgraph DD["Dynamic Decomposition — Open-ended tasks"]
        direction LR
        S1[Map codebase structure] --> S2{Findings<br>drive next step}
        S2 --> S3a[High-impact area A]
        S2 --> S3b[High-impact area B]
        S3a --> S4[Prioritised plan]
        S3b --> S4
    end
```

| Pattern | Use when | Mechanism |
|---|---|---|
| **Prompt chaining** | Predictable multi-step, fixed order | Break into sequential passes (per-file → cross-file integration) |
| **Dynamic decomposition** | Open-ended investigation, findings drive next step | Generate subtasks based on intermediate results |

**Key distinction the exam draws**: A coordinator that decomposes "impact of AI on creative industries" into only visual arts subtasks (digital art, graphic design, photography) has made a **decomposition error** — not a search agent failure, not a synthesis agent failure.

---

### 1.3 Programmatic Enforcement vs Prompt Instructions

**Official source**: https://docs.anthropic.com/en/docs/claude-code/hooks

```mermaid
flowchart TD
    Q{Is this a critical<br>business rule?}
    Q -->|Yes — financial consequence<br>if violated| H[Use Hook<br>100% deterministic]
    Q -->|No — style/preference| P[Use Prompt Instruction<br>~70% compliance]

    H --> H1[PostToolUse: normalize data formats]
    H --> H2[Pre-execution: block refunds above threshold]
    P --> P1[Tone preferences]
    P --> P2[Summary format preferences]

    style H fill:#27ae60,color:#fff
    style P fill:#7f8c8d,color:#fff
```

| Approach | Compliance guarantee | Use when |
|---|---|---|
| Prompt instruction | ~70% probabilistic | Style preferences, soft guidelines |
| Lifecycle hooks | 100% deterministic | Business rules, financial operations, policy enforcement |

**Hooks in scope for the exam**:

- **PostToolUse**: intercepts tool results for transformation before the model processes them (e.g., normalising Unix timestamps and ISO 8601 from different MCP tools into a uniform format)
- **Tool call interception (pre-execution)**: blocks policy-violating calls (e.g., refunds > $500) and redirects to escalation

**The exam question pattern**: "Production data shows that in 12% of cases, the agent skips the required step. What's the fix?" → Programmatic prerequisite / hook, not an improved system prompt or few-shot examples.

---

### 1.4 Multi-Step Workflow Enforcement

When a specific tool sequence is required for critical business logic:

- Implement **programmatic prerequisites** that block downstream tool calls until upstream steps complete.
- Example: block `process_refund` and `lookup_order` until `get_customer` has returned a verified customer ID.
- This is not achievable reliably with prompt instructions alone.

Structured handoff pattern (for escalation to humans):
```
{
  customer_id,
  root_cause,
  amount,
  recommended_action,
  conversation_summary
}
```
Human agents do not have access to the conversation transcript — the handoff summary is their only context.

---

## Afternoon Block (2:00–4:00) — Exercises

### Exercise 1: Agentic Loop

Write pseudocode for a correct agentic loop that:
1. Sends a request to Claude
2. Inspects `stop_reason`
3. Executes the tool if needed
4. Appends the result correctly
5. Terminates cleanly

Check your answer: loop control must be on `stop_reason === "tool_use"` only. No text parsing, no iteration counters as primary stop.

---

### Exercise 2: Decomposition Diagnosis

A coordinator is given the task "research renewable energy trends globally." It creates three subtasks: "solar in Germany," "solar in Spain," "solar in Italy." The final report omits wind, hydro, and all non-European regions.

**Question**: What is the root cause?

A) The synthesis agent lacks coverage-gap detection instructions  
B) The web search agents issued overly narrow queries  
C) The coordinator's task decomposition is too narrow  
D) Document analysis filtered out non-solar sources

Write out why C is correct and why A, B, D are distractors.

---

### Exercise 3: Hook vs Prompt Decision

For each rule below, decide: **hook** or **prompt instruction**?

1. Agent must always call `verify_identity` before `process_payment` — financial consequence if skipped
2. Agent should prefer formal tone in responses
3. Agent must never issue a refund above €1000 without human escalation
4. Agent should summarise its findings before asking for confirmation

Correct answers: 1 → hook, 2 → prompt, 3 → hook, 4 → prompt

---

### Exercise 4: Structured Handoff

Write a structured handoff object for this scenario: a customer has disputed a charge of €89.99 on their account (ID: CX-4421). The agent verified the charge is valid but the customer is insisting on escalation.

Your object must contain all fields a human agent would need without access to the conversation.

---

## Related Resources

- [Flashcards — Domain 1](web/flashcards.html?domain=d1)
- [Practice — Domain 1](web/practice.html?domain=1)
- [Practice — Scenario S1](web/practice.html?scenario=S1) · [S3](web/practice.html?scenario=S3) · [S4](web/practice.html?scenario=S4)
- [Dashboard — Day 1 progress](web/index.html)

## Day 1 Summary Checklist

Before moving to Day 2, confirm you can answer without notes:

- [ ] What are the two `stop_reason` values the agentic loop uses?
- [ ] Name 3 anti-patterns for loop termination
- [ ] What is the difference between prompt chaining and dynamic decomposition?
- [ ] When must you use a hook instead of a prompt instruction?
- [ ] What does a PostToolUse hook do?
- [ ] What must a structured escalation handoff contain?
