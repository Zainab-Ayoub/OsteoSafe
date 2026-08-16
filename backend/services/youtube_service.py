import re
from urllib.parse import parse_qs, urlparse


def extract_youtube_id(url: str):
    parsed = urlparse(url.strip())

    if parsed.hostname in {"youtu.be", "www.youtu.be"}:
        return parsed.path.strip("/").split("/")[0] or None

    if parsed.hostname and parsed.hostname.endswith("youtube.com"):
        if parsed.path == "/watch":
            return parse_qs(parsed.query).get("v", [None])[0]

        if parsed.path.startswith("/shorts/"):
            return parsed.path.split("/")[2].split("/")[0]

        if parsed.path.startswith("/embed/"):
            return parsed.path.split("/")[2].split("/")[0]

    return None
