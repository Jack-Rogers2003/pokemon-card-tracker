from collections.abc import Iterable
from typing import Protocol

from cardtracker.domain.models import Card, SetRef


class PasswordHasher(Protocol):
    def hash(self, password: str) -> str: ...

    def verify(self, password: str, hashed: str) -> bool: ...


class TokenIssuer(Protocol):
    def issue(self, user_id: str) -> str: ...

    def verify(self, token: str) -> str | None: ...


class CardSource(Protocol):
    def list_sets(self, language: str) -> list[SetRef]: ...

    def list_cards(self, language: str, set_id: str) -> Iterable[Card]: ...

    def download(self, url: str) -> bytes: ...


class ImageStore(Protocol):
    def exists(self, key: str) -> bool: ...

    def put(self, key: str, data: bytes, content_type: str) -> None: ...


class Thumbnailer(Protocol):
    def thumbnail(self, data: bytes, width: int) -> bytes: ...
