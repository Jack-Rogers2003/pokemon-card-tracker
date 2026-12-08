import time
from collections.abc import Iterable
from http import HTTPStatus

import httpx

from cardtracker.domain.errors import ImageDownloadError
from cardtracker.domain.models import Card, SetRef


class TcgdexSource:
    BASE = "https://api.tcgdex.net/v2"

    def __init__(
        self,
        client: httpx.Client | None = None,
        *,
        max_retries: int = 3,
        minimum_interval_seconds: float = 0.1,
    ) -> None:
        self._c = client or httpx.Client(timeout=30, follow_redirects=True)
        self._max_retries = max_retries
        self._minimum_interval_seconds = minimum_interval_seconds
        self._last_request_at: float | None = None

    def _get(self, url: str) -> httpx.Response:
        for attempt in range(self._max_retries + 1):
            if self._last_request_at is not None:
                delay = self._minimum_interval_seconds - (time.monotonic() - self._last_request_at)
                if delay > 0:
                    time.sleep(delay)
            try:
                response = self._c.get(url)
            except httpx.TransportError:
                if attempt == self._max_retries:
                    raise
                time.sleep(min(0.5 * (2**attempt), 8))
                continue
            self._last_request_at = time.monotonic()
            retryable = response.status_code == HTTPStatus.TOO_MANY_REQUESTS or (
                response.status_code >= HTTPStatus.INTERNAL_SERVER_ERROR
            )
            if attempt < self._max_retries and retryable:
                retry_after = response.headers.get("Retry-After")
                try:
                    delay = float(retry_after) if retry_after is not None else 0.5 * (2**attempt)
                except ValueError:
                    delay = 0.5 * (2**attempt)
                time.sleep(min(max(delay, 0), 30))
                continue
            response.raise_for_status()
            return response
        raise RuntimeError("TCGdex request retry loop exited unexpectedly")

    def list_sets(self, language: str) -> list[SetRef]:
        resp = self._get(f"{self.BASE}/{language}/sets")
        return [SetRef(id=s["id"], name=s["name"]) for s in resp.json()]

    def list_cards(self, language: str, set_id: str) -> Iterable[Card]:
        resp = self._get(f"{self.BASE}/{language}/sets/{set_id}")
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
            resp = self._get(url)
        except httpx.HTTPError as exc:
            raise ImageDownloadError(url) from exc
        return resp.content
