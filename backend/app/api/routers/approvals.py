from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.api.deps import require_role
from app.db.session import get_db


router = APIRouter(prefix="/approvals", tags=["approvals"])


class DecideApproval(BaseModel):
  decision: str  # APPROVE | REJECT


@router.get("/pending/coordinators")
def pending_coordinators(payload=Depends(require_role("school-admin")), db: Session = Depends(get_db)):
  tenant_id = int(payload["tenant_id"])
  rows = db.execute(
    text(
      """
      SELECT u.id, u.full_name, u.email, u.branch_id, u.status, u.is_active, u.created_at
      FROM people.users u
      JOIN people.roles r ON r.id = u.role_id
      WHERE u.tenant_id = :tenant_id
        AND u.deleted_at IS NULL
        AND r.role_name = 'coordinator'
        AND u.status = 'PENDING_APPROVAL'
      ORDER BY u.created_at ASC, u.id ASC
      """
    ),
    {"tenant_id": tenant_id},
  ).mappings().all()
  return {"items": rows}


@router.get("/pending/staff")
def pending_staff(payload=Depends(require_role("school-admin")), db: Session = Depends(get_db)):
  tenant_id = int(payload["tenant_id"])
  rows = db.execute(
    text(
      """
      SELECT u.id, u.full_name, u.email, u.branch_id, u.status, u.is_active, u.created_at
      FROM people.users u
      JOIN people.roles r ON r.id = u.role_id
      WHERE u.tenant_id = :tenant_id
        AND u.deleted_at IS NULL
        AND r.role_name = 'staff'
        AND u.status = 'PENDING_APPROVAL'
      ORDER BY u.created_at ASC, u.id ASC
      """
    ),
    {"tenant_id": tenant_id},
  ).mappings().all()
  return {"items": rows}


@router.post("/users/{user_id}/decide")
def decide_user_approval(
  user_id: int,
  body: DecideApproval,
  payload=Depends(require_role("school-admin")),
  db: Session = Depends(get_db),
):
  decision = str(body.decision or "").upper()
  if decision not in {"APPROVE", "REJECT"}:
    raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="decision must be APPROVE or REJECT")

  tenant_id = int(payload["tenant_id"])
  approver_sub = str(payload.get("sub", ""))
  approver_user_id = int(approver_sub.split(":", 1)[1]) if approver_sub.startswith("user:") else None

  row = db.execute(
    text(
      """
      SELECT u.id, u.status, r.role_name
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

  if str(row["role_name"]) not in {"staff", "coordinator"}:
    raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Only staff/coordinator approvals supported")

  if str(row["status"]) != "PENDING_APPROVAL":
    raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail=f"User status is {row['status']}")

  new_status = "APPROVED" if decision == "APPROVE" else "REJECTED"
  new_active = True if decision == "APPROVE" else False

  updated = db.execute(
    text(
      """
      UPDATE people.users
      SET status = :status,
          is_active = :is_active,
          approved_by_user_id = :approved_by_user_id,
          approved_at = CURRENT_TIMESTAMP
      WHERE id = :user_id AND tenant_id = :tenant_id AND deleted_at IS NULL
      RETURNING id, status, is_active, approved_at
      """
    ),
    {
      "status": new_status,
      "is_active": new_active,
      "approved_by_user_id": approver_user_id,
      "user_id": user_id,
      "tenant_id": tenant_id,
    },
  ).mappings().first()
  if not updated:
    raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Failed to update user")

  db.commit()
  return {"item": updated}

