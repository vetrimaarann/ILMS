from __future__ import annotations

from datetime import date

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.api.deps import require_tenant
from app.db.session import get_db


router = APIRouter(prefix="/leave-requests", tags=["leave-requests"])


class CreateLeaveRequest(BaseModel):
  branch_id: int
  student_id: int
  from_date: date
  to_date: date
  reason: str | None = None


@router.post("")
def create_leave_request(payload=Depends(require_tenant), body: CreateLeaveRequest = None, db: Session = Depends(get_db)):
  if body is None:
    raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Missing body")

  tenant_id = int(payload["tenant_id"])
  user_sub = str(payload.get("sub", ""))
  if not user_sub.startswith("user:"):
    raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Tenant user required")
  parent_user_id = int(user_sub.split(":", 1)[1])

  row = db.execute(
    text(
      """
      INSERT INTO operations.leave_requests
        (tenant_id, branch_id, student_id, parent_user_id, from_date, to_date, reason)
      VALUES
        (:tenant_id, :branch_id, :student_id, :parent_user_id, :from_date, :to_date, :reason)
      RETURNING id, status, created_at
      """
    ),
    {
      "tenant_id": tenant_id,
      "branch_id": body.branch_id,
      "student_id": body.student_id,
      "parent_user_id": parent_user_id,
      "from_date": body.from_date,
      "to_date": body.to_date,
      "reason": body.reason,
    },
  ).mappings().first()
  db.commit()
  return {"item": row}


@router.get("")
def list_leave_requests(payload=Depends(require_tenant), db: Session = Depends(get_db)):
  tenant_id = int(payload["tenant_id"])
  role = str(payload.get("role"))
  user_sub = str(payload.get("sub", ""))
  user_id = int(user_sub.split(":", 1)[1]) if user_sub.startswith("user:") else None

  # Staff-only approval chain: staff/admin/coordinator can view all; parents only their own.
  if role in {"staff", "teacher", "school-admin", "coordinator", "branch-coordinator"}:
    rows = db.execute(
      text(
        """
        SELECT lr.*, s.full_name AS student_name, u.full_name AS parent_name
        FROM operations.leave_requests lr
        JOIN people.students s ON s.id = lr.student_id
        JOIN people.users u ON u.id = lr.parent_user_id
        WHERE lr.tenant_id = :tenant_id AND lr.deleted_at IS NULL
        ORDER BY lr.created_at DESC
        """
      ),
      {"tenant_id": tenant_id},
    ).mappings().all()
  else:
    rows = db.execute(
      text(
        """
        SELECT lr.*, s.full_name AS student_name
        FROM operations.leave_requests lr
        JOIN people.students s ON s.id = lr.student_id
        WHERE lr.tenant_id = :tenant_id
          AND lr.parent_user_id = :user_id
          AND lr.deleted_at IS NULL
        ORDER BY lr.created_at DESC
        """
      ),
      {"tenant_id": tenant_id, "user_id": user_id},
    ).mappings().all()

  return {"items": rows}


class DecideLeaveRequest(BaseModel):
  status: str  # APPROVED | REJECTED


@router.post("/{leave_request_id}/decide")
def decide_leave_request(
  leave_request_id: int,
  payload=Depends(require_tenant),
  body: DecideLeaveRequest = None,
  db: Session = Depends(get_db),
):
  if body is None or body.status not in {"APPROVED", "REJECTED"}:
    raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid status")
  role = str(payload.get("role"))
  if role not in {"staff", "teacher", "school-admin", "coordinator", "branch-coordinator"}:
    raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not allowed")

  tenant_id = int(payload["tenant_id"])
  user_sub = str(payload.get("sub", ""))
  decided_by = int(user_sub.split(":", 1)[1]) if user_sub.startswith("user:") else None

  row = db.execute(
    text(
      """
      UPDATE operations.leave_requests
      SET status = :status, decided_by_user_id = :decided_by, decided_at = CURRENT_TIMESTAMP
      WHERE id = :id AND tenant_id = :tenant_id AND deleted_at IS NULL
      RETURNING id, status, decided_at
      """
    ),
    {"status": body.status, "decided_by": decided_by, "id": leave_request_id, "tenant_id": tenant_id},
  ).mappings().first()
  if not row:
    raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Leave request not found")
  db.commit()
  return {"item": row}

