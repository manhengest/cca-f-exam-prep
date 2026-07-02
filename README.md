# Claude Certified Architect Exam Prep

> **Course Access**: [Claude Certified Architect - Foundations Exam Access](https://anthropic.skilljar.com/accounts/profile/?next=/claude-certified-architect-foundations-access-request/437129)

Study materials for Claude Certified Architect certification.

## Quick Start

1. **Open the study dashboard**: [`web/index.html`](web/index.html) (or your deployed GitHub Pages URL)
2. Run `npm run build` to regenerate JSON data from markdown sources
3. Follow the 7-day course modules, flashcards, and practice questions

## Study Site

The `web/` folder is a static study site with:

| Page | Purpose |
|------|---------|
| [`web/index.html`](web/index.html) | 7-day dashboard with schedule, progress, weak-area hints |
| [`web/reader.html`](web/reader.html) | Mobile-friendly course reader with Mermaid diagrams |
| [`web/flashcards.html`](web/flashcards.html) | 37 learning cards with spaced repetition |
| [`web/practice.html`](web/practice.html) | 256 practice questions, exam simulation |
| [`web/anti-patterns.html`](web/anti-patterns.html) | Anti-pattern reference list |
| [`web/checklist.html`](web/checklist.html) | Day 7 pre-exam checklist (57 items) |

Progress is saved in `localStorage` under key `cca-prep-v1`.

## Folder Structure

- **`course/`** — 7-day course modules
- **`exam-prep/`** — Practice questions and official exam guide
- **`study-guides/`** — Learning cards source markdown
- **`data/`** — Generated JSON (run `npm run build`)
- **`web/`** — Static study site
- **`scripts/`** — Content build pipeline

## Build & Deploy

```bash
npm run build        # Parse markdown → data/*.json
npm run deploy:docs  # Copy web/, data/, course/ → docs/
```

GitHub Actions (`.github/workflows/pages.yml`) builds and deploys `docs/` to GitHub Pages on push to main.

## Resources

- [Claude Code Cheat Sheet](https://cc.storyfox.cz/) — CLI commands, shortcuts, MCP, slash commands
