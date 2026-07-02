# Day 4 — Prompt Engineering & Structured Output

**Exam weight**: Domain 4 is 20%.  
**Today's focus**: Explicit criteria, few-shot prompting, tool_use + JSON schemas, validation-retry loops, batch API, multi-pass review.

---

## Morning Block (0:00–2:00) — Read

### 4.1 Explicit Criteria vs Vague Instructions

**Official source**: https://docs.anthropic.com/en/docs/build-with-claude/tool-use

```mermaid
flowchart LR
    subgraph VAGUE["❌ Vague — exam distractors"]
        V1["'Be conservative'"]
        V2["'Only high-confidence findings'"]
        V3["'Check that comments are accurate'"]
    end
    subgraph EXPLICIT["✅ Explicit — exam answers"]
        E1["'Flag a comment ONLY when<br>claimed behaviour directly<br>contradicts actual code'"]
        E2["'Report: bugs, security<br>Skip: minor style, local patterns'"]
        E3["Concrete severity criteria<br>with code examples per level"]
    end

    VAGUE -->|"Still produces<br>high false positive rate"| FIX[Fix: add explicit categorical criteria]
    FIX --> EXPLICIT

    TRUST["False positive cascades:<br>High FP in security findings<br>→ devs distrust logic bug findings too<br>→ Temporarily disable FP category<br>while improving its prompt"]

    style VAGUE fill:#c0392b,color:#fff
    style EXPLICIT fill:#27ae60,color:#fff
    style TRUST fill:#e67e22,color:#fff
```

```
# VAGUE — produces false positives and missed issues
"Flag any comment that looks inaccurate"
"Be conservative when flagging issues"
"Only report high-confidence findings"

# EXPLICIT — produces calibrated, predictable output
"Flag a comment ONLY when the claimed behaviour directly contradicts 
 the actual code. Do not flag comments that are merely incomplete, 
 outdated in style, or could be interpreted multiple ways."
```

**"Be conservative" fails** because it doesn't define what to be conservative about. "Only high-confidence" fails because the model's self-assessed confidence is poorly calibrated.

**False positives destroy trust**: when a review tool flags 40% false positives in security comments but is accurate for logic bugs, developers stop trusting the logic bug findings too. Fix: temporarily disable the high-FP category while improving its prompt.

**Severity criteria**: define with concrete code examples per severity level, not prose descriptions.

---

### 4.2 Few-Shot Prompting

**Official source**: https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/use-examples

```mermaid
flowchart TD
    Q{Why are you adding<br>few-shot examples?}
    Q -->|Output format<br>inconsistent| FMT["2–4 examples showing<br>exact desired format:<br>location, issue, severity, fix"]
    Q -->|Ambiguous case<br>handling| AMB["Show reasoning for<br>why action A was chosen<br>over plausible alternative B"]
    Q -->|Varied document<br>structure| STRUCT["Examples for EACH<br>structure variant:<br>inline citations AND bibliographies"]
    Q -->|High false<br>positive rate| FP["Examples showing both:<br>✅ genuine issue<br>❌ acceptable pattern"]

    WHEN["When to use few-shot:<br>✅ Detailed instructions alone<br>produce inconsistent results<br><br>❌ Not the first fix for<br>tool selection issues<br>(improve descriptions first)"]

    style FMT fill:#27ae60,color:#fff
    style AMB fill:#2980b9,color:#fff
    style STRUCT fill:#8e44ad,color:#fff
    style FP fill:#e67e22,color:#fff
    style WHEN fill:#7f8c8d,color:#fff
```

- Detailed instructions alone produce inconsistent formatting
- The task involves ambiguous-case handling (tool selection, branch-level vs file-level analysis)
- Extraction tasks with varied document structures

**Exam rules for few-shot design**:

| Rule | Detail |
|---|---|
| Quantity | 2–4 examples for ambiguous scenarios |
| Content | Show reasoning for why one option was chosen over plausible alternatives |
| Format demonstration | Show exact desired output structure (location, issue, severity, fix) |
| False positive reduction | Show both acceptable patterns and genuine issues |
| Structure variety | Demonstrate correct handling of inline citations AND bibliographies |

**Few-shot vs more instructions**: when instructions produce inconsistent results, add examples — don't add more instruction prose.

---

### 4.3 Structured Output via Tool Use

**Official source**: https://docs.anthropic.com/en/docs/build-with-claude/tool-use

`tool_use` with JSON schemas is the **most reliable** approach for guaranteed schema-compliant structured output — it eliminates JSON syntax errors. This is the exam's preferred answer for "how to guarantee structured output."

#### `tool_choice` — the three options (all tested)

```mermaid
flowchart LR
    TC{tool_choice}
    TC -->|"auto"| A["Model may return TEXT<br>or call a tool<br>❌ No output guarantee"]
    TC -->|"any"| B["Model MUST call a tool<br>Free choice of which<br>✅ Use when doc type unknown"]
    TC -->|"forced name"| C["Model MUST call this specific tool<br>✅ Use to enforce step order<br>{type: 'tool', name: 'X'}"]

    style A fill:#c0392b,color:#fff
    style B fill:#e67e22,color:#fff
    style C fill:#27ae60,color:#fff
```

| Choice | Info | Details |
|---|---|---|
| `"auto"` | Model may return text OR call a tool | Default; unreliable for guaranteed output |
| `"any"` | Model must call a tool, free choice of which | Multiple schemas; doc type unknown at runtime |
| `{"type": "tool", "name": "extract_metadata"}` | Model must call this specific tool | Force a specific step first (e.g., metadata before enrichment) |

**Critical distinction**: `tool_use` eliminates **syntax** errors (malformed JSON). It does NOT prevent **semantic** errors — line items that don't sum to total, values placed in wrong fields. Semantic validation requires a separate validation layer.

#### Schema design rules

```json
{
  "type": "object",
  "properties": {
    "amount": {
      "type": ["number", "null"],     // nullable — prevents fabrication when absent
      "description": "..."
    },
    "category": {
      "type": "string",
      "enum": ["hardware", "software", "services", "other"],  // extensible enum
      "description": "..."
    },
    "category_detail": {
      "type": ["string", "null"],     // required when category = "other"
      "description": "Specify when category is 'other'"
    }
  },
  "required": ["category"]           // amount is optional — may not exist in source
}
```

**Nullable fields prevent hallucination**: if a field is required and the source doesn't contain the information, the model fabricates a value. Make it nullable instead.

---

### 4.4 Validation-Retry Loops

**Official source**: https://docs.anthropic.com/en/docs/build-with-claude/tool-use

```mermaid
flowchart TD
    E[Extract from document] --> V{Schema<br>validation}
    V -->|Pass| OUT([Auto-process downstream])
    V -->|Fail| Q{Why did<br>it fail?}
    Q -->|Format mismatch<br>Structural error| R[Retry with:<br>doc + failed extraction<br>+ specific errors]
    Q -->|Info absent<br>from source| HR([Route to human review<br>Retry is futile])
    R --> V

    style OUT fill:#27ae60,color:#fff
    style HR fill:#e67e22,color:#fff
    style Q fill:#c0392b,color:#fff
```

```
1. Extract → validate against schema
2. If validation fails:
   - Append: original document + failed extraction + specific errors
   - Retry with: "The previous extraction had these errors: [list]. 
     Please correct them."
3. Retry is effective for: format mismatches, structural errors, wrong field placement
4. Retry is NOT effective for: information simply absent from the source document
```

**Detecting unrectifiable failures**: if the required information exists only in an external document not provided, retries will all fail the same way. Detect this pattern and route to human review instead.

**Semantic validation additions**:
- `calculated_total` alongside `stated_total` → flag discrepancies
- `conflict_detected: boolean` for internally inconsistent source data
- `detected_pattern` field to track which code constructs trigger false-positive findings (enables systematic dismissal analysis)

---

### 4.5 Message Batches API

**Official source**: https://docs.anthropic.com/en/docs/build-with-claude/message-batches

```mermaid
flowchart TD
    W{Does the workflow<br>block on results?}
    W -->|Yes — developers wait<br>before merging| RT[Real-time API<br>⚡ Instant, higher cost]
    W -->|No — latency-tolerant| B[Message Batches API<br>💰 50% savings, up to 24h]

    B --> B1[Overnight tech debt report ✅]
    B --> B2[Weekly codebase audit ✅]
    B --> B3[Nightly test generation ✅]
    RT --> RT1[Pre-merge check ✅]
    RT --> RT2[Live customer support ✅]

    TRAP["❌ EXAM TRAP: Switch BOTH<br>pre-merge check AND overnight<br>report to batch API"]

    style RT fill:#27ae60,color:#fff
    style B fill:#2980b9,color:#fff
    style TRAP fill:#c0392b,color:#fff
```

| Info | Details |
|---|---|
| Cost saving | 50% vs real-time API |
| Processing window | Up to 24 hours |
| Latency SLA | None — no guaranteed completion time |
| Multi-turn tool calling | **Not supported** within a single batch request |
| Correlation | `custom_id` field maps requests to responses |

**Matching API to workflow** — the exam's most common batch question:

| Workflow | Correct API | Reason |
|---|---|---|
| Pre-merge check (blocking) | Real-time API | Developers wait; latency matters |
| Overnight technical debt report | Batch API | Latency-tolerant; 50% cost saving |
| Weekly codebase audit | Batch API | Non-blocking; no SLA requirement |
| Nightly test generation | Batch API | Runs while team is offline |

**Exam trap**: "Switch both pre-merge check and overnight report to batch with status polling" → wrong. Pre-merge checks are blocking; batch's 24h window is unacceptable.

**Batch failure handling**:
1. Identify failed requests by `custom_id`
2. Resubmit only failed requests with modifications (e.g., chunk oversized documents that exceeded context limits)
3. Before large-volume batch: validate prompt on a sample set first to maximise first-pass success

**SLA calculation pattern**: if you need results within 30 hours and batch takes up to 24 hours, submit every 4–6 hours maximum, not every 24.

---

### 4.6 Multi-Pass Review Architecture

**Official source**: https://docs.anthropic.com/en/docs/claude-code/sdk

```mermaid
flowchart TD
    PR([Pull Request<br>14 files changed])

    subgraph WRONG["❌ Single-pass (anti-pattern)"]
        ALL["All 14 files<br>in one context"]
        ALL --> DILUTE["Attention dilution:<br>- Superficial on some files<br>- Contradictory findings<br>- Missed bugs"]
    end

    subgraph RIGHT["✅ Multi-pass"]
        direction TB
        P1A[File 1 — local issues] & P1B[File 2 — local issues] & P1N[File N — local issues]
        P1A & P1B & P1N --> P2[Integration pass<br>cross-file data flow<br>contradictions<br>missing contracts]
    end

    PR --> WRONG
    PR --> RIGHT

    SELF["❌ Self-review anti-pattern:<br>Same session that generated code<br>retains reasoning → won't question<br>own decisions<br>→ Use independent instance"]

    CONS["❌ Consensus anti-pattern:<br>'Flag only if 2/3 runs agree'<br>→ Suppresses intermittently<br>detected real bugs"]

    style WRONG fill:#c0392b,color:#fff
    style RIGHT fill:#27ae60,color:#fff
    style SELF fill:#c0392b,color:#fff
    style CONS fill:#c0392b,color:#fff
```

---

## Afternoon Block (2:00–4:00) — Exercises

### Exercise 1: Criteria Precision

A code review prompt says: "Flag security issues conservatively." Production data shows 60% false positives on SQL injection findings.

Rewrite the relevant section of the prompt with explicit, concrete criteria that would reduce false positives. Include at least one positive example (genuine issue) and one negative example (acceptable pattern).

---

### Exercise 2: tool_choice Selection

For each scenario, choose the correct `tool_choice` value:

1. You have three extraction schemas (invoice, receipt, purchase_order) and you receive a document at runtime without knowing which type it is.
2. You always need `extract_document_metadata` to run before any enrichment step.
3. You want Claude to decide whether to call a tool or respond conversationally based on context.
4. You want to guarantee the model calls a tool but don't care which schema it picks.

Answers: 1→`"any"`, 2→`{"type":"tool","name":"extract_document_metadata"}`, 3→`"auto"`, 4→`"any"`

---

### Exercise 3: Schema Design

Design a JSON schema for extracting contract terms from legal documents. The schema must:
- Have required fields: `contract_type`, `effective_date`
- Have optional fields: `termination_clause`, `penalty_amount`
- Use an enum for `contract_type` with an "other" + detail pattern
- Prevent hallucination of `penalty_amount` when absent

---

### Exercise 4: Batch vs Real-Time

Your team runs these automated workflows:
1. PR security scan — must complete before merge button unlocks
2. Daily dependency vulnerability report — sent to security team each morning
3. Sprint-end code quality summary — generated every 2 weeks
4. Live customer support response generation

Assign each to: real-time API or Batch API. Justify.

---

### Exercise 5: Multi-Pass Design

A PR touches 20 files across authentication, payment processing, and notification modules. Your current single-pass review misses cross-service contract violations.

Design a multi-pass review architecture:
- How many passes?
- What does each pass analyse?
- How does the integration pass receive the per-file results?
- How do you de-duplicate findings on subsequent commits?

---

## Related Resources

- [Flashcards — Domain 4](web/flashcards.html?domain=d4)
- [Practice — Domain 4](web/practice.html?domain=4)
- [Practice — Scenario S5](web/practice.html?scenario=S5) · [S6](web/practice.html?scenario=S6)
- [Dashboard — Day 4 progress](web/index.html)

## Day 4 Summary Checklist

- [ ] What does `tool_choice: "any"` guarantee vs `"auto"`?
- [ ] What does `tool_use` eliminate? What does it NOT eliminate?
- [ ] What makes a field nullable and why does it matter?
- [ ] What is the Batch API's processing window and latency SLA?
- [ ] Why can't batch API be used for pre-merge checks?
- [ ] What is the custom_id field used for in batch processing?
- [ ] When are retries effective in validation loops? When are they not?
- [ ] Why is same-session self-review an anti-pattern?
