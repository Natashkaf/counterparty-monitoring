from datetime import timedelta, datetime, timezone
from pwdlib import PasswordHash
import jwt
from jwt.exceptions import InvalidTokenError
from backend.app.core.config import settings

password_hash = PasswordHash.recommended()

def hash_password(password):
    return password_hash.hash(password)

def verify_password(plain_password, hashed_password):
    return password_hash.verify(plain_password, hashed_password)

def create_access_token(user_id: int):
    expire_time = datetime.now(timezone.utc) + timedelta(minutes=settings.access_token_expire_minutes)
    payload = {
        "exp": expire_time,
        "sub": str(user_id)
    }
    return jwt.encode(payload, settings.jwt_secret_key, algorithm=settings.jwt_algorithm)


def decode_access_token(token: str) -> int | None:
    try:
        payload = jwt.decode(token, settings.jwt_secret_key, algorithms=[settings.jwt_algorithm])
        user_id = payload["sub"]
        if user_id is not None:
            return int(user_id)
        else:
            return None

    except (InvalidTokenError, ValueError, TypeError):
        return None