from __future__ import annotations

from fastapi import APIRouter, Depends
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.db.session import get_db


router = APIRouter(prefix="/tenants", tags=["tenants"])


@router.get("")
def list_tenants(db: Session = Depends(get_db)):
  rows = db.execute(
    text(
      """
      SELECT id, name, domain, subscription_plan, is_active, created_at
      FROM platform.tenants
      WHERE deleted_at IS NULL
      ORDER BY id ASC
      """
    )
  ).mappings().all()
  return {"items": rows}

