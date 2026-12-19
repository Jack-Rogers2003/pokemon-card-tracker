from collections.abc import Sequence

import pytest

from cardtracker.application.auth import AuthService
from cardtracker.application.collection import CollectionService
from cardtracker.application.sync import SyncService
from cardtracker.domain.errors import (
    CardNotFoundError,
    EmailAlreadyRegisteredError,
    InvalidCredentialsError,
)
from cardtracker.domain.models import Card, CardStatus, SetRef, User


class FakeUsers:
    def __init__(self) -> None:
        self.items: dict[str, User] = {}

    def get_by_email(self, email: str) -> User | None:
        return self.items.get(email)

    def add(self, user: User) -> None:
        self.items[user.email] = user


class FakeHasher:
    def hash(self, password: str) -> str:
        return f"h:{password}"

    def verify(self, password: str, hashed: str) -> bool:
        return hashed == f"h:{password}"


class FakeTokens:
    def issue(self, user_id: str) -> str:
        return f"t:{user_id}"

    def verify(self, token: str) -> str | None:
        return token.removeprefix("t:")


class FakeCards:
    def __init__(self, cards: Sequence[Card] | None = None) -> None:
        self.cards = {c.id: c for c in cards or []}

    def list(
        self,
        language: str | None,
        set_id: str | None,
        query: str | None,
        limit: int,
        offset: int,
    ) -> Sequence[Card]:
        return list(self.cards.values())[offset : offset + limit]

    def get(self, card_id: str) -> Card | None:
        return self.cards.get(card_id)

    def upsert_many(self, cards) -> None:
        self.cards.update({c.id: c for c in cards})


class FakeCollection:
    def __init__(self) -> None:
        self.data: dict[tuple[str, str], CardStatus] = {}

    def set_status(self, user_id: str, card_id: str, status: CardStatus | None) -> None:
        if status is None:
            self.data.pop((user_id, card_id), None)
        else:
            self.data[(user_id, card_id)] = status

    def list_for_user(self, user_id: str) -> dict[str, CardStatus]:
        return {c: s for (u, c), s in self.data.items() if u == user_id}

    def list_items(self, user_id, status):
        return []

    def list_progress(self, user_id):
        return []


CARD = Card(
    id="en:base1-4",
    external_id="base1-4",
    language="en",
    set_id="base1",
    name="Charizard",
    number="4",
)


def test_register_then_login() -> None:
    auth = AuthService(FakeUsers(), FakeHasher(), FakeTokens())
    assert auth.register("A@x.io", "password1").startswith("t:")
    assert auth.login("a@x.io", "password1").startswith("t:")
    with pytest.raises(EmailAlreadyRegisteredError):
        auth.register("a@x.io", "password1")
    with pytest.raises(InvalidCredentialsError):
        auth.login("a@x.io", "wrong")


def test_collection_requires_known_card() -> None:
    svc = CollectionService(FakeCards([CARD]), FakeCollection())
    svc.set_status("u1", CARD.id, CardStatus.HAVE)
    assert svc.list_for_user("u1") == {CARD.id: CardStatus.HAVE}
    svc.set_status("u1", CARD.id, None)
    assert svc.list_for_user("u1") == {}
    with pytest.raises(CardNotFoundError):
        svc.set_status("u1", "nope", CardStatus.WANT)


def test_sync_downloads_thumbnail_only_when_explicitly_enabled() -> None:
    class Source:
        def list_sets(self, language: str) -> list[SetRef]:
            return [SetRef("base1", "Base")]

        def list_cards(self, language: str, set_id: str):
            yield Card(
                "en:base1-4", "base1-4", "en", "base1", "Charizard", "4", None, "http://x/high.webp"
            )

        def download(self, url: str) -> bytes:
            return b"raw"

    class Images:
        def __init__(self) -> None:
            self.stored: dict[str, bytes] = {}

        def exists(self, key: str) -> bool:
            return key in self.stored

        def put(self, key: str, data: bytes, content_type: str) -> None:
            self.stored[key] = data

    class Thumbs:
        def thumbnail(self, data: bytes, width: int) -> bytes:
            return b"thumb"

    images, cards = Images(), FakeCards()
    assert SyncService(Source(), images, Thumbs(), cards).run(["en"], include_images=True) == 1
    assert images.stored == {"cards/en/base1-4.webp": b"thumb"}
    assert cards.cards["en:base1-4"].image_path == "cards/en/base1-4.webp"


def test_sync_does_not_download_images_by_default() -> None:
    class Source:
        def list_sets(self, language: str) -> list[SetRef]:
            return [SetRef("base1", "Base")]

        def list_cards(self, language: str, set_id: str):
            yield Card(
                CARD.id,
                CARD.external_id,
                CARD.language,
                CARD.set_id,
                CARD.name,
                CARD.number,
                "cards/en/base1-4.webp",
                "https://assets.tcgdex.net/en/base1/4/high.webp",
            )

        def download(self, url: str) -> bytes:
            raise AssertionError("card art downloads are opt-in")

    class Images:
        def exists(self, key: str) -> bool:
            raise AssertionError("card art storage is not consulted by default")

        def put(self, key: str, data: bytes, content_type: str) -> None:
            raise AssertionError("card art is not stored by default")

    class Thumbs:
        def thumbnail(self, data: bytes, width: int) -> bytes:
            raise AssertionError("card art is not resized by default")

    cards = FakeCards()
    assert SyncService(Source(), Images(), Thumbs(), cards).run(["en"]) == 1
    assert cards.cards[CARD.id].image_path is None
    assert cards.cards[CARD.id].image_hires_url == "https://assets.tcgdex.net/en/base1/4/high.webp"


def test_sync_dry_run_does_not_write_images_or_cards() -> None:
    class Source:
        def list_sets(self, language: str) -> list[SetRef]:
            return [SetRef("base1", "Base")]

        def list_cards(self, language: str, set_id: str):
            yield CARD

        def download(self, url: str) -> bytes:
            raise AssertionError("dry-run must not download images")

    class Images:
        def exists(self, key: str) -> bool:
            raise AssertionError("dry-run must not inspect image storage")

        def put(self, key: str, data: bytes, content_type: str) -> None:
            raise AssertionError("dry-run must not write image storage")

    class Thumbs:
        def thumbnail(self, data: bytes, width: int) -> bytes:
            raise AssertionError("dry-run must not resize images")

    cards = FakeCards()
    service = SyncService(Source(), Images(), Thumbs(), cards)

    assert service.run(["en"], dry_run=True) == 1
    assert cards.cards == {}


def test_sync_preserves_existing_image_path_when_source_has_no_image() -> None:
    class Source:
        def list_sets(self, language: str) -> list[SetRef]:
            return [SetRef("base1", "Base")]

        def list_cards(self, language: str, set_id: str):
            yield Card(
                CARD.id,
                CARD.external_id,
                CARD.language,
                CARD.set_id,
                CARD.name,
                CARD.number,
            )

        def download(self, url: str) -> bytes:
            raise AssertionError("no image URL should be downloaded")

    class Images:
        def exists(self, key: str) -> bool:
            return False

        def put(self, key: str, data: bytes, content_type: str) -> None:
            raise AssertionError("no image should be written")

    class Thumbs:
        def thumbnail(self, data: bytes, width: int) -> bytes:
            raise AssertionError("no image should be resized")

    existing = Card(
        CARD.id,
        CARD.external_id,
        CARD.language,
        CARD.set_id,
        CARD.name,
        CARD.number,
        "cards/en/base1-4.webp",
    )
    cards = FakeCards([existing])

    assert SyncService(Source(), Images(), Thumbs(), cards).run(["en"], include_images=True) == 1
    assert cards.cards[CARD.id].image_path == existing.image_path
