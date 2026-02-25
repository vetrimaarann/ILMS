from __future__ import annotations

from fastapi import APIRouter, Depends
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.db.session import get_db


router = APIRouter(prefix="/public", tags=["public"])


@router.get("/tenants")
def public_list_tenants(db: Session = Depends(get_db)):
  rows = db.execute(
    text(
      """
      SELECT id, name, domain, subscription_plan, is_active
      FROM platform.tenants
      WHERE deleted_at IS NULL AND is_active = TRUE
      ORDER BY id ASC
      """
    )
  ).mappings().all()
  return {"items": rows}


@router.get("/roles")
def public_list_roles(db: Session = Depends(get_db)):
  rows = db.execute(
    text(
      """
      SELECT id, role_name
      FROM people.roles
      ORDER BY id ASC
      """
    )
  ).mappings().all()
  return {"items": rows}


@router.get("/init-status")
def check_init_status(db: Session = Depends(get_db)):
  """
  Check if platform is initialized (has any super-admin users).
  Used for first-time setup flow.
  """
  count = db.execute(
    text(
      """
      SELECT COUNT(*) as count
      FROM platform.platform_users
      WHERE deleted_at IS NULL AND is_active = TRUE
      """
    )
  ).mappings().first()
  
  is_initialized = (count["count"] if count else 0) > 0
  
  return {
    "is_initialized": is_initialized,
    "platform_user_count": count["count"] if count else 0
  }

