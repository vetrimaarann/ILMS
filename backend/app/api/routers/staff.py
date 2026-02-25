from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.api.deps import require_tenant
from app.core.security import hash_password
from app.db.session import get_db


router = APIRouter(prefix="/staff", tags=["staff"])


def _require_admin_or_coordinator(payload: dict) -> None:
  role = str(payload.get("role"))
  if role not in {"school-admin", "coordinator", "branch-coordinator"}:
    raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not allowed")


class CreateStaff(BaseModel):
  branch_id: int | None = None
  full_name: str
  email: str
  role_name: str = "staff"  # staff | coordinator | bus-staff
  password: str


@router.get("")
def list_staff(payload=Depends(require_tenant), db: Session = Depends(get_db)):
  tenant_id = int(payload["tenant_id"])
  _require_admin_or_coordinator(payload)

  rows = db.execute(
    text(
      """
      SELECT u.id, u.branch_id, b.name AS branch_name, u.full_name, u.email, r.role_name, u.is_active, u.created_at
      FROM people.users u
      JOIN people.roles r ON r.id = u.role_id
      LEFT JOIN school.branches b ON b.id = u.branch_id
      WHERE u.tenant_id = :tenant_id
        AND u.deleted_at IS NULL
        AND r.role_name IN ('school-admin', 'coordinator', 'branch-coordinator', 'staff', 'teacher', 'bus-staff')
      ORDER BY u.created_at DESC, u.id DESC
      """
    ),
    {"tenant_id": tenant_id},
  ).mappings().all()
  return {"items": rows}


@router.post("")
def create_staff(payload=Depends(require_tenant), body: CreateStaff = None, db: Session = Depends(get_db)):
  if body is None:
    raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Missing body")
  tenant_id = int(payload["tenant_id"])
  _require_admin_or_coordinator(payload)

  allowed = {"staff", "teacher", "coordinator", "branch-coordinator", "bus-staff", "school-admin"}
  if body.role_name not in allowed:
    raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid role_name")

  # Prevent privilege escalation: only school-admin can create other school-admin accounts.
  requester_role = str(payload.get("role"))
  if body.role_name == "school-admin" and requester_role != "school-admin":
    raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Only school-admin can create school-admin accounts")

  role_row = db.execute(
    text("SELECT id FROM people.roles WHERE role_name = :r LIMIT 1"),
    {"r": body.role_name},
  ).mappings().first()
  if not role_row:
    raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Role not found in people.roles")
  role_id = int(role_row["id"])

  try:
    row = db.execute(
      text(
        """
        INSERT INTO people.users (tenant_id, branch_id, role_id, full_name, email, password_hash, is_active)
        VALUES (:tenant_id, :branch_id, :role_id, :full_name, :email, :password_hash, TRUE)
        RETURNING id
        """
      ),
      {
        "tenant_id": tenant_id,
        "branch_id": body.branch_id,
        "role_id": role_id,
        "full_name": body.full_name,
        "email": body.email.lower(),
        "password_hash": hash_password(body.password),
      },
    ).mappings().first()
  except Exception as e:
    # Most common: unique constraint on (tenant_id,email)
    raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=f"Failed to create staff: {e}")

  if not row:
    raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Failed to create staff")

  db.commit()
  return {"item": {"id": int(row["id"])}}

