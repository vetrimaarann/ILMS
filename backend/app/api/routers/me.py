from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.api.deps import require_tenant
from app.db.session import get_db


router = APIRouter(prefix="/me", tags=["me"])


def _user_id_from_payload(payload: dict) -> int:
  sub = str(payload.get("sub", ""))
  if not sub.startswith("user:"):
    raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Tenant user required")
  return int(sub.split(":", 1)[1])


@router.get("")
def me(payload=Depends(require_tenant), db: Session = Depends(get_db)):
  tenant_id = int(payload["tenant_id"])
  user_id = _user_id_from_payload(payload)
  row = db.execute(
    text(
      """
      SELECT u.id, u.tenant_id, u.branch_id, u.full_name, u.email, r.role_name
      FROM people.users u
      JOIN people.roles r ON r.id = u.role_id
      WHERE u.id = :user_id AND u.tenant_id = :tenant_id AND u.deleted_at IS NULL
      LIMIT 1
      """
    ),
    {"user_id": user_id, "tenant_id": tenant_id},
  ).mappings().first()
  if not row:
    raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
  return {"item": row}


@router.get("/students")
def my_students(payload=Depends(require_tenant), db: Session = Depends(get_db)):
  tenant_id = int(payload["tenant_id"])
  user_id = _user_id_from_payload(payload)
  role = str(payload.get("role"))
  if role != "parent":
    return {"items": []}

  rows = db.execute(
    text(
      """
      SELECT
        s.id AS student_id,
        s.full_name AS student_name,
        s.branch_id,
        s.admission_number,
        s.class_roll_no
      FROM people.parent_students ps
      JOIN people.students s ON s.id = ps.student_id
      WHERE ps.parent_user_id = :user_id
        AND s.tenant_id = :tenant_id
        AND ps.deleted_at IS NULL
        AND s.deleted_at IS NULL
      ORDER BY ps.is_primary DESC, ps.created_at DESC
      """
    ),
    {"user_id": user_id, "tenant_id": tenant_id},
  ).mappings().all()
  return {"items": rows}

