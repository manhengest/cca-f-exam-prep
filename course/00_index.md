# CCAF Study Plan — 7 Days × 4h

## Exam Quick Facts

| Item | Value |
|---|---|
| Format | 60 multiple-choice, 1 correct + 3 distractors |
| Passing score | 720 / 1000 (scaled) |
| Scenarios | 4 of 6 presented at random |
| Retakes | None — one attempt only |
| Results | Email within 2 business days |

## Domain Weights

```mermaid
pie title CCAF Exam Domain Weights
    "D1 Agentic Architecture & Orchestration" : 27
    "D3 Claude Code Configuration & Workflows" : 20
    "D4 Prompt Engineering & Structured Output" : 20
    "D2 Tool Design & MCP Integration" : 18
    "D5 Context Management & Reliability" : 15
```

| Domain | Weight | Day(s) |
|---|---|---|
| D1 — Agentic Architecture & Orchestration | 27% | 1–2 |
| D3 — Claude Code Configuration & Workflows | 20% | 3 |
| D4 — Prompt Engineering & Structured Output | 20% | 4 |
| D2 — Tool Design & MCP Integration | 18% | 5 |
| D5 — Context Management & Reliability | 15% | 6 |
| Integration + Anti-patterns + Practice Exam | review | 7 |

## The 6 Exam Scenarios (4 will appear)

```mermaid
flowchart LR
    subgraph Scenarios
        S1[S1: Customer Support<br>Resolution Agent]
        S2[S2: Code Generation<br>with Claude Code]
        S3[S3: Multi-Agent<br>Research System]
        S4[S4: Developer<br>Productivity]
        S5[S5: Claude Code<br>for CI/CD]
        S6[S6: Structured<br>Data Extraction]
    end

    D1([D1 Agentic<br>27%])
    D2([D2 Tool/MCP<br>18%])
    D3([D3 Claude Code<br>20%])
    D4([D4 Prompt Eng<br>20%])
    D5([D5 Context<br>15%])

    S1 --- D1
    S1 --- D2
    S1 --- D5
    S2 --- D3
    S2 --- D5
    S3 --- D1
    S3 --- D2
    S3 --- D5
    S4 --- D2
    S4 --- D3
    S4 --- D1
    S5 --- D3
    S5 --- D4
    S6 --- D4
    S6 --- D5

    style D1 fill:#c0392b,color:#fff
    style D2 fill:#8e44ad,color:#fff
    style D3 fill:#27ae60,color:#fff
    style D4 fill:#2980b9,color:#fff
    style D5 fill:#e67e22,color:#fff
```

| # | Scenario | Primary Domains |
|---|---|---|
| S1 | Customer Support Resolution Agent | D1, D2, D5 |
| S2 | Code Generation with Claude Code | D3, D5 |
| S3 | Multi-Agent Research System | D1, D2, D5 |
| S4 | Developer Productivity with Claude | D2, D3, D1 |
| S5 | Claude Code for CI/CD | D3, D4 |
| S6 | Structured Data Extraction | D4, D5 |

## Master Anti-Pattern List (memorise before exam)

These are the wrong-answer traps across all domains:

1. Parsing natural language to determine loop termination — use `stop_reason`
2. Arbitrary iteration caps as the primary stopping mechanism
3. Checking assistant text content as a completion indicator
4. Prompt-based enforcement for critical business rules — use hooks
5. Same-session self-review (reasoning bias is retained)
6. 18 tools per agent instead of 4–5 (degrades selection accuracy)
7. Sentiment-based escalation (sentiment ≠ complexity)
8. Aggregate accuracy metrics masking per-document-type failures
9. Generic error responses ("search unavailable") — always include structured context
10. `CLAUDE_HEADLESS` env var or `--batch` flag in CI — neither exists; use `-p`
11. Subagents inheriting parent context automatically — they don't, pass explicitly
12. Multiple Task calls across separate turns for parallelism — emit in a single response

## Official Sources (primary references throughout all days)

- **Exam Guide PDF**: https://everpath-course-content.s3-accelerate.amazonaws.com/instructor%2F8lsy243ftffjjy1cx9lm3o2bw%2Fpublic%2F1773274827%2FClaude+Certified+Architect+%E2%80%93+Foundations+Certification+Exam+Guide.pdf
- **Claude Code docs root**: https://docs.anthropic.com/en/docs/claude-code
- **Agent SDK**: https://docs.anthropic.com/en/docs/claude-code/sdk
- **MCP in Claude Code**: https://docs.anthropic.com/en/docs/claude-code/mcp
- **CLAUDE.md reference**: https://docs.anthropic.com/en/docs/claude-code/memory
- **Tool use (API)**: https://docs.anthropic.com/en/docs/build-with-claude/tool-use
- **Message Batches API**: https://docs.anthropic.com/en/docs/build-with-claude/message-batches
- **Claude Code CLI reference**: https://docs.anthropic.com/en/docs/claude-code/cli-reference
- **Hooks**: https://docs.anthropic.com/en/docs/claude-code/hooks
- **Settings & permissions**: https://docs.anthropic.com/en/docs/claude-code/settings
- **Skills**: https://docs.anthropic.com/en/docs/claude-code/skills-tutorial
- **Practice exam**: linked from your Skilljar course page

## Daily Schedule Template

| Block | Time | Activity |
|---|---|---|
| Morning | 0:00–1:30 | Read official docs sections for the day |
| Morning | 1:30–2:00 | Summarise key decisions/rules in your own words |
| Afternoon | 2:00–3:30 | Work through day's exercises |
| Afternoon | 3:30–4:00 | Review answer explanations; flag gaps |
