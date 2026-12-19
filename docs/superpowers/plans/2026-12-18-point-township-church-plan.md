# Point Township Church Website Implementation Plan

> For agentic workers: use the Superpowers executing-plans workflow. Steps use checkboxes.

**Goal:** Publish a secure, accessible, interactive static website for Point Township Church of the Nazarene through GitHub Pages.

**Architecture:** Build a dependency-free site in public/, test it with Python standard-library tests and Node syntax validation, and deploy that directory through GitHub Actions.

**Tech Stack:** HTML5, CSS3, vanilla JavaScript, Python unittest/HTMLParser, GitHub Pages Actions.

**Spec:** docs/superpowers/specs/2026-12-18-point-township-church-design.md

## Global Constraints
- No JavaScript runtime dependencies or backend.
- Do not alter or delete the old source capture, ZIP, or license.
- Publish only public/.
- Include only verified identity, contact, address, and affiliation information.
- Label unknown weekly schedules as unconfirmed and direct visitors to call.
- Do not add fake forms or pretend public submission behavior.
- Use relative local assets and the GitHub Pages project URL.

## Review Focus
- Small-screen navigation must work by keyboard and pointer.
- Unknown service schedules must not be inferred from the old HTML capture.
- The two Mount Vernon listings must be distinguished and mapped accurately.
- No-JavaScript mode must retain contact and location information.
- The deploy workflow must publish only the reviewed public directory.

## Task 1 — Failing tests
Files: tests/test_site.py.
- [ ] Test identity, address, phone, Beyond The Walls distinction, schedule caveat, accessibility hooks, internal targets, no stale pastor/schedule copy, no fake submission, and Pages scope.
- [ ] Run python -m unittest discover -s tests -v and confirm the expected missing-site failure.

## Task 2 — Public website
Files: public/index.html, public/styles.css, public/app.js, public/assets/church-mark.svg, public/.nojekyll, public/robots.txt, public/sitemap.xml.
- [ ] Implement accessible responsive layout and useful no-JS fallback.
- [ ] Implement mobile menu, text scaling, map selector, copy-address feedback, and Scripture rotation.
- [ ] Run Python unit tests and node --check public/app.js.

## Task 3 — Deployment and docs
Files: .github/workflows/deploy-pages.yml and README.md.
- [ ] Add least-privilege workflow permissions and Pages artifact/deploy actions.
- [ ] Document edits, facts requiring confirmation, validation, and Settings → Pages activation.
- [ ] Run all tests and syntax checks.

## Task 4 — Review and release
- [ ] Review copy for stale or unsourced claims and verify all internal file/anchor targets.
- [ ] Commit on feat/official-church-site, inspect the diff, and open a PR to main.
- [ ] Merge after verification.
- [ ] Inspect the Pages workflow run and live URL; state any remaining manual Pages setting clearly.