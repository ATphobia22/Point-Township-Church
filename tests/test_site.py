from __future__ import annotations

import re
import unittest
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "public"


class MarkupInventory(HTMLParser):
    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.ids: set[str] = set()
        self.hrefs: list[str] = []
        self.srcs: list[str] = []
        self.text: list[str] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        values = dict(attrs)
        if values.get("id"):
            self.ids.add(values["id"] or "")
        if values.get("href"):
            self.hrefs.append(values["href"] or "")
        if values.get("src"):
            self.srcs.append(values["src"] or "")

    def handle_data(self, data: str) -> None:
        self.text.append(data)


class ChurchWebsiteContractTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.html = (PUBLIC / "index.html").read_text(encoding="utf-8")
        cls.css = (PUBLIC / "styles.css").read_text(encoding="utf-8")
        cls.js = (PUBLIC / "app.js").read_text(encoding="utf-8")
        cls.markup = MarkupInventory()
        cls.markup.feed(cls.html)
        cls.visible_text = " ".join(cls.markup.text)

    def test_core_church_identity_and_contact_are_present(self) -> None:
        self.assertIn("Point Township Church of the Nazarene", self.html)
        self.assertIn("12611 Bonebank Rd.", self.visible_text)
        self.assertIn("Mount Vernon, IN 47620", self.visible_text)
        self.assertIn("(812) 838-5182", self.visible_text)
        self.assertTrue(any(href.startswith("tel:+18128385182") for href in self.markup.hrefs))

    def test_parent_affiliated_beyond_the_walls_location_is_distinguished(self) -> None:
        self.assertIn("Beyond The Walls", self.visible_text)
        self.assertIn("424 Vine St.", self.visible_text)
        self.assertTrue(any("424+Vine+St" in href or "424%20Vine%20St" in href for href in self.markup.hrefs))
        self.assertRegex(self.visible_text, r"parent-affiliated|affiliated congregation")

    def test_unverified_schedules_are_not_published_as_facts(self) -> None:
        self.assertRegex(self.visible_text.lower(), r"call.{0,100}(confirm|current).{0,100}(time|schedule|details)")
        forbidden = ["9:00 a.m.", "9:45 a.m.", "6:45 p.m.", "Rev. Bryan Thompson", "Christmas Eve Service", "September – May"]
        for stale_claim in forbidden:
            with self.subTest(stale_claim=stale_claim):
                self.assertNotIn(stale_claim, self.visible_text)

    def test_accessibility_landmarks_and_controls_are_present(self) -> None:
        self.assertIn('lang="en"', self.html)
        self.assertIn('name="viewport"', self.html)
        self.assertIn('class="skip-link"', self.html)
        self.assertIn('aria-label="Primary navigation"', self.html)
        self.assertIn('aria-expanded="false"', self.html)
        self.assertIn('aria-live="polite"', self.html)
        self.assertIn("prefers-reduced-motion", self.css)
        self.assertIn(":focus-visible", self.css)

    def test_all_internal_anchor_targets_and_local_assets_exist(self) -> None:
        for href in self.markup.hrefs:
            if href.startswith("#") and len(href) > 1:
                with self.subTest(href=href):
                    self.assertIn(href[1:], self.markup.ids)
            elif href.startswith("./"):
                with self.subTest(href=href):
                    self.assertTrue((PUBLIC / href[2:]).is_file())
        for src in self.markup.srcs:
            if src.startswith("./"):
                with self.subTest(src=src):
                    self.assertTrue((PUBLIC / src[2:]).is_file())

    def test_interactive_script_contract_is_complete(self) -> None:
        expected_ids = ["menu-toggle", "primary-nav", "text-smaller", "text-larger", "location-select", "directions-link", "selected-location", "scripture-next", "scripture-text", "scripture-reference"]
        for element_id in expected_ids:
            with self.subTest(element_id=element_id):
                self.assertIn(element_id, self.markup.ids)
                self.assertIn(element_id, self.js)
        self.assertIn('data-copy="12611 Bonebank Rd., Mount Vernon, IN 47620"', self.html)
        self.assertIn('data-copy="424 Vine St., Mount Vernon, IN 47620"', self.html)
        self.assertIn("querySelectorAll('[data-copy]')", self.js)

    def test_there_are_no_fake_public_submission_or_persistence_flows(self) -> None:
        lowered = (self.html + self.js).lower()
        self.assertNotIn("localstorage", lowered)
        self.assertNotIn("rsvp", lowered)
        self.assertNotIn("donate now", lowered)
        self.assertNotRegex(self.html, r"<form\\b")

    def test_pages_artifact_is_scoped_to_public_directory(self) -> None:
        workflow = (ROOT / ".github" / "workflows" / "deploy-pages.yml").read_text(encoding="utf-8")
        self.assertIn("actions/checkout@v6", workflow)
        self.assertIn("actions/configure-pages@v5", workflow)
        self.assertIn("actions/upload-pages-artifact@v4", workflow)
        self.assertIn("actions/deploy-pages@v4", workflow)
        self.assertIn("path: ./public", workflow)
        self.assertIn("pages: write", workflow)
        self.assertIn("id-token: write", workflow)

    def test_required_static_metadata_exists(self) -> None:
        self.assertIn('name="description"', self.html)
        self.assertIn('property="og:title"', self.html)
        self.assertIn('type="application/ld+json"', self.html)
        self.assertTrue((PUBLIC / ".nojekyll").is_file())
        self.assertTrue((PUBLIC / "robots.txt").is_file())
        self.assertTrue((PUBLIC / "sitemap.xml").is_file())


if __name__ == "__main__":
    unittest.main(verbosity=2)