# CLAUDE.md

Instructions for Claude Code sessions working in this repository.

## Read first

`docs/README.md` indexes the six project documents: product requirements, technical requirements, app flow, design brief, backend schema & data access, and implementation plan. Read the ones relevant to the task before changing anything. `docs/06-IMPLEMENTATION_PLAN.md` says what's done and what's next; `docs/PROJECT_CONTEXT.md` has accounts and runbooks.

## Keep the documents current (required)

Every change that affects a feature, tool or dependency, page or flow, design rule, data or schema, access, or build order **must update the matching document(s) in `docs/` in the same commit**. Follow the table in `docs/README.md`, and update each touched document's "Last updated" date. A change without its document update is incomplete.

## Hard rules

- **Art and therapy stay separate.** No links, mentions, shared lists, analytics or accounts connecting this site to Laury's therapy practice.
- **No personal data in Sanity** (the dataset is public).
- **Never commit secrets.** Runtime secrets go in Cloudflare (`npx wrangler secret put`).
- **Extend, don't rebuild.** Keep the stack in `docs/02-TECHNICAL_REQUIREMENTS.md`; ask before adding a service or a heavy dependency.
- **Before pushing:**
  1. `npx astro check` (0 errors) and `npx astro build`.
  2. For UI changes: screenshots at 1440×900 and 390×844.
  3. For checkout or webhook changes: a Stripe test-mode purchase.
- The `docs/references/` photos are third-party and must never appear on the site.
