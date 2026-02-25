from __future__ import annotations

from datetime import datetime, timedelta, timezone

from jose import jwt
from passlib.context import CryptContext

from app.core.config import settings


pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


def hash_password(password: str) -> str:
  return pwd_context.hash(password)


def verify_password(password: str, password_hash: str) -> bool:
  return pwd_context.verify(password, password_hash)


def create_access_token(*, subject: str, tenant_id: int | None, role: str) -> str:
  now = datetime.now(timezone.utc)
  expire = now + timedelta(minutes=settings.access_token_expires_minutes)
  payload = {
    "sub": subject,
    "tenant_id": tenant_id,
    "role": role,
    "iat": int(now.timestamp()),
    "exp": int(expire.timestamp()),
  }
  return jwt.encode(payload, settings.jwt_secret, algorithm=settings.jwt_algorithm)

