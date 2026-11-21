from collections.abc import Iterable

import httpx

from cardtracker.domain.errors import ImageDownloadError
from cardtracker.domain.models import Card, SetRef


class TcgdexSource:
    BASE = "https://api.tcgdex.net/v2"

    def __init__(self, client: httpx.Client | None = None) -> None:
        self._c = client or httpx.Client(timeout=30, follow_redirects=True)

    def list_sets(self, language: str) -> list[SetRef]:
        resp = self._c.get(f"{self.BASE}/{language}/sets")
        resp.raise_for_status()
        return [SetRef(id=s["id"], name=s["name"]) for s in resp.json()]

    def list_cards(self, language: str, set_id: str) -> Iterable[Card]:
        resp = self._c.get(f"{self.BASE}/{language}/sets/{set_id}")
        resp.raise_for_status()
        for c in resp.json().get("cards", []):
            image = c.get("image")
            yield Card(
                id=f"{language}:{c['id']}",
                external_id=c["id"],
                language=language,
                set_id=set_id,
                name=c.get("name", ""),
                number=str(c.get("localId", "")),
                image_hires_url=f"{image}/high.webp" if image else None,
            )

    def download(self, url: str) -> bytes:
        try:
            resp = self._c.get(url)
            resp.raise_for_status()
        except httpx.HTTPError as exc:
            raise ImageDownloadError(url) from exc
        return resp.content
