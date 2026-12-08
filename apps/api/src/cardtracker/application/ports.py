from collections.abc import Iterable
from datetime import datetime
from typing import Protocol

from cardtracker.domain.models import Card, SetRef


class PasswordHasher(Protocol):
    def hash(self, password: str) -> str: ...

    def verify(self, password: str, hashed: str) -> bool: ...


class TokenIssuer(Protocol):
    def issue(self, user_id: str) -> str: ...

    def verify(self, token: str) -> str | None: ...


class RefreshSessionStore(Protocol):
    def add(self, token_hash: str, user_id: str, expires_at: datetime) -> None: ...

    def rotate(
        self,
        token_hash: str,
        replacement_hash: str,
        now: datetime,
        expires_at: datetime,
    ) -> str | None: ...

    def revoke(self, token_hash: str, now: datetime) -> None: ...


class CardSource(Protocol):
    def list_sets(self, language: str) -> list[SetRef]: ...

    def list_cards(self, language: str, set_id: str) -> Iterable[Card]: ...

    def download(self, url: str) -> bytes: ...


class ImageStore(Protocol):
    def exists(self, key: str) -> bool: ...

    def put(self, key: str, data: bytes, content_type: str) -> None: ...


class Thumbnailer(Protocol):
    def thumbnail(self, data: bytes, width: int) -> bytes: ...
