"""
Academic marks and grades management endpoints.
Access control: Only class teachers of a branch or branch coordinators can manage marks.
"""

from __future__ import annotations

from datetime import datetime
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.api.deps import require_tenant, require_role
from app.db.session import get_db


router = APIRouter(prefix="/marks", tags=["marks"])


# ==================== Pydantic Models ====================


class SubjectResponse(BaseModel):
  id: int
  name: str
  code: str


class StudentMarkResponse(BaseModel):
  id: int
  student_id: int
  student_name: str
  admission_number: str
  marks: Optional[int] = None
  grade: Optional[str] = None
  assessment_type: str


class MarkEntryRequest(BaseModel):
  student_id: int
  subject_id: int
  assessment_type_code: str  # PT, CA, HY, AN
  term: int  # 1 or 2
  marks: int  # 0-100
  remarks: Optional[str] = None


class MarkUpdateRequest(BaseModel):
  marks: Optional[int] = None
  remarks: Optional[str] = None


class CoScholasticRequest(BaseModel):
  student_id: int
  co_scholastic_area_id: int
  term: int
  grade: str  # A-F


# ==================== Access Control Helper ====================


def _get_teacher_role(payload: dict, db: Session) -> str:
  """
  Determine teacher's role: 'class_teacher', 'subject_teacher', 'branch_coordinator', or 'admin'
  """
  role_name = payload.get("role", "").lower()
  
  if role_name == "branch_coordinator":
    return "branch_coordinator"
  elif role_name == "admin":
    return "admin"
  elif role_name == "staff":
    # Check if staff is a class teacher
    return "staff"
  else:
    return None


def _can_access_marks(payload: dict, branch_id: int, db: Session) -> bool:
  """
  Verify user can access marks for a branch.
  Only: Class teachers of that branch, branch coordinators, or admins.
  """
  role = _get_teacher_role(payload, db)
  user_branch_id = payload.get("branch_id")
  
  # Admin can access all branches
  if role == "admin":
    return True
  
  # Branch coordinator can access their branch
  if role == "branch_coordinator" and user_branch_id == branch_id:
    return True
  
  # Staff/teacher must be assigned to this branch
  if role == "staff" and user_branch_id == branch_id:
    return True
  
  return False


def _can_enter_marks(payload: dict, class_id: int, subject_id: Optional[int], tenant_id: int, db: Session) -> bool:
  """
  Verify user can enter marks for a subject in a class.
  Only: Subject teacher for that class, or branch coordinator.
  """
  user_id = int(payload["sub"].split(":", 1)[1])
  role = _get_teacher_role(payload, db)
  
  # Branch coordinator or admin can enter any marks
  if role in ["branch_coordinator", "admin"]:
    return True
  
  # Check if teacher teaches this subject in this class
  if subject_id is not None:
    row = db.execute(
      text(
        """
        SELECT id FROM academics.class_teachers
        WHERE tenant_id = :tenant_id
          AND class_id = :class_id
          AND subject_id = :subject_id
          AND teacher_user_id = :user_id
          AND deleted_at IS NULL
        LIMIT 1
        """
      ),
      {"tenant_id": tenant_id, "class_id": class_id, "subject_id": subject_id, "user_id": user_id},
    ).mappings().first()
    
    if row:
      return True
  
  return False


# ==================== Endpoints ====================


@router.get("/teachers/classes")
def get_teacher_classes(
  payload: dict = Depends(require_tenant),
  db: Session = Depends(get_db),
):
  """
  Get all classes taught by the current teacher.
  Accessible by: Class teachers, subject teachers, branch coordinators
  """
  tenant_id = int(payload["tenant_id"])
  user_id = int(payload["sub"].split(":", 1)[1])
  role = payload.get("role", "").lower()
  
  if role not in ["staff", "branch_coordinator", "admin"]:
    raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Only staff can access this")
  
  # Get all classes where user teaches
  rows = db.execute(
    text(
      """
      SELECT DISTINCT
        c.id,
        c.name AS class_name,
        b.name AS branch_name,
        COUNT(DISTINCT ct.subject_id) as subject_count
      FROM academics.classes c
      JOIN school.branches b ON b.id = c.branch_id
      LEFT JOIN academics.class_teachers ct ON ct.class_id = c.id 
        AND ct.teacher_user_id = :user_id
        AND ct.deleted_at IS NULL
      WHERE c.tenant_id = :tenant_id
        AND (ct.teacher_user_id = :user_id OR :is_coordinator = true)
        AND c.deleted_at IS NULL
      GROUP BY c.id, c.name, b.name
      ORDER BY b.name, c.name
      """
    ),
    {
      "tenant_id": tenant_id,
      "user_id": user_id,
      "is_coordinator": role == "branch_coordinator",
    },
  ).mappings().all()
  
  return {"items": rows}


@router.get("/classes/{class_id}/students")
def get_class_students(
  class_id: int,
  payload: dict = Depends(require_tenant),
  db: Session = Depends(get_db),
):
  """
  Get all students in a class with their enrollment info.
  """
  tenant_id = int(payload["tenant_id"])
  
  # Verify class exists and user has access to it
  class_row = db.execute(
    text(
      """
      SELECT c.id, c.branch_id FROM academics.classes c
      WHERE c.id = :class_id AND c.tenant_id = :tenant_id AND c.deleted_at IS NULL
      LIMIT 1
      """
    ),
    {"class_id": class_id, "tenant_id": tenant_id},
  ).mappings().first()
  
  if not class_row:
    raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Class not found")
  
  # Check access
  if not _can_access_marks(payload, int(class_row["branch_id"]), db):
    raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="No access to this branch")
  
  # Get students
  rows = db.execute(
    text(
      """
      SELECT
        s.id AS student_id,
        s.full_name AS student_name,
        s.admission_number,
        s.class_roll_no,
        e.status AS enrollment_status
      FROM people.students s
      LEFT JOIN academics.class_enrollments e ON e.student_id = s.id 
        AND e.class_id = :class_id
        AND e.deleted_at IS NULL
      WHERE s.tenant_id = :tenant_id
        AND (e.student_id IS NOT NULL OR s.id IN (
          SELECT student_id FROM academics.class_enrollments 
          WHERE class_id = :class_id AND deleted_at IS NULL
        ))
        AND s.deleted_at IS NULL
      ORDER BY s.class_roll_no, s.full_name
      """
    ),
    {"class_id": class_id, "tenant_id": tenant_id},
  ).mappings().all()
  
  return {"items": rows}


@router.get("/classes/{class_id}/subjects")
def get_class_subjects(
  class_id: int,
  payload: dict = Depends(require_tenant),
  db: Session = Depends(get_db),
):
  """
  Get all subjects taught in a class.
  """
  tenant_id = int(payload["tenant_id"])
  
  # Verify class exists
  class_row = db.execute(
    text(
      """
      SELECT c.id, c.branch_id FROM academics.classes c
      WHERE c.id = :class_id AND c.tenant_id = :tenant_id AND c.deleted_at IS NULL
      LIMIT 1
      """
    ),
    {"class_id": class_id, "tenant_id": tenant_id},
  ).mappings().first()
  
  if not class_row:
    raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Class not found")
  
  # Check access
  if not _can_access_marks(payload, int(class_row["branch_id"]), db):
    raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="No access to this branch")
  
  # Get subjects
  rows = db.execute(
    text(
      """
      SELECT DISTINCT
        s.id,
        s.name,
        s.code
      FROM academics.subjects s
      JOIN academics.class_teachers ct ON ct.subject_id = s.id
      WHERE ct.class_id = :class_id
        AND ct.tenant_id = :tenant_id
        AND s.deleted_at IS NULL
        AND ct.deleted_at IS NULL
      ORDER BY s.name
      """
    ),
    {"class_id": class_id, "tenant_id": tenant_id},
  ).mappings().all()
  
  return {"items": rows}


@router.post("/entry")
def enter_mark(
  body: MarkEntryRequest,
  payload: dict = Depends(require_role("staff", "coordinator")),
  db: Session = Depends(get_db),
):
  """
  Enter marks for a student in an assessment.
  
  🔐 ACCESS CONTROL:
  - Only STAFF (teachers) and COORDINATORS can enter marks
  - Cannot enter marks for students outside your scope
  
  Returns JWT token with embedded role for secure session.
  """
  tenant_id = int(payload["tenant_id"])
  user_id = int(payload["sub"].split(":", 1)[1])
  # Get student info
  student = db.execute(
    text(
      """
      SELECT s.id, s.class_roll_no, s.admission_number
      FROM people.students s
      WHERE s.id = :student_id AND s.tenant_id = :tenant_id AND s.deleted_at IS NULL
      LIMIT 1
      """
    ),
    {"student_id": body.student_id, "tenant_id": tenant_id},
  ).mappings().first()
  
  if not student:
    raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Student not found")
  
  # Get student's class
  enrollment = db.execute(
    text(
      """
      SELECT DISTINCT class_id, c.branch_id
      FROM academics.class_enrollments e
      JOIN academics.classes c ON c.id = e.class_id
      WHERE e.student_id = :student_id
        AND e.status = 'ACTIVE'
        AND e.deleted_at IS NULL
      LIMIT 1
      """
    ),
    {"student_id": body.student_id},
  ).mappings().first()
  
  if not enrollment:
    raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Student not enrolled in any active class")
  
  class_id = int(enrollment["class_id"])
  branch_id = int(enrollment["branch_id"])
  
  # Check access
  if not _can_access_marks(payload, branch_id, db):
    raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="No access to this branch")
  
  if not _can_enter_marks(payload, class_id, body.subject_id, tenant_id, db):
    raise HTTPException(
      status_code=status.HTTP_403_FORBIDDEN,
      detail="You don't teach this subject in this class"
    )
  
  # Get assessment type ID
  assessment = db.execute(
    text("SELECT id FROM academics.assessment_types WHERE code = :code LIMIT 1"),
    {"code": body.assessment_type_code},
  ).mappings().first()
  
  if not assessment:
    raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid assessment type")
  
  assessment_id = int(assessment["id"])
  
  # Validate marks
  if body.marks < 0 or body.marks > 100:
    raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Marks must be between 0 and 100")
  
  # Get grade based on marks
  grade_row = db.execute(
    text(
      """
      SELECT id, grade_letter FROM academics.grade_scales
      WHERE tenant_id = :tenant_id
        AND marks_from <= :marks
        AND marks_to >= :marks
        AND is_active = TRUE
      LIMIT 1
      """
    ),
    {"tenant_id": tenant_id, "marks": body.marks},
  ).mappings().first()
  
  grade = grade_row["grade_letter"] if grade_row else "F"
  grade_id = int(grade_row["id"]) if grade_row else None
  
  # Check if mark already exists
  existing = db.execute(
    text(
      """
      SELECT id FROM academics.marks
      WHERE student_id = :student_id
        AND subject_id = :subject_id
        AND assessment_type_id = :assessment_id
        AND term = :term
        AND deleted_at IS NULL
      LIMIT 1
      """
    ),
    {
      "student_id": body.student_id,
      "subject_id": body.subject_id,
      "assessment_id": assessment_id,
      "term": body.term,
    },
  ).mappings().first()
  
  if existing:
    # Update existing mark
    db.execute(
      text(
        """
        UPDATE academics.marks
        SET marks = :marks, grade = :grade, grade_id = :grade_id, 
            remarks = :remarks, updated_at = CURRENT_TIMESTAMP
        WHERE id = :mark_id
        """
      ),
      {
        "marks": body.marks,
        "grade": grade,
        "grade_id": grade_id,
        "remarks": body.remarks,
        "mark_id": existing["id"],
      },
    )
    db.commit()
    mark_id = existing["id"]
  else:
    # Insert new mark
    result = db.execute(
      text(
        """
        INSERT INTO academics.marks
        (tenant_id, branch_id, student_id, class_id, subject_id, assessment_type_id, term,
         marks, grade, grade_id, remarks, entered_by_user_id)
        VALUES (:tenant_id, :branch_id, :student_id, :class_id, :subject_id, :assessment_id, :term,
                :marks, :grade, :grade_id, :remarks, :user_id)
        RETURNING id
        """
      ),
      {
        "tenant_id": tenant_id,
        "branch_id": branch_id,
        "student_id": body.student_id,
        "class_id": class_id,
        "subject_id": body.subject_id,
        "assessment_id": assessment_id,
        "term": body.term,
        "marks": body.marks,
        "grade": grade,
        "grade_id": grade_id,
        "remarks": body.remarks,
        "user_id": user_id,
      },
    ).mappings().first()
    
    db.commit()
    mark_id = int(result["id"])
  
  return {
    "message": "Mark entered successfully",
    "mark_id": mark_id,
    "student_id": body.student_id,
    "marks": body.marks,
    "grade": grade,
  }


@router.get("/classes/{class_id}/subjects/{subject_id}")
def get_class_subject_marks(
  class_id: int,
  subject_id: int,
  assessment_type_code: str = "PT",
  term: int = 1,
  payload: dict = Depends(require_tenant),
  db: Session = Depends(get_db),
):
  """
  Get all marks for a class/subject combination.
  Shows marks for all students in the class.
  """
  tenant_id = int(payload["tenant_id"])
  
  # Verify class exists
  class_row = db.execute(
    text(
      """
      SELECT c.id, c.branch_id FROM academics.classes c
      WHERE c.id = :class_id AND c.tenant_id = :tenant_id AND c.deleted_at IS NULL
      LIMIT 1
      """
    ),
    {"class_id": class_id, "tenant_id": tenant_id},
  ).mappings().first()
  
  if not class_row:
    raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Class not found")
  
  # Check access
  if not _can_access_marks(payload, int(class_row["branch_id"]), db):
    raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="No access to this branch")
  
  # Get assessment type
  assessment = db.execute(
    text("SELECT id FROM academics.assessment_types WHERE code = :code LIMIT 1"),
    {"code": assessment_type_code},
  ).mappings().first()
  
  if not assessment:
    raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid assessment type")
  
  # Get marks
  rows = db.execute(
    text(
      """
      SELECT
        s.id AS student_id,
        s.full_name AS student_name,
        s.admission_number,
        s.class_roll_no,
        m.marks,
        m.grade,
        m.id AS mark_id,
        m.remarks
      FROM people.students s
      LEFT JOIN academics.marks m ON m.student_id = s.id
        AND m.subject_id = :subject_id
        AND m.assessment_type_id = :assessment_id
        AND m.term = :term
        AND m.deleted_at IS NULL
      WHERE s.tenant_id = :tenant_id
        AND s.id IN (
          SELECT student_id FROM academics.class_enrollments
          WHERE class_id = :class_id AND deleted_at IS NULL
        )
        AND s.deleted_at IS NULL
      ORDER BY s.class_roll_no, s.full_name
      """
    ),
    {
      "tenant_id": tenant_id,
      "class_id": class_id,
      "subject_id": subject_id,
      "assessment_id": assessment["id"],
      "term": term,
    },
  ).mappings().all()
  
  return {
    "class_id": class_id,
    "subject_id": subject_id,
    "assessment_type": assessment_type_code,
    "term": term,
    "items": rows,
  }


@router.get("/student/{student_id}/overall")
def get_student_overall_marks(
  student_id: int,
  term: int = 1,
  payload: dict = Depends(require_tenant),
  db: Session = Depends(get_db),
):
  """
  Get all marks for a student across all subjects for a term.
  """
  tenant_id = int(payload["tenant_id"])
  
  # Verify student exists and user has access to their branch
  student = db.execute(
    text(
      """
      SELECT s.id, s.full_name, s.branch_id
      FROM people.students s
      WHERE s.id = :student_id AND s.tenant_id = :tenant_id AND s.deleted_at IS NULL
      LIMIT 1
      """
    ),
    {"student_id": student_id, "tenant_id": tenant_id},
  ).mappings().first()
  
  if not student:
    raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Student not found")
  
  # Check access
  if not _can_access_marks(payload, int(student["branch_id"]), db):
    raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="No access to this branch")
  
  # Get all marks
  rows = db.execute(
    text(
      """
      SELECT
        s.name AS subject_name,
        a.name AS assessment_type,
        a.code AS assessment_code,
        m.marks,
        m.grade,
        m.remarks
      FROM academics.marks m
      JOIN academics.subjects s ON s.id = m.subject_id
      JOIN academics.assessment_types a ON a.id = m.assessment_type_id
      WHERE m.student_id = :student_id
        AND m.term = :term
        AND m.deleted_at IS NULL
      ORDER BY s.name, a.code
      """
    ),
    {"student_id": student_id, "term": term},
  ).mappings().all()
  
  return {
    "student_id": student_id,
    "student_name": student["full_name"],
    "term": term,
    "marks": rows,
  }


@router.put("/entry/{mark_id}")
def update_mark(
  mark_id: int,
  body: MarkUpdateRequest,
  payload: dict = Depends(require_tenant),
  db: Session = Depends(get_db),
):
  """
  Update marks for an assessment.
  Only the teacher who entered the marks or a branch coordinator can update.
  """
  tenant_id = int(payload["tenant_id"])
  user_id = int(payload["sub"].split(":", 1)[1])
  
  # Get mark
  mark = db.execute(
    text(
      """
      SELECT id, entered_by_user_id, branch_id, marks, subject_id, class_id
      FROM academics.marks
      WHERE id = :mark_id AND tenant_id = :tenant_id AND deleted_at IS NULL
      LIMIT 1
      """
    ),
    {"mark_id": mark_id, "tenant_id": tenant_id},
  ).mappings().first()
  
  if not mark:
    raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Mark not found")
  
  # Check access: only original teacher or branch coordinator
  role = _get_teacher_role(payload, db)
  is_original_teacher = int(mark["entered_by_user_id"]) == user_id
  is_coordinator = role == "branch_coordinator" or role == "admin"
  
  if not (is_original_teacher or is_coordinator):
    raise HTTPException(
      status_code=status.HTTP_403_FORBIDDEN,
      detail="You can only update marks you entered"
    )
  
  # Can access marks for this branch?
  if not _can_access_marks(payload, int(mark["branch_id"]), db):
    raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="No access to this branch")
  
  # Prepare updates
  updates = {}
  if body.marks is not None:
    if body.marks < 0 or body.marks > 100:
      raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Marks must be between 0-100")
    updates["marks"] = body.marks
    
    # Recalculate grade
    grade_row = db.execute(
      text(
        """
        SELECT id, grade_letter FROM academics.grade_scales
        WHERE tenant_id = :tenant_id
          AND marks_from <= :marks
          AND marks_to >= :marks
          AND is_active = TRUE
        LIMIT 1
        """
      ),
      {"tenant_id": tenant_id, "marks": body.marks},
    ).mappings().first()
    
    updates["grade"] = grade_row["grade_letter"] if grade_row else "F"
    updates["grade_id"] = int(grade_row["id"]) if grade_row else None
  
  if body.remarks is not None:
    updates["remarks"] = body.remarks
  
  if not updates:
    return {"message": "No changes provided"}
  
  # Execute update
  set_clause = ", ".join([f"{k} = :{k}" for k in updates.keys()])
  query = f"""
    UPDATE academics.marks
    SET {set_clause}, updated_at = CURRENT_TIMESTAMP
    WHERE id = :mark_id
    RETURNING marks, grade
  """
  
  result = db.execute(
    text(query),
    {"mark_id": mark_id, **updates},
  ).mappings().first()
  
  db.commit()
  
  return {
    "message": "Mark updated successfully",
    "mark_id": mark_id,
    "marks": result["marks"],
    "grade": result["grade"],
  }
