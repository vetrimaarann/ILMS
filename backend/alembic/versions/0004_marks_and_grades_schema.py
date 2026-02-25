"""Add marks and grades schema for academics

Revision ID: 0004_marks_schema
Revises: 0003_add_phone_email_verified
Create Date: 2026-02-23
"""

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision = "0004_marks_schema"
down_revision = "0003_add_phone_email_verified"
branch_labels = None
depends_on = None


def upgrade() -> None:
  # ==================== Subjects ====================
  op.execute(
    """
    CREATE TABLE IF NOT EXISTS academics.subjects (
      id BIGSERIAL PRIMARY KEY,
      tenant_id BIGINT NOT NULL REFERENCES platform.tenants(id) ON DELETE CASCADE,
      name VARCHAR(100) NOT NULL,
      code VARCHAR(20),
      description TEXT,
      is_active BOOLEAN DEFAULT TRUE,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      deleted_at TIMESTAMP NULL
    );
    """
  )
  op.execute("CREATE INDEX IF NOT EXISTS idx_subjects_tenant ON academics.subjects(tenant_id);")
  op.execute(
    """
    CREATE UNIQUE INDEX IF NOT EXISTS uniq_subjects_tenant_code_active
    ON academics.subjects(tenant_id, code)
    WHERE deleted_at IS NULL;
    """
  )

  # ==================== Assessment Types ====================
  op.execute(
    """
    CREATE TABLE IF NOT EXISTS academics.assessment_types (
      id SMALLSERIAL PRIMARY KEY,
      code VARCHAR(10) UNIQUE NOT NULL,
      name VARCHAR(50) NOT NULL,
      description TEXT
    );
    """
  )
  
  # Seed assessment types
  op.execute(
    """
    INSERT INTO academics.assessment_types (code, name, description)
    VALUES 
      ('PT', 'Periodic Test', 'Periodic Test assessment'),
      ('CA', 'Class Assessment', 'Class Assessment/Internal'),
      ('HY', 'Half Yearly', 'Half Yearly Exam'),
      ('AN', 'Annual', 'Annual/Final Exam')
    ON CONFLICT (code) DO NOTHING;
    """
  )

  # ==================== Grade Definitions ====================
  op.execute(
    """
    CREATE TABLE IF NOT EXISTS academics.grade_scales (
      id SMALLSERIAL PRIMARY KEY,
      tenant_id BIGINT REFERENCES platform.tenants(id) ON DELETE CASCADE,
      grade_letter CHAR(1) NOT NULL,
      marks_from INT NOT NULL,
      marks_to INT NOT NULL,
      description VARCHAR(100),
      is_active BOOLEAN DEFAULT TRUE,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
    """
  )
  op.execute("CREATE INDEX IF NOT EXISTS idx_grade_scales_tenant ON academics.grade_scales(tenant_id);")
  op.execute(
    """
    CREATE UNIQUE INDEX IF NOT EXISTS uniq_grade_scales_tenant_letter_active
    ON academics.grade_scales(tenant_id, grade_letter)
    WHERE is_active = TRUE;
    """
  )

  # ==================== Class Teachers (Mapping) ====================
  op.execute(
    """
    CREATE TABLE IF NOT EXISTS academics.class_teachers (
      id BIGSERIAL PRIMARY KEY,
      tenant_id BIGINT NOT NULL REFERENCES platform.tenants(id) ON DELETE CASCADE,
      branch_id BIGINT NOT NULL REFERENCES school.branches(id) ON DELETE CASCADE,
      class_id BIGINT NOT NULL REFERENCES academics.classes(id) ON DELETE CASCADE,
      teacher_user_id BIGINT NOT NULL REFERENCES people.users(id) ON DELETE CASCADE,
      subject_id BIGINT REFERENCES academics.subjects(id) ON DELETE SET NULL,
      is_class_teacher BOOLEAN DEFAULT FALSE,
      assigned_date DATE DEFAULT CURRENT_DATE,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      deleted_at TIMESTAMP NULL
    );
    """
  )
  op.execute("CREATE INDEX IF NOT EXISTS idx_class_teachers_tenant ON academics.class_teachers(tenant_id);")
  op.execute("CREATE INDEX IF NOT EXISTS idx_class_teachers_branch ON academics.class_teachers(branch_id);")
  op.execute("CREATE INDEX IF NOT EXISTS idx_class_teachers_class ON academics.class_teachers(class_id);")
  op.execute("CREATE INDEX IF NOT EXISTS idx_class_teachers_teacher ON academics.class_teachers(teacher_user_id);")
  op.execute("CREATE INDEX IF NOT EXISTS idx_class_teachers_subject ON academics.class_teachers(subject_id);")
  op.execute(
    """
    CREATE UNIQUE INDEX IF NOT EXISTS uniq_class_teachers_tenant_teacher_class_subject_active
    ON academics.class_teachers(tenant_id, teacher_user_id, class_id, subject_id)
    WHERE deleted_at IS NULL AND subject_id IS NOT NULL;
    """
  )

  # ==================== Marks ====================
  op.execute(
    """
    CREATE TABLE IF NOT EXISTS academics.marks (
      id BIGSERIAL PRIMARY KEY,
      tenant_id BIGINT NOT NULL REFERENCES platform.tenants(id) ON DELETE CASCADE,
      branch_id BIGINT NOT NULL REFERENCES school.branches(id) ON DELETE CASCADE,
      student_id BIGINT NOT NULL REFERENCES people.students(id) ON DELETE CASCADE,
      class_id BIGINT NOT NULL REFERENCES academics.classes(id) ON DELETE CASCADE,
      subject_id BIGINT NOT NULL REFERENCES academics.subjects(id) ON DELETE CASCADE,
      assessment_type_id SMALLINT NOT NULL REFERENCES academics.assessment_types(id),
      term INT NOT NULL CHECK (term IN (1, 2)),
      marks INT CHECK (marks >= 0 AND marks <= 100),
      grade CHAR(1),
      grade_id SMALLINT REFERENCES academics.grade_scales(id),
      remarks TEXT,
      entered_by_user_id BIGINT NOT NULL REFERENCES people.users(id) ON DELETE RESTRICT,
      entered_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      deleted_at TIMESTAMP NULL
    );
    """
  )
  op.execute("CREATE INDEX IF NOT EXISTS idx_marks_tenant ON academics.marks(tenant_id);")
  op.execute("CREATE INDEX IF NOT EXISTS idx_marks_branch ON academics.marks(branch_id);")
  op.execute("CREATE INDEX IF NOT EXISTS idx_marks_student ON academics.marks(student_id);")
  op.execute("CREATE INDEX IF NOT EXISTS idx_marks_class ON academics.marks(class_id);")
  op.execute("CREATE INDEX IF NOT EXISTS idx_marks_subject ON academics.marks(subject_id);")
  op.execute("CREATE INDEX IF NOT EXISTS idx_marks_assessment ON academics.marks(assessment_type_id);")
  op.execute("CREATE INDEX IF NOT EXISTS idx_marks_entered_by ON academics.marks(entered_by_user_id);")
  op.execute(
    """
    CREATE UNIQUE INDEX IF NOT EXISTS uniq_marks_student_subject_assessment_term_active
    ON academics.marks(student_id, subject_id, assessment_type_id, term)
    WHERE deleted_at IS NULL;
    """
  )

  # ==================== Co-Scholastic Assessments ====================
  op.execute(
    """
    CREATE TABLE IF NOT EXISTS academics.co_scholastic_areas (
      id SMALLSERIAL PRIMARY KEY,
      name VARCHAR(50) NOT NULL UNIQUE,
      description TEXT
    );
    """
  )
  
  # Seed co-scholastic areas
  op.execute(
    """
    INSERT INTO academics.co_scholastic_areas (name, description)
    VALUES 
      ('Drawing and Coloring', 'Art and visual skills'),
      ('Emotional Stability', 'Emotional maturity and stability'),
      ('Adaptability', 'Ability to adapt to changes'),
      ('Confidence', 'Self confidence and participation'),
      ('Hygiene & Cleanliness', 'Personal hygiene practices'),
      ('Discipline', 'Discipline and behavior')
    ON CONFLICT (name) DO NOTHING;
    """
  )

  op.execute(
    """
    CREATE TABLE IF NOT EXISTS academics.co_scholastic_grades (
      id BIGSERIAL PRIMARY KEY,
      tenant_id BIGINT NOT NULL REFERENCES platform.tenants(id) ON DELETE CASCADE,
      student_id BIGINT NOT NULL REFERENCES people.students(id) ON DELETE CASCADE,
      class_id BIGINT NOT NULL REFERENCES academics.classes(id) ON DELETE CASCADE,
      co_scholastic_area_id SMALLINT NOT NULL REFERENCES academics.co_scholastic_areas(id),
      term INT NOT NULL CHECK (term IN (1, 2)),
      grade CHAR(1) CHECK (grade IN ('A', 'B', 'C', 'D', 'E', 'F')),
      remarks TEXT,
      entered_by_user_id BIGINT NOT NULL REFERENCES people.users(id) ON DELETE RESTRICT,
      entered_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      deleted_at TIMESTAMP NULL
    );
    """
  )
  op.execute("CREATE INDEX IF NOT EXISTS idx_co_scholastic_tenant ON academics.co_scholastic_grades(tenant_id);")
  op.execute("CREATE INDEX IF NOT EXISTS idx_co_scholastic_student ON academics.co_scholastic_grades(student_id);")
  op.execute("CREATE INDEX IF NOT EXISTS idx_co_scholastic_class ON academics.co_scholastic_grades(class_id);")
  op.execute(
    """
    CREATE UNIQUE INDEX IF NOT EXISTS uniq_co_scholastic_student_area_term_active
    ON academics.co_scholastic_grades(student_id, co_scholastic_area_id, term)
    WHERE deleted_at IS NULL;
    """
  )


def downgrade() -> None:
  op.execute("DROP TABLE IF EXISTS academics.co_scholastic_grades;")
  op.execute("DROP TABLE IF EXISTS academics.co_scholastic_areas;")
  op.execute("DROP TABLE IF EXISTS academics.marks;")
  op.execute("DROP TABLE IF EXISTS academics.class_teachers;")
  op.execute("DROP TABLE IF EXISTS academics.grade_scales;")
  op.execute("DROP TABLE IF EXISTS academics.assessment_types;")
  op.execute("DROP TABLE IF EXISTS academics.subjects;")
