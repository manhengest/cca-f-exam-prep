# Anthropic Architecture Exam - Domain 5: Context Management & Reliability

---

## Section 5: Context Management & Reliability (15% of Exam)

---

### Question 1 of 9

**Scenario:** Progressive Summarisation Trap

A customer service AI agent handles multi-turn insurance claims conversations. After 15+ exchanges, the agent begins referring to the claimant's deductible as "the previously discussed amount" and the incident date as "the date mentioned earlier," even though exact values ($2,500 and March 3rd) were stated in the second message. A junior engineer proposes adding a prompt reminder that says "Remember to use exact numbers."

What is the most effective fix for this behaviour?

- **A.** Increase the model's context window size so it can retain more conversation history
- **B.** Add a persistent case facts block containing structured key values (dates, amounts, policy numbers) that is included in every prompt and never summarised
- **C.** Add a system prompt reminder instructing the model to always reference exact figures from earlier in the conversation
- **D.** Switch to a model with better long-context recall benchmarks

<details>
<summary>Correct Answer</summary>

**B** — Add a persistent case facts block containing structured key values (dates, amounts, policy numbers) that is included in every prompt and never summarised.

This is the progressive summarisation trap, where the model condenses numerical values, dates, and percentages into vague summaries over extended conversations. The fix is a persistent case facts block — a structured block included in every prompt that is never summarised. Option A is incorrect because this is not a token limit issue; the information is present but gets summarised away. Option C is incorrect because prompt reminders do not structurally prevent summarisation. Option D is incorrect because the problem is architectural, not model-specific.

</details>

---

### Question 2 of 9

**Scenario:** Lost-in-the-Middle Effect

A compliance review agent receives a 50-page regulatory document and must identify all non-compliant clauses. Testing reveals that the agent reliably catches issues in the first and last sections but misses findings located in pages 20-35, even though relevant violations are present there. An engineer suggests adding a prompt line: "Pay special attention to the middle sections of the document."

What is the correct approach to address this retrieval gap?

- **A.** Add the prompt reminder as proposed, since explicit instructions improve model attention to overlooked sections
- **B.** Structurally reorder the input so that the most critical sections appear at the beginning and end of the context
- **C.** Split the document into three equal parts and process each with a separate model call, then merge results without any deduplication
- **D.** Increase the temperature parameter to encourage the model to explore content it might otherwise skip

<details>
<summary>Correct Answer</summary>

**B** — Structurally reorder the input so that the most critical sections appear at the beginning and end of the context.

This describes the lost-in-the-middle effect, where models underperform on findings located in the middle of long inputs. The fix is structural reorder of the input, not prompt reminders. Option A is explicitly wrong — prompt reminders do not fix the lost-in-the-middle effect. Option C, while splitting can help, merging without deduplication introduces new problems and does not address the structural ordering principle. Option D is incorrect because temperature controls sampling randomness, not positional attention.

</details>

---

### Question 3 of 9

**Scenario:** Silent Suppression Anti-Pattern

A multi-agent financial research system has three specialist agents: a market-data agent, a filings agent, and a news agent. The market-data agent encounters a rate-limit error when querying a stock API. Its error handler catches the exception and returns an empty JSON array `[]` to the orchestrator. The orchestrator interprets this as "no market data available" and proceeds to generate a research report noting "no significant market activity" for the period.

Which anti-pattern does this scenario illustrate, and why is it particularly harmful?

- **A.** Workflow termination — the system should have killed the entire pipeline when the API failed instead of continuing with incomplete data
- **B.** Silent suppression — returning an empty result as success is the worst anti-pattern because it prevents all downstream recovery by making the failure indistinguishable from a valid empty result
- **C.** Upstream agent optimisation failure — the market-data agent returned too little data and should have included its full reasoning chain
- **D.** Tool result trimming — the agent trimmed too aggressively and removed all market data fields from the response

<details>
<summary>Correct Answer</summary>

**B** — Silent suppression — returning an empty result as success is the worst anti-pattern because it prevents all downstream recovery by making the failure indistinguishable from a valid empty result.

This is the silent suppression anti-pattern, where an agent returns empty results as if they were successful outcomes. It is considered the worst error-handling anti-pattern because it prevents ALL recovery — no downstream agent or orchestrator can distinguish the failure from a legitimately empty result. Option A describes the workflow termination anti-pattern, which is also bad but at least visible; killing the pipeline is an overreaction but not silent. Option C misidentifies the problem; upstream agent optimisation is about returning structured data rather than verbose reasoning, which is unrelated. Option D is incorrect because tool result trimming is a deliberate context management technique, not an error condition.

</details>

---

### Question 4 of 9

**Scenario:** Context Degradation Mitigation

A large-scale code migration agent is tasked with converting a legacy Java monolith to microservices. After analysing 200+ classes across 30 packages, the agent begins its refactoring plan by writing: "Based on typical patterns seen in enterprise Java applications, we should extract the service layer into microservices." However, its earlier exploration had discovered specific classes like `OrderProcessingFacade`, `InventoryBatchJob`, and `PaymentGatewayAdapter` with concrete dependency chains. An engineer suspects the model has hit its token limit.

What is the most accurate diagnosis and the best mitigation?

- **A.** The model has exceeded its token limit. Reduce the codebase scope to fit within the context window
- **B.** This is context degradation — the model is losing grip on specific findings and falling back to generic patterns. The primary mitigation is using scratchpad files to write key findings to a file and read them back before the next phase
- **C.** The model needs a stronger system prompt instructing it to always cite specific class names discovered during exploration
- **D.** The agent should re-run the full codebase exploration at the start of each phase to refresh its memory of discovered classes

<details>
<summary>Correct Answer</summary>

**B** — This is context degradation — the model is losing grip on specific findings and falling back to generic patterns. The primary mitigation is using scratchpad files to write key findings to a file and read them back before the next phase.

Context degradation occurs when a model references "typical patterns" instead of specific classes it discovered earlier. This is explicitly not a token limit problem — it is the model losing grip on specific findings. The primary mitigation is scratchpad files: writing key findings to a file and reading them back before proceeding to the next step. Option A is wrong because the source material explicitly states this is NOT a token limit problem. Option C is wrong because prompt instructions do not structurally prevent context degradation. Option D is wasteful and does not address the structural issue of retaining findings across phases.

</details>

---

### Question 5 of 9

**Scenario:** Aggregate Metrics Trap

A document processing system extracts data from invoices and achieves 97% overall accuracy across its validation set. Management is satisfied and prepares to deploy to production. A quality engineer notices that the system processes three document types: standard invoices (90% of volume, 99% accuracy), handwritten invoices (7% of volume, 88% accuracy), and international invoices with non-Latin scripts (3% of volume, 40% accuracy).

What review strategy concern does this scenario highlight, and what sampling approach should complement the fix?

- **A.** The aggregate metrics trap — the 97% overall accuracy hides a 40% error rate on a specific document type. The review strategy should use stratified random sampling that includes high-confidence items, since those represent the blind spot
- **B.** Field-level confidence scores are too low. The team should retrain the model specifically on international invoices and re-test only that subset
- **C.** The system needs to escalate all international invoices to human reviewers and exclude them from accuracy metrics entirely
- **D.** The sampling approach should focus review capacity exclusively on low-confidence extractions, since those are most likely to contain errors

<details>
<summary>Correct Answer</summary>

**A** — The aggregate metrics trap — the 97% overall accuracy hides a 40% error rate on a specific document type. The review strategy should use stratified random sampling that includes high-confidence items, since those represent the blind spot.

This is the aggregate metrics trap: a high overall number (97%) masks catastrophic failure on a specific document type (40% accuracy on international invoices). Accuracy must be broken down by document type AND field. The correct sampling strategy is stratified random sampling that specifically includes high-confidence items, because high-confidence predictions are the blind spot — the system may be confidently wrong. Option B addresses only part of the problem and ignores the sampling strategy. Option C avoids the problem rather than solving it and skews metrics. Option D is wrong because focusing only on low-confidence items misses the blind spot of confidently incorrect extractions.

</details>

---

### Question 6 of 9

**Scenario:** Source Attribution with Conflicting Information

An AI research assistant synthesises information from three sources about a company's quarterly revenue. Source A (company press release, January 15) states revenue of $4.2B. Source B (analyst report, February 20) states revenue of $4.1B. Source C (SEC filing, March 5) states revenue of $4.15B. The current implementation averages the three values and reports "$4.15B in quarterly revenue."

What is wrong with this approach, and what should the system do instead?

- **A.** The system should select the SEC filing value as the most authoritative source and discard the other two
- **B.** The system should annotate all three values with full attribution (source, date, document name) and present them together rather than selecting one or averaging
- **C.** The system should report only the most recent value since newer sources supersede older ones
- **D.** The system should flag this as a conflict and escalate to a human reviewer without presenting any value

<details>
<summary>Correct Answer</summary>

**B** — The system should annotate all three values with full attribution (source, date, document name) and present them together rather than selecting one or averaging.

When sources conflict, the correct approach is to annotate BOTH (all) values with attribution — including source URL, document name, excerpt, and publication date — rather than selecting one or averaging. Additionally, temporal awareness matters: different dates may explain different numbers, representing a trend rather than a contradiction. Option A imposes a source hierarchy the system is not qualified to determine. Option C incorrectly assumes recency equals accuracy. Option D withholds useful information unnecessarily; the system should present annotated findings and let the consumer evaluate.

</details>

---

### Question 7 of 9

**Scenario:** Sentiment-Based Escalation Reliability

A customer contacts a support AI agent about a billing discrepancy. After three exchanges, the customer types in all caps: "THIS IS RIDICULOUS, I'VE BEEN CHARGED TWICE AND NO ONE IS HELPING ME." The agent's escalation logic detects high frustration sentiment and prepares to transfer to a human agent. However, the agent has not yet attempted to look up the customer's billing records or verify the duplicate charge.

What is the correct handling of this situation?

- **A.** Proceed with the escalation because high frustration sentiment is a reliable trigger, and the customer's emotional state takes priority over resolution attempts
- **B.** Acknowledge the customer's frustration and attempt to resolve the issue, because frustration alone is not a reliable escalation trigger — a frustrated-but-resolvable situation should be acknowledged and resolved, reserving escalation for when the customer explicitly requests a human
- **C.** Ignore the emotional language entirely and proceed with standard troubleshooting without acknowledgement, since sentiment should never influence agent behaviour
- **D.** Ask the customer to rate their frustration on a scale of 1-10 to determine whether the threshold for escalation has been met

<details>
<summary>Correct Answer</summary>

**B** — Acknowledge the customer's frustration and attempt to resolve the issue, because frustration alone is not a reliable escalation trigger — a frustrated-but-resolvable situation should be acknowledged and resolved, reserving escalation for when the customer explicitly requests a human.

Sentiment-based escalation is explicitly identified as an unreliable trigger — frustration does not equal complexity. The correct nuance is: frustrated but resolvable = acknowledge + resolve; explicit "I want a human" = escalate immediately. The customer has not requested a human; they are expressing frustration about an unresolved problem. Option A is wrong because sentiment-based escalation is unreliable. Option C is wrong because acknowledgement is part of the correct handling. Option D is wrong because self-reported confidence/frustration scores are poorly calibrated and not valid escalation triggers.

</details>

---

### Question 8 of 9

**Scenario:** Ambiguous Customer Identity Resolution

A customer identity verification agent receives a request from "John Smith" with a date of birth that matches two customer records in the database. The records differ by middle name and address. The agent's current logic selects the record with the closest address match using a fuzzy-matching heuristic and proceeds with the transaction.

What is wrong with this approach?

- **A.** The fuzzy-matching threshold is likely set too low; increasing it to 95% similarity would make heuristic selection acceptable
- **B.** The agent should never use heuristic selection for ambiguous customer matching. It must ask the customer for additional identifiers to disambiguate
- **C.** The agent should escalate to a human agent immediately because any ambiguity in customer records is a policy violation
- **D.** The agent should proceed with both records flagged and let the downstream system reconcile them

<details>
<summary>Correct Answer</summary>

**B** — The agent should never use heuristic selection for ambiguous customer matching. It must ask the customer for additional identifiers to disambiguate.

For ambiguous customer matching, the correct approach is to ask for additional identifiers — never heuristic selection. Selecting based on fuzzy matching risks acting on the wrong customer record. Option A is wrong because no heuristic threshold makes automatic selection acceptable in ambiguous identity scenarios. Option C is wrong because ambiguity in matching is not a policy violation (which would be a documented "no"); it is a resolvable situation that the agent can handle by requesting more information. Option D is wrong because proceeding with ambiguous identity creates downstream risk and violates proper identity verification practices.

</details>

---

### Question 9 of 9

**Scenario:** Structured Error Context with Partial Results

A multi-agent legal research system has an orchestrator, a case-law agent, a statute agent, and a synthesis agent. The case-law agent searches for relevant precedents but finds that one of its three database sources is temporarily unavailable. It successfully retrieves results from the other two sources. Its current implementation returns the combined results with no indication that one source was not queried.

What should the case-law agent include in its response to the orchestrator?

- **A.** Only the successful results, since partial data is better than no data and the orchestrator does not need to know about infrastructure issues
- **B.** Structured error context including: the failure type (database unavailability), the attempted query, the partial results from successful sources, and alternative approaches — plus coverage annotations noting which findings are well-supported and where gaps exist
- **C.** An error flag that terminates the entire research pipeline so the user knows results may be incomplete
- **D.** A retry loop that blocks until the third database becomes available, ensuring complete results before responding

<details>
<summary>Correct Answer</summary>

**B** — Structured error context including: the failure type (database unavailability), the attempted query, the partial results from successful sources, and alternative approaches — plus coverage annotations noting which findings are well-supported and where gaps exist.

The correct approach combines structured error context (failure type, attempted query, partial results, alternative approaches) with coverage annotations that note which findings are well-supported versus where gaps exist. This enables the orchestrator and downstream agents to make informed decisions. Option A is the silent suppression anti-pattern — omitting the failure prevents any recovery or awareness of gaps. Option C is the workflow termination anti-pattern — killing the entire pipeline over a single partial failure. Option D is impractical and introduces unbounded latency; the system should proceed with annotated partial results.

</details>

---
