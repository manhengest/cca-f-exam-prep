# Day 6 — Context Management & Reliability

**Exam weight**: Domain 5 is 15%.  
**Today's focus**: Preserving critical information, escalation patterns, error propagation, human review, information provenance.

---

## Morning Block (0:00–2:00) — Read

### 6.1 Preserving Critical Information Across Long Interactions

**Official source**: https://docs.anthropic.com/en/docs/build-with-claude/tool-use (context management section)

```mermaid
flowchart LR
    subgraph PROMPT["Each API Request"]
        CF["[CASE FACTS — never summarise]<br>customer_id: CX-4421<br>order_id: ORD-5521<br>amount: €89.99<br>date: 2024-10-15"]
        SH["Summarised history<br>(narrative, no numbers)"]
        VH["Verbatim recent turns<br>(active issue only)"]
    end

    ANTI["❌ PROGRESSIVE SUMMARISATION<br>Loses: amounts, dates,<br>order IDs, expectations"]

    CF:::safe
    SH:::safe
    VH:::safe

    classDef safe fill:#27ae60,color:#fff
    style ANTI fill:#c0392b,color:#fff
```

Models reliably process information at the **beginning and end** of long inputs. Middle sections are attended to less reliably.

**Mitigations**:
- Place key findings summaries at the **beginning** of aggregated inputs
- Organise detailed results with **explicit section headers**
- For critical transactional facts: extract them **outside** the summarised history into a persistent block

#### Progressive summarisation risk

When summarising conversation history, numerical values, percentages, and dates frequently become vague:

```
# RISKY — progressive summarisation
"The customer requested a refund for a damaged item"
(loses: item cost €89.99, order date 2024-10-15, order ID ORD-5521)

# CORRECT — persistent case facts block
[CASE FACTS — do not summarise]
customer_id: CX-4421
order_id: ORD-5521
order_date: 2024-10-15
claimed_amount: €89.99
stated_reason: damaged on arrival
[END CASE FACTS]
```

Extract transactional facts into a persistent "case facts" block included in **every prompt**, outside summarised history.

#### Trimming verbose tool outputs

Tool results accumulate in context and consume tokens disproportionate to their relevance:

```
# get_order returns 40 fields; only 5 are relevant for a returns case
# WRONG: pass all 40 fields into context
# CORRECT: trim to relevant fields before context accumulation

relevant_fields = {
  "order_id", "status", "item_description", "amount", "purchase_date"
}
```

Modifying upstream agents to return structured summaries (key facts, citations, relevance scores) rather than verbose reasoning chains helps when downstream agents have limited context budgets.

---

### 6.2 Escalation Patterns

**Official source**: https://docs.anthropic.com/en/docs/claude-code/sdk (reliability section)

```mermaid
flowchart TD
    UI([User Input])
    UI --> Q1{Customer<br>explicitly<br>requests human?}
    Q1 -->|Yes — 'I want a human NOW'| ESC([Escalate immediately<br>No investigation first])
    Q1 -->|No| Q2{Policy gap?<br>Situation not<br>covered?}
    Q2 -->|Yes| ESC
    Q2 -->|No| Q3{Can agent<br>make progress?}
    Q3 -->|No| ESC
    Q3 -->|Yes| Q4{Multiple<br>customer<br>matches?}
    Q4 -->|Yes| CLAR([Ask for additional<br>identifiers])
    Q4 -->|No| RESOLVE([Resolve autonomously])

    ANTI1["❌ Sentiment-based escalation<br>'frustration > threshold'"]
    ANTI2["❌ Self-reported confidence score<br>'confidence < 6/10'"]

    style ESC fill:#c0392b,color:#fff
    style RESOLVE fill:#27ae60,color:#fff
    style CLAR fill:#e67e22,color:#fff
    style ANTI1 fill:#7f8c8d,color:#fff
    style ANTI2 fill:#7f8c8d,color:#fff
```

| Status | To do | Not to do |
|---|---|---|
| Customer explicitly requests a human | Escalate immediately | Do not attempt resolution first |
| Policy gap (situation not covered by policy) | Escalate | Even if the request seems straightforward |
| Agent cannot make meaningful progress | Escalate | Not just "complex" — inability to progress |
| Multiple customers returned by lookup | Ask for additional identifiers | Do not select by heuristic |

**Anti-patterns for escalation triggers**:
- Sentiment-based escalation: negative sentiment ≠ case complexity ❌
- Self-reported confidence below threshold: LLM confidence is poorly calibrated ❌
- "Complex" cases without definition: the 55% first-contact resolution scenario shows agents escalating simple cases and handling complex ones ❌

#### Honoring explicit customer requests

```
WRONG flow:
Customer: "I want to speak to a human"
Agent: "I can help you with that! Let me check your order first..."

CORRECT flow:
Customer: "I want to speak to a human"
Agent: "Understood. I'll connect you with a human agent now." → escalate
```

**Exception**: if the customer expresses frustration (not explicitly requesting a human), the agent may acknowledge frustration and offer to resolve — then escalate only if the customer reiterates the request.

#### Handling ambiguous policy

When policy is silent on the specific situation (e.g., policy covers own-site price matching but customer requests competitor matching): **escalate**. The agent should not attempt to extrapolate policy.

---

### 6.3 Error Propagation in Multi-Agent Systems

**Official source**: https://docs.anthropic.com/en/docs/claude-code/sdk

```mermaid
sequenceDiagram
    participant C as Coordinator
    participant S as Subagent

    Note over S: Transient failure occurs (timeout)
    S->>S: Attempt local recovery
    alt Local recovery succeeds
        S-->>C: findings (normal)
    else Cannot resolve locally
        S-->>C: structured error context:<br>failure_type, attempted_query,<br>partial_results, alternatives
        C->>C: Intelligent recovery decision:<br>retry with modified query?<br>proceed with partial results?<br>
    end

    Note over C,S: ❌ WRONG — suppress error
    S--xC: empty result marked SUCCESS
    Note over C: Coordinator believes<br>research is complete
```

```json
{
  "status": "error",
  "failure_type": "timeout",
  "attempted_query": "AI regulation Southeast Asia 2024",
  "partial_results": {
    "thailand": "...",
    "vietnam": "..."
  },
  "potential_alternatives": [
    "Break query into per-country searches",
    "Try regional regulatory body databases directly"
  ]
}
```

**Why generic errors fail the coordinator**:
- `"search unavailable"` → coordinator cannot determine if retry will succeed
- `""` (empty success) → coordinator believes research is complete; final report has gaps

**Anti-patterns**:
- Suppressing errors (returning empty result marked as success) ❌
- Terminating the entire workflow on a single subagent failure ❌
- Retrying indefinitely without escalating to coordinator ❌

**Coverage annotations in synthesis output**:
```
## Findings

### Well-supported (3+ sources)
[findings]

### Contested (conflicting sources)
[findings with attribution]

### Coverage gaps (sources unavailable)
- Southeast Asia regulation: web search timed out; Thailand and Vietnam only
```

---

### 6.4 Context Management in Large Codebase Exploration

**Official source**: https://docs.anthropic.com/en/docs/claude-code (extended sessions)

```mermaid
flowchart TD
    START([Extended exploration<br>session begins])
    START --> MA[Main Agent<br>high-level coordination]

    MA -->|verbose discovery task| SA1[Subagent A<br>'find all test files']
    MA -->|verbose discovery task| SA2[Subagent B<br>'trace refund flow']

    SA1 -->|summary only| MA
    SA2 -->|summary only| MA

    MA -->|writes| SP[scratchpad.md<br>Key findings<br>Architectural map<br>Decisions]
    SP -->|reads before<br>each question| MA

    COMPACT["/compact<br>Reduce context<br>when window fills"]
    MA --> COMPACT

    MANIFEST["Crash recovery:<br>Each agent exports state<br>→ coordinator loads<br>manifest on resume"]

    DECAY["❌ Context degradation symptoms:<br>- Inconsistent answers<br>- 'Typical patterns' instead of<br>  specific discovered classes<br>- Contradicts earlier findings"]

    style MA fill:#27ae60,color:#fff
    style SP fill:#e67e22,color:#fff
    style COMPACT fill:#2980b9,color:#fff
    style DECAY fill:#c0392b,color:#fff
```

**Workflow pattern**:
```
1. Main agent: high-level coordination
2. Subagent A: "find all test files" → returns summary only
3. Subagent B: "trace refund flow dependencies" → returns dependency map
4. Main agent: synthesises summaries (not full subagent outputs)
5. Writes findings to scratchpad: .claude/session-notes.md
6. Next question: read scratchpad first, then reason
```

---

### 6.5 Human Review Workflows and Confidence Calibration

**Official source**: https://docs.anthropic.com/en/docs/claude-code/sdk (human-in-the-loop section)

```mermaid
flowchart TD
    E([Extraction complete]) --> FC{Field-level<br>confidence scores}
    FC -->|All fields high confidence| SEG{Accuracy by<br>doc type & field?}
    SEG -->|Consistent across<br>all segments| AUTO([Auto-process])
    SEG -->|Gaps in specific<br>doc types or fields| HR([Human review<br>for that segment])
    FC -->|Any field low confidence| HR
    FC -->|Ambiguous or<br>contradictory source| HR

    SAMP["Stratified random sampling<br>of HIGH-confidence extractions<br>→ Detects novel error patterns<br>→ Validates confidence calibration"]

    style AUTO fill:#27ae60,color:#fff
    style HR fill:#e67e22,color:#fff
    style SAMP fill:#2980b9,color:#fff
```

**97% overall accuracy** can hide:
- 70% accuracy on handwritten forms
- 40% accuracy on multi-column layouts
- 99.5% accuracy on standard invoices

**Always validate accuracy by document type AND field segment** before reducing human review.

#### Stratified random sampling

Don't only review flagged low-confidence extractions. Use stratified random sampling of **high-confidence** extractions to:
- Measure actual error rate in the "confident" bucket
- Detect novel error patterns the confidence score misses

#### Field-level confidence scores

```json
{
  "invoice_number": {"value": "INV-9921", "confidence": 0.98},
  "total_amount":   {"value": 1250.00,    "confidence": 0.72},
  "line_items":     {"value": [...],      "confidence": 0.45}
}
```

Calibrate review thresholds using **labeled validation sets** — not intuition, not the model's self-reported values alone.

**Routing logic**:
- High confidence, all fields → auto-process
- Low confidence any field → human review
- Ambiguous or contradictory source document → human review (flag entire document)
- Novel pattern detected → human review + retrain threshold

---

### 6.6 Information Provenance in Multi-Source Synthesis

**Official source**: https://docs.anthropic.com/en/docs/claude-code/sdk

```mermaid
flowchart LR
    subgraph Subagents
        WS[Web Search<br>Agent]
        DA[Doc Analysis<br>Agent]
    end

    subgraph Output["Required structured output per finding"]
        F["{ claim, evidence,<br>  source_url,<br>  publication_date,<br>  methodology_note }"]
    end

    subgraph Synth["Synthesis Agent"]
        MERGE[Merge claim-source<br>mappings — preserve all]
        WELL["Well-established section<br>(3+ sources agree)"]
        CONT["Contested section<br>(annotate conflict with<br>both values + attribution)"]
        GAP["Coverage gaps section<br>(unavailable sources)"]
    end

    WS --> F
    DA --> F
    F --> MERGE
    MERGE --> WELL
    MERGE --> CONT
    MERGE --> GAP

    ANTI["❌ WRONG — arbitrary selection<br>'Energy grew ~28% globally'<br>(averages two different metrics<br>from two different scopes)"]

    style ANTI fill:#c0392b,color:#fff
    style MERGE fill:#27ae60,color:#fff
```

**Required subagent output structure**:
```json
{
  "claim": "Renewable energy adoption grew 34% in 2023",
  "evidence": "According to IEA Annual Report...",
  "source_url": "https://iea.org/reports/...",
  "publication_date": "2024-03-15",
  "methodology_note": "Based on installed capacity, not generation"
}
```

**Handling conflicting statistics**:
```
# WRONG — arbitrary selection
"Renewable energy grew 34% (IEA, 2024)"

# CORRECT — preserve both with attribution
"IEA (2024) reports 34% growth based on installed capacity; 
 IRENA (2024) reports 28% based on generation output. 
 Methodological difference: capacity vs generation measurement."
```

**Temporal data**: require publication/collection dates in structured outputs to prevent temporal differences from being misread as contradictions (IEA 2022 report vs IEA 2024 report on the same metric).

**Report structure**: distinguish well-established findings from contested ones — don't flatten both into the same prose.

### 6.7 Stale Tool Result Resumption

*(From The Architect's Playbook — production pattern)*

When resuming a customer support session hours later, tool results from the previous session contain outdated status values. Simply resuming causes the agent to confidently state stale data.

```mermaid
flowchart TD
    RESUME([Resume session<br>hours later])
    RESUME --> FILTER["Programmatic filter:<br>Remove all previous<br>tool_result messages"]
    FILTER --> KEEP["Keep only:<br>human turns +<br>assistant turns"]
    KEEP --> AGENT([Agent re-fetches<br>data on first tool call<br>→ always fresh])

    WRONG["❌ Resume with full history<br>including tool_results<br>→ Agent states 'status: PENDING'<br>from 4 hours ago as current fact"]

    style AGENT fill:#27ae60,color:#fff
    style FILTER fill:#2980b9,color:#fff
    style WRONG fill:#c0392b,color:#fff
```

This is distinct from the `--resume` vs fresh-start decision in Day 2 — it's a specific implementation pattern for stateful customer support sessions where backend data changes between interactions.

A customer support agent handles a session involving: billing dispute (charge of €149.99 on 2024-11-03, order ID ORD-7821), a separate request for express delivery on a new order, and a loyalty points query.

Design the persistent case facts block that will be included in every prompt throughout this session without summarisation.

---

### Exercise 2: Escalation Criteria

Write the system prompt escalation section for a customer support agent. Include:
- Explicit conditions for immediate escalation (no resolution attempt)
- Conditions for offering to resolve before escalating
- At least 2 few-shot examples (one each)
- How to handle multiple customer matches

---

### Exercise 3: Error Propagation

A document analysis subagent receives a 200-page PDF. It successfully processes pages 1–80 but runs out of context on pages 81–200.

Design the error response the subagent should return to the coordinator. The coordinator should be able to: continue with partial results, retry pages 81-200 in a separate call, and annotate the synthesis output with the coverage gap.

---

### Exercise 4: Human Review Routing

You have a document extraction pipeline with these confidence stats:
- Standard invoices: 99% accuracy, 150k/month
- Handwritten forms: 68% accuracy, 5k/month
- Multi-column contracts: 74% accuracy, 20k/month
- Digital receipts: 97% accuracy, 80k/month

Management wants to reduce human review to cover only 5% of volume (max reviewer capacity). Design a routing strategy that:
1. Identifies which document types to auto-process
2. Identifies which require full human review
3. Implements field-level confidence routing for the middle tier
4. Maintains a stratified sampling programme

---

### Exercise 5: Provenance Tracking

A synthesis agent receives findings from two subagents on the topic of "AI patent filings growth":
- Source A (USPTO, 2024): "AI patent filings increased 35% year-over-year in 2023"
- Source B (EPO, 2024): "AI-related patents grew 22% in the EU in 2023"

The current report says: "AI patent filings grew approximately 28% globally in 2023."

What is wrong with this synthesis? Rewrite it correctly.

---

## Related Resources

- [Flashcards — Domain 5](web/flashcards.html?domain=d5)
- [Practice — Domain 5](web/practice.html?domain=5)
- [Practice — Scenario S1](web/practice.html?scenario=S1) · [S3](web/practice.html?scenario=S3) · [S6](web/practice.html?scenario=S6)
- [Dashboard — Day 6 progress](web/index.html)

## Day 6 Summary Checklist

- [ ] What is the "lost in the middle" effect and how do you mitigate it?
- [ ] What are the 3 risks of progressive summarisation?
- [ ] When must a customer support agent escalate without attempting resolution?
- [ ] Why is sentiment-based escalation an anti-pattern?
- [ ] What must a structured error response from a subagent contain?
- [ ] What are the 2 suppression anti-patterns in error propagation?
- [ ] What is stratified random sampling and why is it needed?
- [ ] Why must accuracy be measured by document type, not in aggregate?
- [ ] What 4 fields must subagent structured output include for provenance?
- [ ] How do you handle conflicting statistics from credible sources?
