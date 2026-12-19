from dataclasses import dataclass
from enum import StrEnum


class CardStatus(StrEnum):
    HAVE = "have"
    WANT = "want"


@dataclass(frozen=True, slots=True)
class Card:
    id: str  # "<language>:<external_id>"
    external_id: str
    language: str
    set_id: str
    name: str
    number: str
    image_path: str | None = None
    image_hires_url: str | None = None


@dataclass(frozen=True, slots=True)
class CollectionItem:
    card: Card
    status: CardStatus


@dataclass(frozen=True, slots=True)
class SetProgress:
    language: str
    set_id: str
    total: int
    have: int
    want: int


@dataclass(frozen=True, slots=True)
class User:
    id: str
    email: str
    password_hash: str


@dataclass(frozen=True, slots=True)
class SetRef:
    id: str
    name: str
