from collections.abc import Sequence
from datetime import UTC, datetime
from uuid import uuid4

from sqlalchemy import case, func, select, update
from sqlalchemy.orm import Session

from cardtracker.adapters.outbound.persistence.models import (
    CardRow,
    CollectionEntryRow,
    RefreshTokenRow,
    UserRow,
)
from cardtracker.domain.models import Card, CardStatus, CollectionItem, SetProgress, User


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

    def list_progress(self, user_id: str) -> Sequence[SetProgress]:
        have_count = func.sum(
            case((CollectionEntryRow.status == CardStatus.HAVE.value, 1), else_=0)
        )
        want_count = func.sum(
            case((CollectionEntryRow.status == CardStatus.WANT.value, 1), else_=0)
        )
        rows = self._s.execute(
            select(
                CardRow.language,
                CardRow.set_id,
                func.count(CardRow.id),
                have_count,
                want_count,
            )
            .outerjoin(
                CollectionEntryRow,
                (CollectionEntryRow.card_id == CardRow.id)
                & (CollectionEntryRow.user_id == user_id),
            )
            .group_by(CardRow.language, CardRow.set_id)
            .order_by(CardRow.language, CardRow.set_id)
        )
        return [
            SetProgress(language, set_id, total, have or 0, want or 0)
            for language, set_id, total, have, want in rows
        ]


class SqlUserRepository:
    def __init__(self, session: Session) -> None:
        self._s = session

    def get_by_email(self, email: str) -> User | None:
        row = self._s.scalar(select(UserRow).where(UserRow.email == email))
        return User(row.id, row.email, row.password_hash) if row else None

    def get_by_id(self, user_id: str) -> User | None:
        row = self._s.get(UserRow, user_id)
        return User(row.id, row.email, row.password_hash) if row else None

    def add(self, user: User) -> None:
        self._s.add(UserRow(id=user.id, email=user.email, password_hash=user.password_hash))
        self._s.commit()


class SqlRefreshSessionRepository:
    def __init__(self, session: Session) -> None:
        self._s = session

    def add(self, token_hash: str, user_id: str, expires_at: datetime) -> None:
        self._s.add(
            RefreshTokenRow(
                token_hash=token_hash,
                family_id=str(uuid4()),
                user_id=user_id,
                expires_at=expires_at,
            )
        )
        self._s.commit()

    def rotate(
        self,
        token_hash: str,
        replacement_hash: str,
        now: datetime,
        expires_at: datetime,
    ) -> str | None:
        row = self._s.scalar(
            select(RefreshTokenRow)
            .where(RefreshTokenRow.token_hash == token_hash)
            .with_for_update()
        )
        if row is None:
            return None
        expires_at_utc = row.expires_at
        if expires_at_utc.tzinfo is None:
            expires_at_utc = expires_at_utc.replace(tzinfo=UTC)
        if row.revoked_at is not None or expires_at_utc <= now:
            self._s.execute(
                update(RefreshTokenRow)
                .where(
                    RefreshTokenRow.family_id == row.family_id,
                    RefreshTokenRow.revoked_at.is_(None),
                )
                .values(revoked_at=now)
            )
            self._s.commit()
            return None
        row.revoked_at = now
        row.replaced_by_hash = replacement_hash
        self._s.add(
            RefreshTokenRow(
                token_hash=replacement_hash,
                family_id=row.family_id,
                user_id=row.user_id,
                expires_at=expires_at,
            )
        )
        user_id = row.user_id
        self._s.commit()
        return user_id

    def revoke(self, token_hash: str, now: datetime) -> None:
        row = self._s.get(RefreshTokenRow, token_hash)
        if row is None:
            return
        self._s.execute(
            update(RefreshTokenRow)
            .where(
                RefreshTokenRow.family_id == row.family_id,
                RefreshTokenRow.revoked_at.is_(None),
            )
            .values(revoked_at=now)
        )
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
