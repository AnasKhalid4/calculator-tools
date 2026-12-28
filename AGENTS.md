# Project continuity

**First, open `docs/HANDOVER.md` and read "Do this first".** If a task there is still open and its date has come, tell Anas about it and ask whether to do it now, before starting anything else. Write to him in short, plain English.

Before making changes, read `docs/HANDOVER.md` (what to do next), `docs/ROADMAP.md` and `docs/PROJECT_MEMORY.md` (rules, decisions, open items). Follow `docs/ADD-A-TOOL-CHECKLIST.md` for tool work, `docs/AI-SEARCH.md` for how pages are written and `docs/PUBLISHING.md` for how pages and prices go live. GitHub does the regular work by itself: new pages go on the waiting list (`data/waiting-pages.json`), never straight into `data/public-pages.json`. It is a dated continuity record, not proof that remote state is still unchanged; verify the relevant current state before acting.

Preserve pre-existing uncommitted work. The user explicitly chose the existing Vercel/Nitro deployment for RealCostTools; do not migrate hosting based on starter files. Keep private analytics exports and credentials out of Git and public assets.
