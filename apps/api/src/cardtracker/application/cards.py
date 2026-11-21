from collections.abc import Sequence

from cardtracker.domain.models import Card
from cardtracker.domain.ports import CardRepository


class CardService:
    def __init__(self, cards: CardRepository) -> None:
        self._cards = cards

    def list(
        self, language: str | None, set_id: str | None, query: str | None, limit: int, offset: int
    ) -> Sequence[Card]:
        return self._cards.list(language, set_id, query, limit, offset)
