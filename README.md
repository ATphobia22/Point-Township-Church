# Point Township Church of the Nazarene

Official website source for Point Township Church of the Nazarene in Mount Vernon, Indiana.

**Public site:** https://atphobia22.github.io/Point-Township-Church/ (available after Pages is enabled and the first deployment succeeds).

## Website source
The deployable site is in public/:
- public/index.html — content, metadata, locations, and FAQ.
- public/styles.css — responsive design system.
- public/app.js — accessible navigation, location selector, text sizing, address copying, and Scripture rotation.
- public/assets/church-mark.svg — an original generic mark, not a church-supplied official logo.

The previous large HTML capture and ZIP archive remain in the repository as source/history. The Pages workflow does not publish them.

## Verified public information
The Southwest Indiana District directory lists Point Township at 12611 Bonebank Rd., Mount Vernon, IN 47620 and publishes (812) 838-5182. It also lists Beyond The Walls as a parent-affiliated congregation of Point Township. The denominational church directory associates Beyond The Walls with 424 Vine St., Mount Vernon, IN 47620.

This release intentionally omits weekly worship times, office hours, current staff names, and accessibility claims because these details were not confirmed for this release. Update only after a church-authorized representative verifies them. Visitors are directed to call before travelling.

## Local verification
There is no package manager or external build dependency. Run:
    python -m unittest discover -s tests -v
    node --check public/app.js

Open public/index.html in a local browser for review. All local assets use relative paths and are deployed from public/.

## GitHub Pages deployment
The workflow at .github/workflows/deploy-pages.yml deploys public/ on pushes to main and manual workflow dispatch.
1. Open repository Settings → Pages.
2. Under Build and deployment, set Source to GitHub Actions.
3. Merge the website to main, or run Actions → Deploy church website to GitHub Pages → Run workflow.
4. Confirm the latest run succeeds and open the Pages URL shown by the deployment job.
5. Enable Enforce HTTPS under Settings → Pages when available.

The workflow uses official GitHub Pages artifact/deploy actions with least-privilege repository permissions. It does not publish the old HTML capture or repository ZIP.

## Editorial and privacy guidance
- Confirm service times, events, pastoral/staff information, programs, accessibility arrangements, social accounts, and approved photography with church leadership before publishing.
- Use church-owned photos only after obtaining permission from people pictured and confirming usage rights.
- Do not add public prayer-request or visitor-registration forms without an approved secure backend, moderator, privacy notice, and retention policy.
- Never place passwords, private keys, donation credentials, or personal information in this public repository.
- Keep the site simple and current; update the information people need before they travel.