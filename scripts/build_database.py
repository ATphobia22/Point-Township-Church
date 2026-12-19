#!/usr/bin/env python3
"""Build the public, read-only SQLite catalogue consumed by the church website.

Source of truth: content/site-content.json. Only church-approved, publication-consented
records are copied into public media/testimony tables. GitHub Pages serves the database
as a static download; it is never a writable public submission endpoint.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import os
import sqlite3
import tempfile
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
DEFAULT_SOURCE = ROOT / "content" / "site-content.json"
DEFAULT_SCHEMA = ROOT / "db" / "schema.sql"
DEFAULT_OUTPUT = ROOT / "data" / "church.sqlite"
DEFAULT_PUBLIC_CONTENT = ROOT / "content" / "site-content.public.json"
ALLOWED_FACEBOOK_HOSTS = {"facebook.com", "www.facebook.com", "m.facebook.com", "fb.watch"}


def read_json(path: Path) -> dict:
    try:
        value = json.loads(path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        raise ValueError(f"Unable to read valid JSON from {path}: {exc}") from exc
    if not isinstance(value, dict):
        raise ValueError(f"{path} must contain a JSON object.")
    return value


def list_value(data: dict, key: str) -> list[dict]:
    value = data.get(key, [])
    if not isinstance(value, list):
        raise ValueError(f"content.site-content.json: {key} must be an array.")
    if any(not isinstance(item, dict) for item in value):
        raise ValueError(f"content.site-content.json: every {key} entry must be an object.")
    return value


def text(value: object, default: str = "") -> str:
    return value.strip() if isinstance(value, str) else default


def truth(value: object) -> bool:
    return value is True


def safe_https_url(value: object) -> str:
    candidate = text(value)
    if not candidate:
        return ""
    parsed = urlsplit(candidate)
    if parsed.scheme != "https" or not parsed.hostname or parsed.username or parsed.password:
        return ""
    return candidate


def safe_sermon_media_url(value: object) -> str:
    """Allow HTTPS hosts or a safe repository-local sermon media path."""
    candidate = text(value)
    if not candidate:
        return ""
    parsed = urlsplit(candidate)
    if parsed.scheme == "https" and parsed.hostname and not parsed.username and not parsed.password:
        return candidate
    if (
        parsed.scheme == ""
        and parsed.netloc == ""
        and parsed.query == ""
        and parsed.fragment == ""
        and candidate.startswith("assets/sermon-media/")
        and ".." not in candidate.split("/")
        and candidate.lower().endswith((".mp4", ".webm", ".mp3", ".m4a", ".ogg", ".wav"))
    ):
        return candidate
    return ""

def is_facebook_video_url(value: object) -> bool:
    candidate = safe_https_url(value)
    if not candidate:
        return False
    parsed = urlsplit(candidate)
    host = (parsed.hostname or "").lower()
    if host not in ALLOWED_FACEBOOK_HOSTS:
        return False
    path = parsed.path.lower()
    if host == "fb.watch":
        return len(path.strip("/")) > 3
    return (
        "/videos/" in path
        or path.startswith("/watch")
        or path == "/video.php"
        or path.startswith("/reel/")
        or path.startswith("/share/v/")
        or path.startswith("/share/r/")
    )


def stable_id(prefix: str, item: dict, identity: str) -> str:
    supplied = text(item.get("id"))
    if supplied:
        return supplied[:96]
    digest = hashlib.sha256(identity.encode("utf-8")).hexdigest()[:24]
    return f"{prefix}_{digest}"


def _sort_order(item: dict, index: int) -> int:
    value = item.get("sort_order")
    if value is None:
        return index
    try:
        return int(value)
    except (TypeError, ValueError):
        print(f"warning: ignoring non-numeric sort_order {value!r}; using position {index}")
        return index


def public_content(data: dict) -> dict:
    """Filtered copy safe to serve: approval/consent gates applied, no testimonies."""
    pastor = data.get("pastor_welcome") if isinstance(data.get("pastor_welcome"), dict) else {}
    pastor_ok = truth(data.get("pastor_welcome_approved")) and truth(pastor.get("approved"))
    return {
        "facebook_page_url": safe_https_url(data.get("facebook_page_url")),
        "facebook_live_video_url": safe_https_url(data.get("facebook_live_video_url")) if is_facebook_video_url(data.get("facebook_live_video_url")) else "",
        "current_pastor_name": text(data.get("current_pastor_name")),
        "current_pastor_title": text(data.get("current_pastor_title")),
        "pastor_welcome_approved": pastor_ok,
        "pastor_welcome": {
            "title": text(pastor.get("title")) if pastor_ok else "",
            "body": text(pastor.get("body")) if pastor_ok else "",
            "portrait": text(pastor.get("portrait")) if pastor_ok else "",
            "approved": pastor_ok,
        },
        "events": [e for e in list_value(data, "events") if e.get("status") == "published" and truth(e.get("verified_by_church"))],
        "sermons": [s for s in list_value(data, "sermons") if truth(s.get("approved")) and safe_sermon_media_url(s.get("media_url"))],
        "gallery": [g for g in list_value(data, "gallery") if truth(g.get("approved"))],
        "facebook_media": [m for m in list_value(data, "facebook_media") if truth(m.get("approved")) and truth(m.get("verified_by_church")) and is_facebook_video_url(m.get("video_url"))],
        "testimonies": [],
    }


def write_public_content(source_path: Path = DEFAULT_SOURCE, output_path: Path = DEFAULT_PUBLIC_CONTENT) -> Path:
    data = read_json(source_path)
    output_path.parent.mkdir(parents=True, exist_ok=True)
    output_path.write_text(json.dumps(public_content(data), indent=2) + "\n", encoding="utf-8")
    return output_path


def build_database(source_path: Path = DEFAULT_SOURCE, output_path: Path = DEFAULT_OUTPUT) -> Path:
    data = read_json(source_path)
    schema = DEFAULT_SCHEMA.read_text(encoding="utf-8")
    events = list_value(data, "events")
    sermons = list_value(data, "sermons")
    media = list_value(data, "facebook_media")
    testimonies = list_value(data, "testimonies")
    output_path.parent.mkdir(parents=True, exist_ok=True)

    fd, temporary_name = tempfile.mkstemp(prefix="church-", suffix=".sqlite", dir=output_path.parent)
    os.close(fd)
    temporary_path = Path(temporary_name)
    try:
        connection = sqlite3.connect(temporary_path)
        try:
            connection.execute("PRAGMA foreign_keys = ON")
            connection.executescript(schema)
            connection.execute("PRAGMA application_id = 1346650707")
            connection.execute("PRAGMA user_version = 1")

            settings = {
                "facebook_page_url": safe_https_url(data.get("facebook_page_url")),
                "facebook_live_video_url": (
                    safe_https_url(data.get("facebook_live_video_url"))
                    if is_facebook_video_url(data.get("facebook_live_video_url")) else ""
                ),
                "current_pastor_name": text(data.get("current_pastor_name")),
                "current_pastor_title": text(data.get("current_pastor_title")),
            }
            connection.executemany(
                "INSERT INTO site_settings(key, value) VALUES (?, ?)",
                sorted(settings.items()),
            )
            connection.executemany(
                "INSERT INTO metadata(key, value) VALUES (?, ?)",
                [
                    ("schema_version", "1"),
                    ("generated_at_utc", datetime.now(timezone.utc).isoformat(timespec="seconds")),
                    ("source_file", "content/site-content.json"),
                    ("publication_policy", "Church approval and explicit consent required for public stories; verified URL required for Facebook media."),
                ],
            )

            for item in events:
                if item.get("status") != "published" or not truth(item.get("verified_by_church")):
                    continue
                title = text(item.get("title"))
                date = text(item.get("date"))
                if not title or not date:
                    continue
                identity = text(item.get("id")) or f"{title}|{date}|{text(item.get('location'))}"
                connection.execute(
                    """INSERT INTO events
                    (event_id,title,event_date,start_time,end_time,location,description,source_url,verified_by_church)
                    VALUES (?,?,?,?,?,?,?,?,1)""",
                    (
                        stable_id("event", item, identity), title, date,
                        text(item.get("start_time")), text(item.get("end_time")),
                        text(item.get("location")), text(item.get("description")),
                        safe_https_url(item.get("source_url")),
                    ),
                )

            for item in sermons:
                if not truth(item.get("approved")):
                    continue
                title = text(item.get("title"))
                media_url = safe_sermon_media_url(item.get("media_url"))
                if not title or not media_url:
                    continue
                identity = text(item.get("id")) or f"{title}|{media_url}"
                connection.execute(
                    """INSERT INTO sermons
                    (sermon_id,title,speaker,sermon_date,scripture,media_url,platform,description,approved)
                    VALUES (?,?,?,?,?,?,?,?,1)""",
                    (
                        stable_id("sermon", item, identity), title, text(item.get("speaker")),
                        text(item.get("date")), text(item.get("scripture")), media_url,
                        text(item.get("platform")), text(item.get("description")),
                    ),
                )

            for index, item in enumerate(media):
                if not truth(item.get("approved")) or not truth(item.get("verified_by_church")):
                    continue
                title = text(item.get("title"))
                video_url = text(item.get("video_url"))
                if not title or not is_facebook_video_url(video_url):
                    continue
                media_type = text(item.get("media_type"))
                if not media_type:
                    print(f"warning: skipping Facebook media without media_type: {title}")
                    continue
                if media_type not in {"live_replay", "video", "reel"}:
                    raise ValueError(f"Unsupported Facebook media_type: {media_type}")
                identity = text(item.get("id")) or video_url
                connection.execute(
                    """INSERT INTO facebook_media
                    (media_id,title,description,published_at,video_url,media_type,metadata_verified,verified_by_church,approved,sort_order)
                    VALUES (?,?,?,?,?,?,?,1,1,?)""",
                    (
                        stable_id("facebook", item, identity), title,
                        text(item.get("description")), text(item.get("published_at")),
                        video_url, media_type, int(truth(item.get("metadata_verified"))),
                        _sort_order(item, index),
                    ),
                )

            for index, item in enumerate(testimonies):
                if not (truth(item.get("approved")) and truth(item.get("consent_publication"))):
                    continue
                title = text(item.get("title"))
                body = text(item.get("body"))
                if not title or not body:
                    continue
                identity = text(item.get("id")) or f"{title}|{body}"
                connection.execute(
                    """INSERT INTO testimonies
                    (testimony_id,title,display_name,body,scripture,published_at,consent_publication,approved,sort_order)
                    VALUES (?,?,?,?,?,?,1,1,?)""",
                    (
                        stable_id("testimony", item, identity), title,
                        text(item.get("display_name"), "Church family") or "Church family",
                        body, text(item.get("scripture")), text(item.get("published_at")),
                        _sort_order(item, index),
                    ),
                )

            resources = [
                ("nazarene-faith", "Nazarene Articles of Faith", "https://nazarene.org/resources/articles-of-faith/", "doctrine", 1),
                ("nazarene-manual", "2023 Manual resource library", "https://resources.nazarene.org/index.php/s/KGiJra8WZQjjZwb?dir=/&editing=false&openfile=true", "doctrine", 2),
                ("daily-bread", "Our Daily Bread", "https://odb.org/", "devotional", 3),
                ("our-daily-bread-podcast", "Our Daily Bread Podcast", "https://www.odbm.org/en/podcasts", "podcast", 4),
                ("odbm-church-resources", "Our Daily Bread church resources", "https://www.odbm.org/en/church", "ministry", 5),
                ("odbm-bible-engagement", "Our Daily Bread Bible engagement", "https://www.odbm.org/en/church/bible-engagement", "scripture", 6),
                ("odbm-discovery-series", "Discovery Series", "https://www.odbm.org/en/discovery-series", "study", 7),
                ("odbm-immerse", "Immerse: The Reading Bible", "https://www.odbm.org/en/immerse/start-here", "study", 8),
                ("odbm-center-for-bible-engagement", "Center for Bible Engagement", "https://www.odbm.org/en/center-for-bible-engagement/resource-library", "study", 9),
                ("artos-academy", "Artos Academy", "https://www.odbm.org/en/artos-academy", "learning", 10),
                ("king-james-bible", "King James Bible reader", "bible.html", "scripture", 11),
                ("prayer", "Prayer page", "prayer.html", "discipleship", 12),
                ("testimonies", "Testimonies", "testimonies.html", "fellowship", 13),
                ("media", "Watch and listen", "media.html", "media", 14),
                ("resources", "Bible study and ministry resources", "resources.html", "study", 15),
                ("quizzing", "Teen Bible Quizzing — John 2026-27 practice", "quizzing.html", "discipleship", 16),
            ]
            connection.executemany(
                "INSERT INTO resource_links(resource_id,label,url,category,sort_order) VALUES (?,?,?,?,?)",
                resources,
            )
            connection.commit()
            integrity = connection.execute("PRAGMA integrity_check").fetchone()
            if not integrity or integrity[0] != "ok":
                raise RuntimeError(f"SQLite integrity_check failed: {integrity}")
            # Execute the exact queries the website pages run, so view/column
            # drift (e.g. a missing sort_order) fails the build, not visitors.
            connection.execute(
                "SELECT media_id,title,description,published_at,video_url,media_type,metadata_verified "
                "FROM public_facebook_media ORDER BY sort_order ASC,published_at DESC").fetchall()
            connection.execute(
                "SELECT testimony_id, title, display_name, body, scripture, published_at "
                "FROM public_testimonies ORDER BY sort_order ASC, published_at DESC").fetchall()
        finally:
            connection.close()
        os.replace(temporary_path, output_path)
        return output_path
    except Exception:
        temporary_path.unlink(missing_ok=True)
        raise


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source", type=Path, default=DEFAULT_SOURCE)
    parser.add_argument("--output", type=Path, default=DEFAULT_OUTPUT)
    args = parser.parse_args()
    path = build_database(args.source, args.output)
    public_path = write_public_content(args.source)
    print(f"Built filtered public content: {public_path}")
    with sqlite3.connect(path) as connection:
        counts = {
            table: connection.execute(f"SELECT COUNT(*) FROM {table}").fetchone()[0]
            for table in ("events", "sermons", "facebook_media", "testimonies", "resource_links")
        }
    print(f"Built SQLite database: {path}")
    print(json.dumps(counts, indent=2, sort_keys=True))


if __name__ == "__main__":
    main()
