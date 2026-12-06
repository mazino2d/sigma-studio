"""Uploads one video to TikTok through its website, signed in with a session
cookie, using tiktok-uploader (Playwright, headless Chromium).

Usage: python3 scripts/tiktok_web.py <request.json>
The request holds: video, caption, cookies (a Netscape cookies.txt), and
optionally cover, visibility ("everyone" or "only_you") and screenshot (where
to save one if it fails). Exits non-zero if TikTok did not take the video.

This is not TikTok's API: it drives the website like a person would, so it
can break when TikTok changes the page (docs/tiktok.md).
"""

import json
import re
import sys

import tiktok_uploader.upload as upload
from playwright.sync_api import Page
from tiktok_uploader.upload import TikTokUploader


def set_cover(page: Page, cover_path: str) -> None:
    """The cover, for TikTok Studio's current editor: tiktok-uploader 1.2.0
    looks for an "Upload cover" tab and a footer button that no longer exist.
    Raises if any step fails, so a broken cover never posts silently."""
    page.get_by_text("Edit cover", exact=True).first.click()
    with page.expect_file_chooser(timeout=15_000) as chooser:
        page.get_by_text("Upload cover", exact=True).click()
    chooser.value.set_files(cover_path)
    page.wait_for_timeout(3_000)
    save = page.get_by_role("button", name=re.compile(r"^save$", re.I))
    save.click()
    save.wait_for(state="hidden", timeout=30_000)
    print("Cover set")


upload._set_cover = set_cover


def main() -> int:
    with open(sys.argv[1], encoding="utf-8") as f:
        request = json.load(f)

    video = {
        "path": request["video"],
        "description": request["caption"],
        "visibility": request.get("visibility", "everyone"),
    }
    if request.get("cover"):
        video["cover"] = request["cover"]

    uploader = TikTokUploader(cookies=request["cookies"], headless=True)
    page = uploader.page
    # TikTok Studio asks once whether to turn on automatic content checks
    # (music copyright, For You eligibility); the dialog blocks every click
    # until answered. The owner chose to turn them on.
    checks = page.locator(".TUXModal").filter(has_text=re.compile("content check", re.I))
    page.add_locator_handler(checks, lambda dialog: dialog.get_by_role("button").last.click(), no_wait_after=True)
    # Feature tours ("New editing features added") also cover the form; they
    # only have a "Got it" button, which changes nothing.
    got_it = page.get_by_role("button", name=re.compile(r"^got it$", re.I))
    page.add_locator_handler(got_it, lambda button: button.click(), no_wait_after=True)
    failed = uploader.upload_videos([video])
    if failed:
        # A screenshot of where it stopped, for the workflow's artifacts.
        shot = request.get("screenshot")
        if shot:
            page.screenshot(path=shot, full_page=True)
        print(f"TikTok did not take the video: {failed}", file=sys.stderr)
        return 1
    print("Uploaded to TikTok through the website")
    return 0


if __name__ == "__main__":
    sys.exit(main())
