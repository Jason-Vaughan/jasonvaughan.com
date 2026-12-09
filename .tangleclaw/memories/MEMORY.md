**Open / next session:**
- **GitHub Pages CI:** Resolve Issue #179, where Playwright 1.60 does not support the workflow's Ubuntu 26.04 runner; the Vercel production deployment is healthy.
- **Portfolio organization:** Finish the graphic-design portfolio setup and compile the active public links into a bookmarkable list for the operator.
- **Feature backlog:** Evaluate or implement Issue #23 (`[feature] Add crypto tipping option (Coinbase Commerce)`).
- **Stale remote branch cleanup:** Confirm with operator whether remote branch `wrap/20260704013649-jasonvaughancomportfolio` (which has no open PR) should be retired.
- **PAT rotation reminder:** `STATS_COLLECTOR_TOKEN` and `OPENAI_ADMIN_KEY` need manual rotation before they expire.

## Last Session (2026-12-09 — Virtual Interview Resilience and Wrap Curation)

**What shipped:**
- Merged PR #178 (`@825d2d0`) and closed Issue #177, hardening the embedded virtual interview with bounded Gemini retries, a fallback model, graceful embedding-retrieval degradation, a 25-second browser timeout, and a Retry action that resubmits without duplicating the visitor's message.
- Validated the focused resilience tests and the live Vercel deployment. The separate GitHub Pages workflow failure is captured in Issue #179 rather than conflated with the interview fix.
- Added the changelog fragment for the reliability fix and graduated all 11 auto-stubbed `FEATURES.md` entries into their existing categories for the wrap commit.

**What was learned:**
- Provider-side retries are insufficient for an embedded chat: the browser also needs a bounded wait and an explicit recovery path so a stalled request cannot leave the interface spinning forever.
- Embedding retrieval is enrichment, not a hard dependency; allowing the base interview prompt to continue keeps the experience available during retrieval outages.
- Playwright 1.60 currently rejects the GitHub Pages workflow's Ubuntu 26.04 environment, while the same application deploys successfully to Vercel; track that runner incompatibility independently in Issue #179.
