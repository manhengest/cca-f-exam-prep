# Anthropic Architecture Exam - Domain 4: Prompt Engineering & Structured Output

---

## Section 4: Prompt Engineering & Structured Output (20% of Exam)

---

### Question 1 of 12

**Scenario:** False Positive Rate Management

A compliance team deploys an AI-powered document classifier that flags customer communications across five risk categories. After launch, the "potential threat" category produces a 40% false positive rate while the other four categories perform well. The team notices that reviewers have begun ignoring flags across all categories, including legitimate ones.

What is the most appropriate immediate action to restore reviewer trust in the system?

- **A.** Add a confidence score to each flag so reviewers can prioritize high-confidence results across all categories
- **B.** Temporarily disable the "potential threat" category while improving its prompt criteria, and keep the other four categories active
- **C.** Write more detailed prose instructions explaining when documents should be classified as "potential threat"
- **D.** Retrain reviewers on the importance of treating each category independently

<details>
<summary>Correct Answer</summary>

**B** — Temporarily disable the "potential threat" category while improving its prompt criteria, and keep the other four categories active.

High false positive rates in one category destroy trust in ALL categories — reviewers lose confidence in the entire system, not just the problematic category. Temporarily disabling the high-FP category while improving its prompts is the correct remediation. Option A fails because LLM self-confidence is poorly calibrated, so confidence scores will not reliably separate true from false positives. Option C (more prose instructions) is the kind of vague guidance that tends to underperform compared to concrete examples. Option D addresses symptoms rather than the root cause — the system itself is generating untrustworthy results.

</details>

---

### Question 2 of 12

**Scenario:** Severity Calibration Consistency

An engineering lead is building a prompt for an AI code review tool that should flag security vulnerabilities by severity (critical, high, medium, low). Early testing shows the model inconsistently rates the same vulnerability pattern as "high" in one review and "medium" in another.

What is the most effective technique to improve severity calibration consistency?

- **A.** Add an instruction telling the model to "be conservative and err on the side of higher severity"
- **B.** Include concrete code examples for each severity level showing why a specific vulnerability maps to that rating
- **C.** Set the temperature to 0 to eliminate randomness in the model's severity judgments
- **D.** Add a confidence threshold so that only flags with greater than 90% model confidence are surfaced to reviewers

<details>
<summary>Correct Answer</summary>

**B** — Include concrete code examples for each severity level showing why a specific vulnerability maps to that rating.

Severity calibration requires concrete code examples, not prose descriptions. Showing the model actual vulnerability code and explaining why each maps to a specific severity level anchors its judgments consistently. Option A ("be conservative") is exactly the kind of vague instruction that fails — it provides no concrete boundary between severity levels. Option C (temperature=0) does not fix the underlying inconsistency in how the model interprets severity criteria; it only makes the model deterministic for identical inputs. Option D fails because LLM self-confidence is poorly calibrated, so confidence-based filtering will not reliably improve accuracy.

</details>

---

### Question 3 of 12

**Scenario:** Structured Output for Data Extraction

A data extraction pipeline processes invoices from hundreds of vendors, each with different layouts. The model correctly extracts most fields but occasionally fabricates values for fields like "purchase order number" when the invoice does not contain one, and sometimes returns inconsistent JSON formatting.

Which combination of techniques best addresses BOTH the fabrication and formatting issues?

- **A.** Add few-shot examples with reasoning and increase the temperature to encourage creative extraction
- **B.** Use tool_use with a JSON schema that includes nullable fields for optional data like purchase order numbers
- **C.** Add more detailed text instructions specifying every possible invoice layout the model may encounter
- **D.** Implement confidence-based filtering to discard extractions where the model reports low certainty

<details>
<summary>Correct Answer</summary>

**B** — Use tool_use with a JSON schema that includes nullable fields for optional data like purchase order numbers.

tool_use with JSON schemas eliminates syntax/formatting errors (the most reliable method for structured output), while nullable/optional fields prevent the model from fabricating values for missing information — the model can return null instead of inventing a purchase order number. Option A addresses formatting inconsistency (few-shot helps) but does not address fabrication; increasing temperature would make both problems worse. Option C cannot enumerate every layout and does not structurally prevent fabrication. Option D fails because LLM self-confidence is poorly calibrated and cannot reliably identify fabricated values.

</details>

---

### Question 4 of 12

**Scenario:** Handling Ambiguous Cases in Classification

A legal tech company uses Claude to classify contract clauses. The model sometimes selects a specific clause type when the language is genuinely ambiguous. The team wants the model to signal ambiguity rather than force a classification.

What schema design pattern best handles genuinely ambiguous cases?

- **A.** Add a confidence score field and filter out results below a threshold
- **B.** Use an enum that includes "unclear" and an "other" option paired with a detail field for the model to explain its reasoning
- **C.** Instruct the model in prose to "use its best judgment when clauses are ambiguous"
- **D.** Run the classification twice and only accept results where both runs agree

<details>
<summary>Correct Answer</summary>

**B** — Use an enum that includes "unclear" and an "other" option paired with a detail field for the model to explain its reasoning.

The enum with "unclear" and "other" plus a detail field is the standard pattern for handling ambiguity in structured output. It gives the model a legitimate way to express uncertainty without forcing a potentially incorrect classification. Option A fails because LLM self-confidence is poorly calibrated — confidence scores do not reliably reflect actual ambiguity. Option C provides vague instructions that do not give the model a structured way to express uncertainty. Option D (running twice) adds cost and latency but does not give the model a mechanism to communicate ambiguity in either run.

</details>

---

### Question 5 of 12

**Scenario:** Few-Shot Examples for Consistency

A medical records extraction system processes clinical notes with varied document structures. The model occasionally returns empty fields for data that is present in the notes, and its judgment about which diagnosis is "primary" versus "secondary" varies inconsistently across similar documents.

What is the single most effective technique to address both the missed extractions and inconsistent judgment calls?

- **A.** Add more detailed instructions explaining the difference between primary and secondary diagnoses
- **B.** Provide 2-4 few-shot examples with reasoning that explain why specific data was extracted and why one diagnosis was classified as primary over alternatives
- **C.** Increase the context window size to ensure the model can process longer clinical notes
- **D.** Set tool_choice to "any" to force the model to always return structured output

<details>
<summary>Correct Answer</summary>

**B** — Provide 2-4 few-shot examples with reasoning that explain why specific data was extracted and why one diagnosis was classified as primary over alternatives.

Few-shot examples are the MOST effective consistency technique. The three classic triggers for few-shot are: inconsistent formatting, inconsistent judgment calls, and empty/null results for existing data — this scenario exhibits two of them. Including reasoning (why one classification was chosen over alternatives) teaches the model generalizable principles rather than surface-level pattern matching. Option A (more instructions) is less effective than examples for judgment consistency. Option C (larger context) does not fix attention dilution — larger windows do NOT solve this problem. Option D forces structured output but does not address the quality of what is extracted or how judgments are made.

</details>

---

### Question 6 of 12

**Scenario:** Self-Correction Fields for Validation

A financial document processor extracts line items and totals from expense reports. During testing, the model occasionally returns a stated total that does not match the sum of extracted line items. The team wants to catch these discrepancies automatically.

What is the best approach to detect and handle sum discrepancies in extracted financial data?

- **A.** Include self-correction fields in the schema: a calculated_total alongside the stated_total, with a conflict_detected boolean
- **B.** Retry the extraction three times and take the majority answer for the total
- **C.** Add a prompt instruction telling the model to "always double-check its math"
- **D.** Use a larger model with extended thinking to improve arithmetic accuracy

<details>
<summary>Correct Answer</summary>

**A** — Include self-correction fields in the schema: a calculated_total alongside the stated_total, with a conflict_detected boolean.

Self-correction fields (calculated_total alongside stated_total with a conflict_detected boolean) allow downstream validation to catch discrepancies programmatically. The model extracts both what the document states and what the line items sum to, and flags conflicts. This is a validation pattern, not a prompt quality issue. Option B (retry majority vote) is expensive and does not guarantee catching the error if the model consistently misreads the document. Option C is a vague instruction that does not structurally ensure validation. Option D may improve reasoning but does not provide a systematic mechanism to detect when the document's stated total itself is wrong versus when the model made an error.

</details>

---

### Question 7 of 12

**Scenario:** Retry Strategy with Error Feedback

An AI extraction pipeline fails on a batch of invoices. The error log shows the model returned a date in "MM/DD/YYYY" format instead of the required "YYYY-MM-DD" ISO format. The original document and the failed extraction are available.

What is the most effective retry strategy for this type of error?

- **A.** Retry by sending only the original document with a stronger instruction to use ISO date format
- **B.** Retry by sending the original document, the failed extraction, and the specific format mismatch error so the model can correct it
- **C.** Skip the retry because format mismatches indicate the information is absent from the source document
- **D.** Add the failed document to the few-shot training set and reprocess the entire batch

<details>
<summary>Correct Answer</summary>

**B** — Retry by sending the original document, the failed extraction, and the specific format mismatch error so the model can correct it.

Retry-with-error-feedback is the correct pattern: send the original document, the failed extraction, and the specific error. This gives the model full context to correct the mistake. Format mismatches are one of the error types where retry is effective (along with structural errors and math errors). Option A loses the context of what went wrong, making the model start from scratch. Option C is incorrect — retry is NOT effective for genuinely absent information, but this is a format error, not missing data. Option D is disproportionate; a single retry with feedback is far more efficient than reprocessing everything.

</details>

---

### Question 8 of 12

**Scenario:** Message Batches API for Latency-Tolerant Workloads

A company needs to process 50,000 customer support tickets to generate classification tags and sentiment scores. The results feed into a monthly analytics dashboard due in 48 hours. No real-time user is waiting for individual results.

Which processing approach is most cost-effective and appropriate for this workload?

- **A.** Process all tickets synchronously using parallel API calls to complete within a few hours
- **B.** Use the Message Batches API, which offers 50% cost savings with results delivered within up to 24 hours and no latency SLA
- **C.** Use the Message Batches API with multi-turn tool calling to handle complex tickets that require follow-up queries
- **D.** Split into 10 synchronous batches and process sequentially to avoid rate limits

<details>
<summary>Correct Answer</summary>

**B** — Use the Message Batches API, which offers 50% cost savings with results delivered within up to 24 hours and no latency SLA.

The Message Batches API is designed for latency-tolerant workloads (like overnight reports and periodic analytics), offering 50% cost savings with results in up to 24 hours. With a 48-hour deadline, there is a 24-hour buffer even in the worst case. Option A works functionally but costs twice as much with no benefit since no one is waiting for real-time results. Option C is incorrect because the Batches API does not support multi-turn tool calling. Option D is an unnecessary workaround that does not achieve the cost savings of the Batches API.

</details>

---

### Question 9 of 12

**Scenario:** Batches API Inappropriateness for Real-Time Workflows

A DevOps team uses Claude to perform automated pre-merge security checks on pull requests. Developers expect feedback within minutes of opening a PR. The team is considering switching to the Batches API to reduce costs.

Why is the Batches API inappropriate for this use case?

- **A.** The Batches API cannot process code files, only text documents
- **B.** The Batches API has no latency SLA and results can take up to 24 hours, making it unsuitable for blocking workflows like pre-merge checks that require near-real-time responses
- **C.** The Batches API does not support structured output via tool_use
- **D.** The Batches API has a maximum of 100 requests per batch, which is too few for an active repository

<details>
<summary>Correct Answer</summary>

**B** — The Batches API has no latency SLA and results can take up to 24 hours, making it unsuitable for blocking workflows like pre-merge checks that require near-real-time responses.

Synchronous processing is required for blocking workflows like pre-merge checks where developers are waiting for results. The Batches API provides no latency SLA and can take up to 24 hours — this is acceptable for latency-tolerant tasks (overnight reports) but not for workflows that block developer activity. Option A is fabricated; the Batches API processes the same content types as the synchronous API. Option C is also incorrect; the Batches API supports the same features. Option D invents a limit that does not exist in the described constraints.

</details>

---

### Question 10 of 12

**Scenario:** Multi-Instance Review for Confirmation Bias

A quality assurance team asks Claude to review its own AI-generated code analysis from earlier in the same conversation. The self-review consistently confirms the original findings without identifying errors that human reviewers later catch.

What is the most likely reason the self-review is ineffective, and what is the best alternative?

- **A.** The model needs extended thinking enabled to perform deeper self-review within the same session
- **B.** The same session retains reasoning context, so the model tends to confirm its prior conclusions; an independent instance without prior context catches more errors
- **C.** Self-review fails because the model's context window is too small to hold both the original analysis and the review
- **D.** The model needs a higher temperature setting during self-review to explore alternative interpretations

<details>
<summary>Correct Answer</summary>

**B** — The same session retains reasoning context, so the model tends to confirm its prior conclusions; an independent instance without prior context catches more errors.

Self-review within the same session is limited because the model retains its original reasoning context and tends to confirm prior conclusions. An independent instance — a separate API call with no shared conversation history — is not anchored to the original reasoning and catches more errors. Option A (extended thinking) does not overcome the fundamental bias of reviewing one's own work in the same context. Option C (context window size) is not the issue; larger context windows do NOT fix attention dilution. Option D (higher temperature) adds randomness but does not remove the anchoring to prior reasoning.

</details>

---

### Question 11 of 12

**Scenario:** Multi-Pass Strategy for Cross-File Analysis

A research team processes a large codebase through Claude, performing a security audit. Individual file analyses are thorough, but the final report misses vulnerabilities that span multiple files, such as an input validated in one file but used unsanitized in another.

What multi-pass strategy best addresses cross-file vulnerability detection?

- **A.** Increase the context window and submit all files in a single prompt so the model can see everything at once
- **B.** Use a per-file local analysis pass followed by a cross-file integration pass that synthesizes findings across file boundaries
- **C.** Run the same single-pass analysis multiple times and merge the results to catch missed vulnerabilities
- **D.** Add a prompt instruction telling the model to "pay special attention to cross-file dependencies"

<details>
<summary>Correct Answer</summary>

**B** — Use a per-file local analysis pass followed by a cross-file integration pass that synthesizes findings across file boundaries.

The multi-pass approach of per-file local analysis followed by a cross-file integration pass is designed exactly for this scenario. The local pass captures file-level details, and the integration pass connects findings across file boundaries to detect vulnerabilities like unsanitized inputs flowing between files. Option A fails because larger context windows do NOT fix attention dilution — cramming more files into one prompt makes it harder, not easier, to track cross-file relationships. Option C (repeated single-pass) will likely miss the same cross-file issues each time since the approach itself is the problem. Option D is a vague instruction that does not provide the structural mechanism needed for cross-file analysis.

</details>

---

### Question 12 of 12

**Scenario:** Batches API Partial Failure Handling

A Batches API job containing 5,000 requests completes, but 200 requests failed due to transient errors. The team needs to reprocess only the failures. Each request in the original batch had a unique custom_id assigned.

What is the correct approach to handle the partial failure?

- **A.** Resubmit the entire batch of 5,000 requests since the Batches API does not track individual request outcomes
- **B.** Identify the 200 failed requests by their custom_id and resubmit only those failed requests in a new batch
- **C.** Wait 24 hours and the Batches API will automatically retry all failed requests
- **D.** Switch to synchronous processing for the 200 failed requests since the Batches API cannot handle resubmissions

<details>
<summary>Correct Answer</summary>

**B** — Identify the 200 failed requests by their custom_id and resubmit only those failed requests in a new batch.

The Batches API assigns each request a custom_id, which allows teams to identify exactly which requests failed and resubmit only those in a new batch. This avoids reprocessing the 4,800 successful requests and maintains cost efficiency. Option A wastes resources by reprocessing requests that already succeeded. Option C is incorrect — the Batches API does not automatically retry failed requests. Option D is unnecessarily expensive; the Batches API handles resubmissions the same as initial submissions, and switching to synchronous processing forfeits the 50% cost savings.

</details>

---
