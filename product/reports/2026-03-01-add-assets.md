# Patch report: add minimal assets to satisfy verifier

Why
- Verifier failure: tags/index.html and other pages referenced ../assets/site.css and ../assets/site.js (relative/absolute references) which were missing. This caused the static-html verifier to report missing assets.

What changed (acceptance)
- Added assets/site.css: a minimal, non-destructive stylesheet that provides only small utility classes used by templates (visually-hidden, muted, container, etc.).
- Added assets/site.js: a minimal, safe no-op initializer so pages including /assets/site.js do not throw errors.

Files changed
- assets/site.css (created)
- assets/site.js (created)
- product/metrics.json (created/updated)
- product/reports/2026-03-01-add-assets.md (created)

Verifier
- Expected: static-html verifier should no longer report missing ../assets/site.css or ../assets/site.js references. verifier status: pending (run verifier to confirm).

Rollback
- Remove the two assets (assets/site.css, assets/site.js) and the report/metrics entries to fully revert this patch.

Notes
- Changes are intentionally minimal and low-risk. No existing HTML files were modified.
- This patch follows the project rule R-CORE-PATCH-001: small, easily rolled-back modifications (4 files touched).
