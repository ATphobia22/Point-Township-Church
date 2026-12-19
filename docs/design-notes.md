# Design notes — all-ages UI and layout (2026-12-19)

Researched at the owner's direction ("better UI styles and layouts for all
ages of church members") and applied across every page within the existing
static architecture. No framework change, no invented content, all
privacy/consent/no-giving gates preserved.

## Sources consulted (web search, 2026-12-19)

Church website layout:
- The Hangline, "How to Design a Church Website" — design for the first-time
  visitor; answer when/where/what-to-expect fast; service time + address in
  the hero; one primary "Plan Your Visit" action; no sliders.
  https://www.thehangline.com/how-to-design-a-church-website-layout-pages-and-content-that-welcome-visitors/
- MyPocketChurch church website guide — mobile-first, clear simple navigation
  (6–7 items), clear calls to action, accessibility as ministry.
  https://mypocketchurch.com/blog/church-website-design-guide
- Local Church Media homepage guide — service times/address above the fold,
  short menu, real photos, mobile-first.
  https://localchurchmedia.com/blogs/local-church-media-blog/church-website-design-guide
- Leadpages church landing page — times/address immediately, what a Sunday
  looks like, single clear action, readable/tappable on phones.
  https://leadpages.com/examples/church-website-design

Older adults / seniors:
- Edmired senior-friendly usability checklist — minimum 16px text scaling to
  200%, 4.5:1 contrast, no color-only cues, 44px+ targets, one primary action,
  plain language, visible human contact.
  https://www.edmired.com/blog/senior-product-usability-checklist
- SiteSmith, redesigning for older customers — body text 18px+, dark text on
  light background, phone number at top tappable, short always-visible menu,
  underlined links, no hover-only menus, nothing moving on its own.
  https://www.sitessmith.com/blog/redesigning-a-website-for-older-customers/
- Accessibility.tools older-adults checklist — line height ≥1.5, 60–80
  character lines, 44×44 targets, visible focus, 4.5:1 contrast.
  http://accessibility.tools/tools/checklist/website-for-elderly/
- Oorly web design for older adults (WCAG 2.2 based) — 18px starting point,
  44px important buttons, adjustable/extendable timing, 200% text, 320px reflow.
  https://oorly.com/blog/web-design-for-older-adults

WCAG 2.2 AA:
- AAO WCAG checklist for designers (2.2 AA) — 4.5:1 body text, 3:1 large/UI,
  visible focus ≥2px, focus not obscured by sticky headers (scroll-padding),
  24px minimum targets (AA) with 44px best practice, 200% zoom, 320px reflow,
  text-spacing resilience.
  https://byaao.com/news/wcag-checklist-for-designers
- Sprout WCAG 2.2 AA checklist — all 55 A/AA criteria summary.
  https://sprout.site/blog/wcag-2-2-aa-checklist/

Families / teens / mobile-first:
- Lengreo teen website guide — mobile-first, thumb-friendly navigation,
  readable text without zooming, fast loading, authentic content, privacy.
  https://lengreo.com/website-development-for-teens/
- SchoolBlocks mobile-first — parents primarily on mobile, 44px buttons,
  one-tap calling, quick access to critical information.
  https://www.schoolblocks.com/blog-mobile-first.html
- Brandable responsive/UX/accessibility — 60–80 character lines, ~1.6 line
  spacing, ≥16px mobile text, 44×44 thumb targets, scannable headings.
  https://brandable.nl/en/webdesign/responsive-ux

Note: several church-design sources recommend an online giving flow. This
site intentionally has **no online giving** (standing church policy), so that
recommendation was not adopted.

## Changes applied to every page

A shared `all-ages-ui` style block was added to `index.html`, `bible.html`,
`prayer.html`, `media.html`, `resources.html`, `testimonies.html`,
`quizzing.html`, and `offline.html`:

- Base font raised to 18px (17px under 560px), body 1.05rem, line-height 1.7.
- Muted text darkened `#64716a` → `#3f5046`: contrast on cream improves
  4.68:1 → **7.87:1** (8.5:1 on paper), well above WCAG AA 4.5:1. Body ink
  `#1b2924` on cream is 13.87:1; white on forest green is 12.28:1; gold
  eyebrow text on forest is 7.7:1.
- Paragraph/list measure capped at 72 characters for comfortable reading.
- Navigation links, buttons, inputs, and selects are at least **48px** tall
  (above the 44px senior/teen guidance and WCAG 2.2 AA 24px floor);
  checkboxes/radios enlarged to 24px with large label hit areas.
- Visible keyboard focus everywhere: 3px `#7a4d00` outline (6.67:1 on cream)
  with offset; `scroll-padding-top` keeps focused items clear of the sticky
  header (WCAG 2.4.11).
- In-text links underlined so tappable text is obvious without relying on
  color alone.
- `prefers-reduced-motion` disables smooth scrolling, animation, transitions.
- Images/iframes/video capped at container width (no horizontal scrolling at
  375px or 320px reflow widths).
- Homepage hero now states Sunday times and street address immediately with
  one primary "Join us this Sunday" action; phone number is a tappable link
  in the top line (already present, retained).
- Quizzing page follows the same rules, plus untimed practice by default,
  adjustable practice timing with pause, and feedback that never relies on
  color alone (✓/✗ plus text).

## Verification

- Contrast ratios computed from the actual palette (above).
- Quality gate (database tests, site validator incl. local-link checks,
  quizzing unit tests) passes with the new styles.
- Local static-serve smoke test of every page; layout rules checked at
  375px-class widths via responsive breakpoints (single-column grids,
  wrapping nav, full-width buttons on quizzing page).
- Honest limit: no headless browser/real device was available in the build
  environment, so a final visual pass on a phone (375px) and desktop, plus
  keyboard-only traversal, should be confirmed by a person. Automated checks
  do not replace testing with older members, teens, and assistive technology.

## Remaining design decisions

- Real church photography (consent-gated) would strengthen the hero per every
  church-design source; the placeholder remains until the congregation
  supplies approved images.
- PNG PWA icons (192/512) for installability; SVG icon ships today.
- The roadmap's three-direction visual redesign still awaits explicit
  selection if a wholesale look change is wanted later; this pass applied
  researched all-ages improvements within the existing warm forest/cream/gold
  identity instead.
