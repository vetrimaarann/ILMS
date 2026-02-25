from __future__ import annotations

import os
from functools import lru_cache

import firebase_admin
from firebase_admin import auth, credentials

from app.core.config import settings


@lru_cache(maxsize=1)
def _get_app() -> firebase_admin.App:
  # If already initialized by something else, reuse it.
  if firebase_admin._apps:  # type: ignore[attr-defined]
    return firebase_admin.get_app()

  cred_path = (settings.firebase_credentials_path or "").strip()
  if cred_path:
    cred = credentials.Certificate(cred_path)
    return firebase_admin.initialize_app(cred, {"projectId": settings.firebase_project_id or None})

  # Fall back to Application Default Credentials (GOOGLE_APPLICATION_CREDENTIALS or GCP env).
  # If this fails, verify_id_token will raise with a clear error.
  _ = os.environ.get("GOOGLE_APPLICATION_CREDENTIALS")
  return firebase_admin.initialize_app()


def verify_firebase_id_token(id_token: str) -> dict:
  app = _get_app()
  # Will validate signature, expiry, issuer and audience for the configured project.
  return auth.verify_id_token(id_token, app=app)

