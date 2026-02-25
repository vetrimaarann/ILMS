from __future__ import annotations

from fastapi import APIRouter, Depends
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.api.deps import require_tenant
from app.db.session import get_db


router = APIRouter(prefix="/classes", tags=["classes"])


@router.get("")
def list_classes(payload=Depends(require_tenant), db: Session = Depends(get_db)):
  tenant_id = int(payload["tenant_id"])
  rows = db.execute(
    text(
      """
      SELECT c.id, c.branch_id, c.name, c.capacity, c.created_at
      FROM academics.classes c
      WHERE c.tenant_id = :tenant_id
        AND c.deleted_at IS NULL
      ORDER BY c.branch_id ASC, c.name ASC, c.id ASC
      """
    ),
    {"tenant_id": tenant_id},
  ).mappings().all()
  return {"items": rows}

