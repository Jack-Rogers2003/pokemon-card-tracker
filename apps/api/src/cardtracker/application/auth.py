from uuid import uuid4

from cardtracker.application.ports import PasswordHasher, TokenIssuer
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
