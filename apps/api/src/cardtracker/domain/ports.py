from collections.abc import Sequence
from typing import Protocol

from cardtracker.domain.models import Card, CardStatus, CollectionItem, SetProgress, User


class CardRepository(Protocol):
    def list(
        self, language: str | None, set_id: str | None, query: str | None, limit: int, offset: int
    ) -> Sequence[Card]: ...

    def get(self, card_id: str) -> Card | None: ...

    def upsert_many(self, cards: Sequence[Card]) -> None: ...


class CollectionRepository(Protocol):
    def set_status(self, user_id: str, card_id: str, status: CardStatus | None) -> None: ...

    def list_for_user(self, user_id: str) -> dict[str, CardStatus]: ...

    def list_items(self, user_id: str, status: CardStatus | None) -> Sequence[CollectionItem]: ...

    def list_progress(self, user_id: str) -> Sequence[SetProgress]: ...


class UserRepository(Protocol):
    def get_by_email(self, email: str) -> User | None: ...

    def add(self, user: User) -> None: ...
