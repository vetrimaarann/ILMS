from __future__ import annotations

from typing import Any

from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from jose import JWTError, jwt
from app.core.config import settings


bearer_scheme = HTTPBearer(auto_error=False)


def require_token(
  credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
) -> dict[str, Any]:
  if credentials is None:
    raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Missing bearer token")
  token = credentials.credentials
  try:
    payload = jwt.decode(token, settings.jwt_secret, algorithms=[settings.jwt_algorithm])
    return payload
  except JWTError:
    raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token")


def require_tenant(payload: dict[str, Any] = Depends(require_token)) -> dict[str, Any]:
  if payload.get("tenant_id") is None:
    raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Tenant context required")
  return payload


def require_role(*allowed_roles: str):
  """
  Dependency factory that requires the user to have one of the specified roles.
  Usage: @router.get("/marks", dependencies=[Depends(require_role("staff", "coordinator"))])
  """
  def check_role(payload: dict[str, Any] = Depends(require_tenant)) -> dict[str, Any]:
    user_role = payload.get("role", "")
    if user_role not in allowed_roles:
      raise HTTPException(
        status_code=status.HTTP_403_FORBIDDEN,
        detail=f"Access denied. Required roles: {', '.join(allowed_roles)}. Your role: {user_role}"
      )
    return payload
  return check_role

