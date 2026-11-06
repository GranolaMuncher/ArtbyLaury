# Project documents

The six living documents for artbylaury.com. **They describe the site as it is, and must be updated in the same change as any code, content-model, service or scope change.**

| # | Document | Answers |
|---|---|---|
| 01 | [Product requirements](01-PRODUCT_REQUIREMENTS.md) | What we're building, feature by feature, and its status |
| 02 | [Technical requirements](02-TECHNICAL_REQUIREMENTS.md) | Which tools, versions, services, env vars and rules |
| 03 | [App flow](03-APP_FLOW.md) | Every page and how people move through them |
| 04 | [Design brief](04-DESIGN_BRIEF.md) | How every screen stays on brand |
| 05 | [Backend schema & data access](05-BACKEND_SCHEMA.md) | Where data (especially client data) lives and who sees it |
| 06 | [Implementation plan](06-IMPLEMENTATION_PLAN.md) | Build order, status, and what we're waiting on |

**Supporting material:**
- [PROJECT_CONTEXT.md](PROJECT_CONTEXT.md): setup history, accounts and runbooks.
- [GALLERY_AUDIT.md](GALLERY_AUDIT.md): the 2026-10-11 audit against the walkthrough brief (historical; the walkthrough was removed 2026-10-14).
- [IMAGE_PIPELINE.md](IMAGE_PIPELINE.md): plan for turning the 3 GB Scale Up Art masters into print and web files (saved for later).
- [ROOM_PROMPTS.md](ROOM_PROMPTS.md): Nano Banana prompts for room images (obsolete; kept for the record).
- `references/`: room reference photos. **Third-party: for reference only, never on the site.**

## Updating rule

| When you change… | Update |
|---|---|
| A feature, its behaviour or status | 01 (and 06 status) |
| A dependency, service, version, env var or security rule | 02 |
| A page, route or step in a flow | 03 |
| Colours, fonts, components or motion | 04 (and `src/styles/themes.css`) |
| A Sanity schema, Stripe metadata, stored data or who has access | 05 (and `/privacy` if client data changes) |
| Build order, a finished task, or a new blocker | 06 |

Put the new date in the document's "Last updated" line.
