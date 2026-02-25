from __future__ import annotations

from fastapi import APIRouter, Depends
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.api.deps import require_tenant
from app.db.session import get_db


router = APIRouter(prefix="/branches", tags=["branches"])


@router.get("")
def list_branches(payload=Depends(require_tenant), db: Session = Depends(get_db)):
  tenant_id = int(payload["tenant_id"])
  rows = db.execute(
    text(
      """
      SELECT id, name, address, created_at
      FROM school.branches
      WHERE tenant_id = :tenant_id AND deleted_at IS NULL
      ORDER BY id ASC
      """
    ),
    {"tenant_id": tenant_id},
  ).mappings().all()
  return {"items": rows}

