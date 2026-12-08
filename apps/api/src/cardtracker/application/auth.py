import hashlib
import secrets
from datetime import UTC, datetime, timedelta
from uuid import uuid4

from cardtracker.application.ports import PasswordHasher, RefreshSessionStore, TokenIssuer
from cardtracker.domain.errors import EmailAlreadyRegisteredError, InvalidCredentialsError
from cardtracker.domain.models import User
from cardtracker.domain.ports import UserRepository


class AuthService:
    def __init__(self, users: UserRepository, hasher: PasswordHasher, tokens: TokenIssuer) -> None:
        self._users = users
        self._hasher = hasher
        self._tokens = tokens

    def register(self, email: str, password: str) -> str:
        email = email.strip().lower()
        if self._users.get_by_email(email):
            raise EmailAlreadyRegisteredError(email)
        user = User(id=str(uuid4()), email=email, password_hash=self._hasher.hash(password))
        self._users.add(user)
        return self._tokens.issue(user.id)

    def login(self, email: str, password: str) -> str:
        user = self._users.get_by_email(email.strip().lower())
        if user is None or not self._hasher.verify(password, user.password_hash):
            raise InvalidCredentialsError
        return self._tokens.issue(user.id)


class RefreshSessionService:
    def __init__(self, sessions: RefreshSessionStore, ttl_days: int = 30) -> None:
        self._sessions = sessions
        self._ttl = timedelta(days=ttl_days)

    def create(self, user_id: str) -> str:
        token = secrets.token_urlsafe(48)
        now = datetime.now(UTC)
        self._sessions.add(self._hash(token), user_id, now + self._ttl)
        return token

    def rotate(self, token: str) -> tuple[str, str] | None:
        replacement = secrets.token_urlsafe(48)
        now = datetime.now(UTC)
        user_id = self._sessions.rotate(
            self._hash(token), self._hash(replacement), now, now + self._ttl
        )
        return (user_id, replacement) if user_id else None

    def revoke(self, token: str) -> None:
        self._sessions.revoke(self._hash(token), datetime.now(UTC))

    @staticmethod
    def _hash(token: str) -> str:
        return hashlib.sha256(token.encode()).hexdigest()
