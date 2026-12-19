#!/usr/bin/env python3
from __future__ import annotations

import json
import sqlite3
import tempfile
import unittest
from pathlib import Path

from build_database import build_database, is_facebook_video_url, public_content, safe_sermon_media_url


class ChurchDatabaseTests(unittest.TestCase):
    def test_facebook_embed_urls_must_be_real_video_permalink_shapes(self) -> None:
        self.assertTrue(is_facebook_video_url("https://www.facebook.com/pointtownship/videos/123456789/"))
        self.assertTrue(is_facebook_video_url("https://www.facebook.com/watch/?v=123456789"))
        self.assertTrue(is_facebook_video_url("https://fb.watch/abcDEF12/"))
        self.assertFalse(is_facebook_video_url("https://www.facebook.com/profile.php?id=100090267905359"))
        self.assertFalse(is_facebook_video_url("http://www.facebook.com/watch/?v=123456789"))
        self.assertFalse(is_facebook_video_url("https://example.com/watch/?v=123456789"))

    def test_sermon_media_accepts_safe_local_assets_and_https_only(self) -> None:
        self.assertEqual(safe_sermon_media_url("assets/sermon-media/sunday.mp4"), "assets/sermon-media/sunday.mp4")
        self.assertEqual(safe_sermon_media_url("assets/sermon-media/sermon.m4a"), "assets/sermon-media/sermon.m4a")
        self.assertEqual(safe_sermon_media_url("https://cdn.example.org/message.mp3"), "https://cdn.example.org/message.mp3")
        self.assertFalse(safe_sermon_media_url("../private/recording.mp4"))
        self.assertFalse(safe_sermon_media_url("assets/sermon-media/../../private.mp4"))
        self.assertFalse(safe_sermon_media_url("http://cdn.example.org/message.mp3"))
        self.assertFalse(safe_sermon_media_url("javascript:alert(1)"))

    def test_only_verified_and_consented_public_content_enters_database(self) -> None:
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            source = root / "source.json"
            output = root / "data" / "church.sqlite"
            fixture = {
                "facebook_page_url": "https://www.facebook.com/profile.php?id=100090267905359",
                "facebook_live_video_url": "",
                "current_pastor_name": "Rev. Bryan Thompson",
                "events": [
                    {"title": "Verified Event", "date": "2026-12-25", "status": "published", "verified_by_church": True},
                    {"title": "Unverified Event", "date": "2026-12-26", "status": "published", "verified_by_church": False},
                ],
                "sermons": [
                    {"title": "Approved Message", "media_url": "assets/sermon-media/sunday.mp4", "approved": True},
                    {"title": "Unapproved Message", "media_url": "https://example.org/private.mp3", "approved": False},
                ],
                "facebook_media": [
                    {"title": "Approved Live Replay", "video_url": "https://www.facebook.com/pointtownship/videos/123456789/", "media_type": "live_replay", "approved": True, "verified_by_church": True},
                    {"title": "Pending church-supplied video", "video_url": "https://www.facebook.com/bryan.thompson.5055/videos/2964711770567801/?idorvanity=502729457299309", "media_type": "video", "metadata_verified": False, "approved": True, "verified_by_church": True},
                    {"title": "Unverified Live Replay", "video_url": "https://www.facebook.com/pointtownship/videos/123456790/", "media_type": "live_replay", "approved": True, "verified_by_church": False},
                    {"title": "Page Link Is Not A Video", "video_url": "https://www.facebook.com/profile.php?id=100090267905359", "media_type": "video", "approved": True, "verified_by_church": True},
                ],
                "testimonies": [
                    {"title": "Grace in a hard season", "body": "A public approved testimony.", "display_name": "Church family", "approved": True, "consent_publication": True},
                    {"title": "Private draft", "body": "Must never enter the public database.", "status": "draft", "approved": False, "consent_publication": False},
                    {"title": "No publication consent", "body": "Must remain private.", "approved": True, "consent_publication": False},
                ],
            }
            source.write_text(json.dumps(fixture), encoding="utf-8")
            build_database(source, output)
            with sqlite3.connect(output) as connection:
                self.assertEqual(connection.execute("PRAGMA integrity_check").fetchone()[0], "ok")
                self.assertEqual(connection.execute("SELECT COUNT(*) FROM events").fetchone()[0], 1)
                self.assertEqual(connection.execute("SELECT COUNT(*) FROM sermons").fetchone()[0], 1)
                self.assertEqual(connection.execute("SELECT media_url FROM sermons").fetchone()[0], "assets/sermon-media/sunday.mp4")
                self.assertEqual(connection.execute("SELECT COUNT(*) FROM public_facebook_media").fetchone()[0], 2)
                self.assertEqual(connection.execute("SELECT metadata_verified FROM public_facebook_media WHERE title='Pending church-supplied video'").fetchone()[0], 0)
                self.assertEqual(connection.execute("SELECT COUNT(*) FROM public_testimonies").fetchone()[0], 1)
                self.assertEqual(connection.execute("SELECT title FROM public_testimonies").fetchone()[0], "Grace in a hard season")
                self.assertEqual(connection.execute("SELECT value FROM site_settings WHERE key='facebook_page_url'").fetchone()[0], fixture["facebook_page_url"])
                self.assertEqual(connection.execute("SELECT COUNT(*) FROM resource_links").fetchone()[0], 16)
                self.assertEqual(
                    connection.execute("SELECT url FROM resource_links WHERE resource_id='our-daily-bread-podcast'").fetchone()[0],
                    "https://www.odbm.org/en/podcasts",
                )
                self.assertEqual(
                    connection.execute("SELECT url FROM resource_links WHERE resource_id='odbm-bible-engagement'").fetchone()[0],
                    "https://www.odbm.org/en/church/bible-engagement",
                )
                self.assertEqual(
                    connection.execute("SELECT url FROM resource_links WHERE resource_id='artos-academy'").fetchone()[0],
                    "https://www.odbm.org/en/artos-academy",
                )

    def test_page_queries_execute_against_views(self) -> None:
        # Regression: views once omitted sort_order, breaking media/testimonies pages.
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory); source = root / "s.json"; output = root / "c.sqlite"
            source.write_text(json.dumps({"events": [], "sermons": [], "facebook_media": [], "testimonies": []}), encoding="utf-8")
            build_database(source, output)
            with sqlite3.connect(output) as connection:
                connection.execute("SELECT media_id,title,description,published_at,video_url,media_type,metadata_verified FROM public_facebook_media ORDER BY sort_order ASC,published_at DESC").fetchall()
                connection.execute("SELECT testimony_id, title, display_name, body, scripture, published_at FROM public_testimonies ORDER BY sort_order ASC, published_at DESC").fetchall()

    def test_public_content_filters_unapproved_and_testimonies(self) -> None:
        data = {
            "facebook_page_url": "https://www.facebook.com/profile.php?id=100090267905359",
            "pastor_welcome_approved": False,
            "pastor_welcome": {"title": "Draft", "body": "Unapproved draft body", "portrait": "", "approved": False},
            "events": [{"title": "Draft event", "date": "2026-12-24", "status": "draft", "verified_by_church": False}],
            "sermons": [], "gallery": [{"image": "assets/church-gallery/x.jpg", "approved": False}],
            "facebook_media": [],
            "testimonies": [{"title": "Private", "body": "secret", "approved": False, "consent_publication": False}],
        }
        public = public_content(data)
        self.assertEqual(public["events"], [])
        self.assertEqual(public["gallery"], [])
        self.assertEqual(public["testimonies"], [])
        self.assertEqual(public["pastor_welcome"]["body"], "")
        self.assertNotIn("secret", json.dumps(public))
        self.assertNotIn("Unapproved draft body", json.dumps(public))

    def test_empty_initial_content_builds_a_valid_database(self) -> None:
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            source = root / "source.json"
            output = root / "church.sqlite"
            source.write_text(json.dumps({
                "events": [], "sermons": [], "facebook_media": [], "testimonies": []
            }), encoding="utf-8")
            build_database(source, output)
            with sqlite3.connect(output) as connection:
                self.assertEqual(connection.execute("PRAGMA integrity_check").fetchone()[0], "ok")
                self.assertEqual(connection.execute("SELECT COUNT(*) FROM public_facebook_media").fetchone()[0], 0)
                self.assertEqual(connection.execute("SELECT COUNT(*) FROM public_testimonies").fetchone()[0], 0)


if __name__ == "__main__":
    unittest.main(verbosity=2)
