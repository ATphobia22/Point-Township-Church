# Point Township Church Official Website — Design

## Intent
Create the church's own maintainable public website in the existing ATphobia22/Point-Township-Church repository. The site welcomes first-time visitors, makes verified contact/location information useful, and provides accessible browser-side interactions.

## Goals
- A polished, mobile-first identity based on the repository's warm ivory, forest-green, sage, and brass palette.
- Clear paths to phone contact, directions, location information, and first-visit guidance.
- Semantic HTML, keyboard navigation, readable contrast, reduced-motion support, and useful metadata.
- Dependency-free GitHub Pages deployment.
- Preserve the existing HTML capture, ZIP archive, and license; publish only the reviewed public directory.

## Non-goals
- No backend, account system, visitor database, payment processing, public prayer wall, calendar sync, CRM, or analytics.
- No invented clergy biographies, weekly schedules, opening hours, email addresses, or amenity claims.
- No Redis, CMS, framework, paid design/media service, or third-party credentials.

## Anti-goals
- Do not publish possibly stale schedule details from the old HTML draft as verified information.
- Do not represent browser-local prayer requests as publicly shared or imply an RSVP was submitted.
- Do not remove original repository source material.
- Do not misrepresent synthetic media as authentic church content.

## Verified information constraints
- Church name: Point Township Church of the Nazarene.
- Primary listing: 12611 Bonebank Rd., Mount Vernon, IN 47620; phone (812) 838-5182.
- The official Southwest Indiana District directory lists Point Township and identifies Beyond The Walls as a parent-affiliated congregation.
- The denominational church directory associates Beyond The Walls with 424 Vine St., Mount Vernon, IN 47620.
- Weekly service times, office hours, current staff, and accessibility details are not confirmed for this release. Visitors are directed to call first.

## Approaches considered
1. **Dependency-free static website in public/ (selected).** Plain HTML, CSS, and JavaScript; GitHub Pages publishes only that directory through Actions. Lowest maintenance, no credentials or build toolchain, editable by church volunteers.
2. **Framework SPA (not selected).** React/Vite would add a package/build pipeline without material value for this small public information site.
3. **CMS/backend plus Redis or storage (not selected).** Enables dynamic forms and calendars but creates hosting, privacy, moderation, and data stewardship obligations that have not been approved or provisioned.

## Experience and visual direction
- Parchment #FAF8F4, forest #1F322B, brass #B67A34, sage #4A6B5C, deep ink #1F2421.
- Georgia/serif display headings paired with system sans-serif body text.
- Bold hero typography with an original inline cross/sun/path illustration, not an unverified photo of the building or congregation.
- Navigation: Welcome, Locations, First Visit, Community, FAQ.
- Location cards provide directions and phone contact; a location selector changes the directions target.
- A Scripture encouragement interaction cycles public-domain KJV verses.
- Native disclosure widgets implement FAQ behavior.
- Skip link, focus styling, text-size control, live announcements, and reduced-motion handling support accessibility.

## Architecture
- public/index.html: content, metadata, structured data, semantic landmarks, no-JS fallback.
- public/styles.css: responsive design tokens, layout, focus states, reduced-motion behavior.
- public/app.js: mobile nav, text sizing, location selector, copy-address helper, Scripture rotation.
- public/assets/church-mark.svg: original generic visual mark, not an official supplied logo.
- .github/workflows/deploy-pages.yml: GitHub Pages deploy workflow scoped to public/.
- tests/test_site.py: standard-library regression checks.
- README.md: editing, validation, deployment, and content governance guidance.

## Deployment
GitHub Actions deploys public/ on pushes to main and on manual workflow dispatch. Repository Settings → Pages must use GitHub Actions as the publishing source. No custom domain is assumed.

## Content items requiring church confirmation
A church-authorized editor should confirm worship times, pastoral/staff details, current ministry schedules, visitor accommodations, social accounts, and approved photography before adding them. They are intentionally omitted from this release.