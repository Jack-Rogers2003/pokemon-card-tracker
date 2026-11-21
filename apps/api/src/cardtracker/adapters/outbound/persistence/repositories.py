from collections.abc import Sequence

from sqlalchemy import select
from sqlalchemy.orm import Session

from cardtracker.adapters.outbound.persistence.models import CardRow, CollectionEntryRow, UserRow
from cardtracker.domain.models import Card, CardStatus, CollectionItem, User


def _to_card(row: CardRow) -> Card:
    return Card(
        id=row.id,
        external_id=row.external_id,
        language=row.language,
        set_id=row.set_id,
        name=row.name,
        number=row.number,
        image_path=row.image_path,
        image_hires_url=row.image_hires_url,
    )


class SqlCardRepository:
    def __init__(self, session: Session) -> None:
        self._s = session

    def list(
        self, language: str | None, set_id: str | None, query: str | None, limit: int, offset: int
    ) -> Sequence[Card]:
        stmt = select(CardRow).order_by(CardRow.language, CardRow.set_id, CardRow.number)
        if language:
            stmt = stmt.where(CardRow.language == language)
        if set_id:
            stmt = stmt.where(CardRow.set_id == set_id)
        if query:
            stmt = stmt.where(CardRow.name.ilike(f"%{query}%"))
        rows = self._s.scalars(stmt.limit(limit).offset(offset))
        return [_to_card(r) for r in rows]

    def get(self, card_id: str) -> Card | None:
        row = self._s.get(CardRow, card_id)
        return _to_card(row) if row else None

    def upsert_many(self, cards: Sequence[Card]) -> None:
        for c in cards:
            self._s.merge(
                CardRow(
                    id=c.id,
                    external_id=c.external_id,
                    language=c.language,
                    set_id=c.set_id,
                    name=c.name,
                    number=c.number,
                    image_path=c.image_path,
                    image_hires_url=c.image_hires_url,
                )
            )
        self._s.commit()


class SqlCollectionRepository:
    def __init__(self, session: Session) -> None:
        self._s = session

    def set_status(self, user_id: str, card_id: str, status: CardStatus | None) -> None:
        row = self._s.get(CollectionEntryRow, (user_id, card_id))
        if status is None:
            if row:
                self._s.delete(row)
        elif row:
            row.status = status.value
        else:
            self._s.add(CollectionEntryRow(user_id=user_id, card_id=card_id, status=status.value))
        self._s.commit()

    def list_for_user(self, user_id: str) -> dict[str, CardStatus]:
        rows = self._s.scalars(
            select(CollectionEntryRow).where(CollectionEntryRow.user_id == user_id)
        )
        return {r.card_id: CardStatus(r.status) for r in rows}

    def list_items(self, user_id: str, status: CardStatus | None) -> Sequence[CollectionItem]:
        return _collection_items(self._s, user_id, status)


class SqlUserRepository:
    def __init__(self, session: Session) -> None:
        self._s = session

    def get_by_email(self, email: str) -> User | None:
        row = self._s.scalar(select(UserRow).where(UserRow.email == email))
        return User(row.id, row.email, row.password_hash) if row else None

    def add(self, user: User) -> None:
        self._s.add(UserRow(id=user.id, email=user.email, password_hash=user.password_hash))
        self._s.commit()


def _collection_items(session: Session, user_id: str, status: CardStatus | None):
    stmt = (
        select(CardRow, CollectionEntryRow.status)
        .join(CollectionEntryRow, CollectionEntryRow.card_id == CardRow.id)
        .where(CollectionEntryRow.user_id == user_id)
        .order_by(CardRow.language, CardRow.set_id, CardRow.number)
    )
    if status:
        stmt = stmt.where(CollectionEntryRow.status == status.value)
    return [CollectionItem(_to_card(c), CardStatus(s)) for c, s in session.execute(stmt)]
