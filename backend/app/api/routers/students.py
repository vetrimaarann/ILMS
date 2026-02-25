from __future__ import annotations

from datetime import date

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.api.deps import require_tenant
from app.db.session import get_db


router = APIRouter(prefix="/students", tags=["students"])


def _require_admin_or_coordinator(payload: dict) -> None:
  role = str(payload.get("role"))
  if role not in {"school-admin", "coordinator", "branch-coordinator"}:
    raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not allowed")


class CreateStudent(BaseModel):
  branch_id: int
  full_name: str
  dob: date
  gender: str | None = None
  admission_number: str | None = None
  class_roll_no: str | None = None
  joined_date: date | None = None
  status: str = "ACTIVE"
  class_id: int | None = None  # optional: also create ACTIVE enrollment


@router.get("")
def list_students(payload=Depends(require_tenant), db: Session = Depends(get_db)):
  tenant_id = int(payload["tenant_id"])
  _require_admin_or_coordinator(payload)

  rows = db.execute(
    text(
      """
      SELECT
        s.id,
        s.branch_id,
        b.name AS branch_name,
        s.full_name,
        s.dob,
        s.gender,
        s.admission_number,
        s.class_roll_no,
        s.status,
        s.joined_date,
        c.name AS class_name
      FROM people.students s
      JOIN school.branches b ON b.id = s.branch_id
      LEFT JOIN academics.class_enrollments e
        ON e.student_id = s.id
       AND e.tenant_id = s.tenant_id
       AND e.deleted_at IS NULL
       AND e.status = 'ACTIVE'
      LEFT JOIN academics.classes c
        ON c.id = e.class_id
       AND c.deleted_at IS NULL
      WHERE s.tenant_id = :tenant_id
        AND s.deleted_at IS NULL
      ORDER BY s.created_at DESC, s.id DESC
      """
    ),
    {"tenant_id": tenant_id},
  ).mappings().all()
  return {"items": rows}


@router.post("")
def create_student(payload=Depends(require_tenant), body: CreateStudent = None, db: Session = Depends(get_db)):
  if body is None:
    raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Missing body")
  tenant_id = int(payload["tenant_id"])
  _require_admin_or_coordinator(payload)

  row = db.execute(
    text(
      """
      INSERT INTO people.students
        (tenant_id, branch_id, full_name, dob, gender, admission_number, class_roll_no, joined_date, status)
      VALUES
        (:tenant_id, :branch_id, :full_name, :dob, :gender, :admission_number, :class_roll_no,
         COALESCE(:joined_date, CURRENT_DATE), :status)
      RETURNING id
      """
    ),
    {
      "tenant_id": tenant_id,
      "branch_id": body.branch_id,
      "full_name": body.full_name,
      "dob": body.dob,
      "gender": body.gender,
      "admission_number": body.admission_number,
      "class_roll_no": body.class_roll_no,
      "joined_date": body.joined_date,
      "status": body.status,
    },
  ).mappings().first()

  if not row:
    raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Failed to create student")

  student_id = int(row["id"])

  if body.class_id is not None:
    # Ensure class belongs to tenant
    exists = db.execute(
      text(
        """
        SELECT id
        FROM academics.classes
        WHERE id = :class_id AND tenant_id = :tenant_id AND deleted_at IS NULL
        LIMIT 1
        """
      ),
      {"class_id": body.class_id, "tenant_id": tenant_id},
    ).mappings().first()
    if not exists:
      raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid class_id")
    db.execute(
      text(
        """
        INSERT INTO academics.class_enrollments (tenant_id, student_id, class_id, start_date, status)
        VALUES (:tenant_id, :student_id, :class_id, CURRENT_DATE, 'ACTIVE')
        """
      ),
      {"tenant_id": tenant_id, "student_id": student_id, "class_id": body.class_id},
    )

  db.commit()
  return {"item": {"id": student_id}}

