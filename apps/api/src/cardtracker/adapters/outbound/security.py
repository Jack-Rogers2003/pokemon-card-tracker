from datetime import UTC, datetime, timedelta

import jwt
from pwdlib import PasswordHash


class Argon2Hasher:
    def __init__(self) -> None:
        self._h = PasswordHash.recommended()

    def hash(self, password: str) -> str:
        return self._h.hash(password)

    def verify(self, password: str, hashed: str) -> bool:
        return self._h.verify(password, hashed)


class JwtTokenIssuer:
    def __init__(self, secret: str, ttl_minutes: int) -> None:
        self._secret = secret
        self._ttl = timedelta(minutes=ttl_minutes)

    def issue(self, user_id: str) -> str:
        payload = {"sub": user_id, "exp": datetime.now(UTC) + self._ttl}
        return jwt.encode(payload, self._secret, algorithm="HS256")

    def verify(self, token: str) -> str | None:
        try:
            return jwt.decode(token, self._secret, algorithms=["HS256"])["sub"]
        except jwt.PyJWTError:
            return None
