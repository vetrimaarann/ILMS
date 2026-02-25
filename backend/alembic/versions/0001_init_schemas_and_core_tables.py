"""init schemas and core tables

Revision ID: 0001_init
Revises: 
Create Date: 2026-02-22
"""

from alembic import op


# revision identifiers, used by Alembic.
revision = "0001_init"
down_revision = None
branch_labels = None
depends_on = None


def upgrade() -> None:
  # Schemas
  op.execute("CREATE SCHEMA IF NOT EXISTS platform;")
  op.execute("CREATE SCHEMA IF NOT EXISTS school;")
  op.execute("CREATE SCHEMA IF NOT EXISTS academics;")
  op.execute("CREATE SCHEMA IF NOT EXISTS finance;")
  op.execute("CREATE SCHEMA IF NOT EXISTS people;")
  op.execute("CREATE SCHEMA IF NOT EXISTS operations;")
  op.execute("CREATE SCHEMA IF NOT EXISTS audit;")

  # Platform tables
  op.execute(
    """
    CREATE TABLE IF NOT EXISTS platform.tenants (
      id BIGSERIAL PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      domain VARCHAR(255) UNIQUE,
      subscription_plan VARCHAR(50),
      is_active BOOLEAN DEFAULT TRUE,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      deleted_at TIMESTAMP NULL
    );
    """
  )

  op.execute(
    """
    CREATE TABLE IF NOT EXISTS platform.modules (
      id BIGSERIAL PRIMARY KEY,
      module_key VARCHAR(100) UNIQUE NOT NULL,
      deleted_at TIMESTAMP NULL
    );
    """
  )

  op.execute(
    """
    CREATE TABLE IF NOT EXISTS platform.tenant_modules (
      tenant_id BIGINT NOT NULL REFERENCES platform.tenants(id) ON DELETE CASCADE,
      module_id BIGINT NOT NULL REFERENCES platform.modules(id) ON DELETE CASCADE,
      enabled BOOLEAN NOT NULL DEFAULT TRUE,
      enabled_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      deleted_at TIMESTAMP NULL,
      PRIMARY KEY (tenant_id, module_id)
    );
    """
  )

  op.execute(
    """
    CREATE TABLE IF NOT EXISTS platform.platform_users (
      id BIGSERIAL PRIMARY KEY,
      full_name VARCHAR(255) NOT NULL,
      email VARCHAR(255) UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      is_active BOOLEAN DEFAULT TRUE,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      deleted_at TIMESTAMP NULL
    );
    """
  )

  # People tables
  op.execute(
    """
    CREATE TABLE IF NOT EXISTS people.roles (
      id SMALLSERIAL PRIMARY KEY,
      role_name VARCHAR(50) UNIQUE NOT NULL
    );
    """
  )

  op.execute(
    """
    CREATE TABLE IF NOT EXISTS people.users (
      id BIGSERIAL PRIMARY KEY,
      tenant_id BIGINT REFERENCES platform.tenants(id) ON DELETE CASCADE,
      branch_id BIGINT NULL,
      role_id SMALLINT REFERENCES people.roles(id),
      full_name VARCHAR(255) NOT NULL,
      email VARCHAR(255) NOT NULL,
      password_hash TEXT NOT NULL,
      is_active BOOLEAN DEFAULT TRUE,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      deleted_at TIMESTAMP NULL
    );
    """
  )

  op.execute("CREATE INDEX IF NOT EXISTS idx_users_tenant ON people.users(tenant_id);")
  op.execute("CREATE INDEX IF NOT EXISTS idx_users_role ON people.users(role_id);")
  op.execute("CREATE INDEX IF NOT EXISTS idx_users_branch ON people.users(branch_id);")
  # Per-tenant unique email (ignores deleted rows)
  op.execute(
    """
    CREATE UNIQUE INDEX IF NOT EXISTS uniq_users_tenant_email_active
    ON people.users(tenant_id, email)
    WHERE deleted_at IS NULL;
    """
  )

  # School tables
  op.execute(
    """
    CREATE TABLE IF NOT EXISTS school.branches (
      id BIGSERIAL PRIMARY KEY,
      tenant_id BIGINT REFERENCES platform.tenants(id) ON DELETE CASCADE,
      name VARCHAR(255) NOT NULL,
      address TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      deleted_at TIMESTAMP NULL
    );
    """
  )

  # Now that branches exist, enforce FK for users.branch_id (nullable).
  op.execute(
    """
    DO $$
    BEGIN
      IF NOT EXISTS (
        SELECT 1
        FROM information_schema.table_constraints
        WHERE constraint_name = 'fk_people_users_branch'
          AND table_schema = 'people'
          AND table_name = 'users'
      ) THEN
        ALTER TABLE people.users
          ADD CONSTRAINT fk_people_users_branch
          FOREIGN KEY (branch_id) REFERENCES school.branches(id)
          ON DELETE SET NULL;
      END IF;
    END $$;
    """
  )

  # Academics
  op.execute(
    """
    CREATE TABLE IF NOT EXISTS academics.classes (
      id BIGSERIAL PRIMARY KEY,
      tenant_id BIGINT REFERENCES platform.tenants(id),
      branch_id BIGINT REFERENCES school.branches(id),
      name VARCHAR(100),
      capacity INT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      deleted_at TIMESTAMP NULL
    );
    """
  )
  op.execute(
    """
    CREATE UNIQUE INDEX IF NOT EXISTS uniq_classes_tenant_branch_name_active
    ON academics.classes(tenant_id, branch_id, name)
    WHERE deleted_at IS NULL;
    """
  )

  # Students (generated per your requirements)
  op.execute(
    """
    CREATE TABLE IF NOT EXISTS people.students (
      id BIGSERIAL PRIMARY KEY,
      tenant_id BIGINT NOT NULL REFERENCES platform.tenants(id) ON DELETE CASCADE,
      branch_id BIGINT NOT NULL REFERENCES school.branches(id) ON DELETE RESTRICT,
      full_name VARCHAR(255) NOT NULL,
      dob DATE NOT NULL,
      gender VARCHAR(20),
      admission_number VARCHAR(100),
      class_roll_no VARCHAR(50),
      photo_url TEXT,
      joined_date DATE,
      status VARCHAR(20) DEFAULT 'ACTIVE',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      deleted_at TIMESTAMP NULL
    );
    """
  )
  op.execute("CREATE INDEX IF NOT EXISTS idx_students_tenant ON people.students(tenant_id);")
  op.execute("CREATE INDEX IF NOT EXISTS idx_students_branch ON people.students(branch_id);")

  # Parent-student mapping (join)
  op.execute(
    """
    CREATE TABLE IF NOT EXISTS people.parent_students (
      parent_user_id BIGINT NOT NULL REFERENCES people.users(id) ON DELETE CASCADE,
      student_id BIGINT NOT NULL REFERENCES people.students(id) ON DELETE CASCADE,
      relationship VARCHAR(50),
      is_primary BOOLEAN DEFAULT FALSE,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      deleted_at TIMESTAMP NULL,
      PRIMARY KEY (parent_user_id, student_id)
    );
    """
  )

  # Enrollment (so students can change classes over time)
  op.execute(
    """
    CREATE TABLE IF NOT EXISTS academics.class_enrollments (
      id BIGSERIAL PRIMARY KEY,
      tenant_id BIGINT NOT NULL REFERENCES platform.tenants(id) ON DELETE CASCADE,
      student_id BIGINT NOT NULL REFERENCES people.students(id) ON DELETE CASCADE,
      class_id BIGINT NOT NULL REFERENCES academics.classes(id) ON DELETE RESTRICT,
      start_date DATE,
      end_date DATE,
      status VARCHAR(20) DEFAULT 'ACTIVE',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      deleted_at TIMESTAMP NULL
    );
    """
  )
  op.execute(
    """
    CREATE UNIQUE INDEX IF NOT EXISTS uniq_active_enrollment_per_student
    ON academics.class_enrollments(tenant_id, student_id)
    WHERE deleted_at IS NULL AND status = 'ACTIVE';
    """
  )

  # Operations: enquiries (from your DDL + soft delete)
  op.execute(
    """
    CREATE TABLE IF NOT EXISTS operations.enquiries (
      id BIGSERIAL PRIMARY KEY,
      tenant_id BIGINT REFERENCES platform.tenants(id),
      branch_id BIGINT REFERENCES school.branches(id),
      student_name VARCHAR(255),
      dob DATE NOT NULL,
      parent_name VARCHAR(255),
      phone VARCHAR(20),
      status VARCHAR(50) DEFAULT 'ENQUIRY',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      deleted_at TIMESTAMP NULL
    );
    """
  )
  op.execute("CREATE INDEX IF NOT EXISTS idx_enquiries_tenant ON operations.enquiries(tenant_id);")
  op.execute("CREATE INDEX IF NOT EXISTS idx_enquiries_branch ON operations.enquiries(branch_id);")
  op.execute("CREATE INDEX IF NOT EXISTS idx_enquiries_status ON operations.enquiries(status);")

  # Academics: attendance (from your DDL + FKs + uniqueness + soft delete)
  op.execute(
    """
    CREATE TABLE IF NOT EXISTS academics.attendance (
      id BIGSERIAL PRIMARY KEY,
      tenant_id BIGINT REFERENCES platform.tenants(id),
      branch_id BIGINT REFERENCES school.branches(id),
      student_id BIGINT REFERENCES people.students(id) ON DELETE CASCADE,
      attendance_date DATE NOT NULL,
      status VARCHAR(20) CHECK (status IN ('PRESENT','ABSENT')),
      marked_by BIGINT REFERENCES people.users(id),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      deleted_at TIMESTAMP NULL
    );
    """
  )
  op.execute(
    """
    CREATE UNIQUE INDEX IF NOT EXISTS uniq_attendance_tenant_student_date
    ON academics.attendance(tenant_id, student_id, attendance_date)
    WHERE deleted_at IS NULL;
    """
  )

  # Finance: fee structures + fee plans scaffolding
  op.execute(
    """
    CREATE TABLE IF NOT EXISTS finance.fee_plans (
      id BIGSERIAL PRIMARY KEY,
      tenant_id BIGINT NOT NULL REFERENCES platform.tenants(id) ON DELETE CASCADE,
      name VARCHAR(50) NOT NULL,
      frequency VARCHAR(20) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      deleted_at TIMESTAMP NULL
    );
    """
  )
  op.execute(
    """
    CREATE UNIQUE INDEX IF NOT EXISTS uniq_fee_plans_tenant_name_active
    ON finance.fee_plans(tenant_id, name)
    WHERE deleted_at IS NULL;
    """
  )
  op.execute(
    """
    CREATE TABLE IF NOT EXISTS finance.fee_structures (
      id BIGSERIAL PRIMARY KEY,
      tenant_id BIGINT REFERENCES platform.tenants(id),
      class_id BIGINT REFERENCES academics.classes(id),
      fee_plan_id BIGINT REFERENCES finance.fee_plans(id),
      amount NUMERIC(12,2),
      academic_year VARCHAR(20),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      deleted_at TIMESTAMP NULL
    );
    """
  )
  op.execute("CREATE INDEX IF NOT EXISTS idx_fee_structures_tenant ON finance.fee_structures(tenant_id);")

  # Operations: messaging (targeted + broadcast)
  op.execute(
    """
    CREATE TABLE IF NOT EXISTS operations.messages (
      id BIGSERIAL PRIMARY KEY,
      tenant_id BIGINT REFERENCES platform.tenants(id),
      branch_id BIGINT REFERENCES school.branches(id),
      sender_user_id BIGINT REFERENCES people.users(id),
      title VARCHAR(255),
      body TEXT NOT NULL,
      scope VARCHAR(30) NOT NULL,
      target_role_id SMALLINT REFERENCES people.roles(id),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      deleted_at TIMESTAMP NULL
    );
    """
  )
  op.execute(
    """
    CREATE TABLE IF NOT EXISTS operations.message_recipients (
      message_id BIGINT NOT NULL REFERENCES operations.messages(id) ON DELETE CASCADE,
      recipient_user_id BIGINT NOT NULL REFERENCES people.users(id) ON DELETE CASCADE,
      delivered_at TIMESTAMP,
      read_at TIMESTAMP,
      deleted_at TIMESTAMP NULL,
      PRIMARY KEY (message_id, recipient_user_id)
    );
    """
  )

  # Operations: leave requests (parent -> staff approves)
  op.execute(
    """
    CREATE TABLE IF NOT EXISTS operations.leave_requests (
      id BIGSERIAL PRIMARY KEY,
      tenant_id BIGINT NOT NULL REFERENCES platform.tenants(id) ON DELETE CASCADE,
      branch_id BIGINT NOT NULL REFERENCES school.branches(id) ON DELETE RESTRICT,
      student_id BIGINT NOT NULL REFERENCES people.students(id) ON DELETE CASCADE,
      parent_user_id BIGINT NOT NULL REFERENCES people.users(id) ON DELETE RESTRICT,
      from_date DATE NOT NULL,
      to_date DATE NOT NULL,
      reason TEXT,
      status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
      decided_by_user_id BIGINT REFERENCES people.users(id),
      decided_at TIMESTAMP,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      deleted_at TIMESTAMP NULL
    );
    """
  )
  op.execute("CREATE INDEX IF NOT EXISTS idx_leave_requests_tenant ON operations.leave_requests(tenant_id);")
  op.execute("CREATE INDEX IF NOT EXISTS idx_leave_requests_status ON operations.leave_requests(status);")

  # Operations: transport (bus staff dashboard)
  op.execute(
    """
    CREATE TABLE IF NOT EXISTS operations.transport_routes (
      id BIGSERIAL PRIMARY KEY,
      tenant_id BIGINT NOT NULL REFERENCES platform.tenants(id) ON DELETE CASCADE,
      branch_id BIGINT NOT NULL REFERENCES school.branches(id) ON DELETE RESTRICT,
      name VARCHAR(255) NOT NULL,
      vehicle_no VARCHAR(50),
      driver_user_id BIGINT REFERENCES people.users(id),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      deleted_at TIMESTAMP NULL
    );
    """
  )
  op.execute(
    """
    CREATE TABLE IF NOT EXISTS operations.transport_stops (
      id BIGSERIAL PRIMARY KEY,
      tenant_id BIGINT NOT NULL REFERENCES platform.tenants(id) ON DELETE CASCADE,
      route_id BIGINT NOT NULL REFERENCES operations.transport_routes(id) ON DELETE CASCADE,
      name VARCHAR(255) NOT NULL,
      sequence INT NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      deleted_at TIMESTAMP NULL
    );
    """
  )
  op.execute(
    """
    CREATE TABLE IF NOT EXISTS operations.transport_assignments (
      id BIGSERIAL PRIMARY KEY,
      tenant_id BIGINT NOT NULL REFERENCES platform.tenants(id) ON DELETE CASCADE,
      student_id BIGINT NOT NULL REFERENCES people.students(id) ON DELETE CASCADE,
      route_id BIGINT NOT NULL REFERENCES operations.transport_routes(id) ON DELETE CASCADE,
      stop_id BIGINT REFERENCES operations.transport_stops(id),
      pickup_time VARCHAR(20),
      is_active BOOLEAN DEFAULT TRUE,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      deleted_at TIMESTAMP NULL
    );
    """
  )
  op.execute(
    """
    CREATE TABLE IF NOT EXISTS operations.transport_trips (
      id BIGSERIAL PRIMARY KEY,
      tenant_id BIGINT NOT NULL REFERENCES platform.tenants(id) ON DELETE CASCADE,
      route_id BIGINT NOT NULL REFERENCES operations.transport_routes(id) ON DELETE CASCADE,
      trip_date DATE NOT NULL,
      direction VARCHAR(20) NOT NULL,
      status VARCHAR(20) NOT NULL DEFAULT 'PLANNED',
      started_at TIMESTAMP,
      ended_at TIMESTAMP,
      started_by_user_id BIGINT REFERENCES people.users(id),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      deleted_at TIMESTAMP NULL
    );
    """
  )
  op.execute(
    """
    CREATE TABLE IF NOT EXISTS operations.transport_trip_kids (
      trip_id BIGINT NOT NULL REFERENCES operations.transport_trips(id) ON DELETE CASCADE,
      student_id BIGINT NOT NULL REFERENCES people.students(id) ON DELETE CASCADE,
      status VARCHAR(20) NOT NULL DEFAULT 'WAITING',
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      deleted_at TIMESTAMP NULL,
      PRIMARY KEY (trip_id, student_id)
    );
    """
  )

  # Audit (keep without FKs to avoid blocking deletes/soft-deletes)
  op.execute(
    """
    CREATE TABLE IF NOT EXISTS audit.activity_logs (
      id BIGSERIAL PRIMARY KEY,
      tenant_id BIGINT,
      user_id BIGINT,
      action VARCHAR(255),
      entity_type VARCHAR(100),
      entity_id BIGINT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
    """
  )


def downgrade() -> None:
  # Drop in reverse dependency order. Schemas are kept to avoid accidental data loss.
  op.execute("DROP TABLE IF EXISTS audit.activity_logs;")
  op.execute("DROP TABLE IF EXISTS operations.transport_trip_kids;")
  op.execute("DROP TABLE IF EXISTS operations.transport_trips;")
  op.execute("DROP TABLE IF EXISTS operations.transport_assignments;")
  op.execute("DROP TABLE IF EXISTS operations.transport_stops;")
  op.execute("DROP TABLE IF EXISTS operations.transport_routes;")
  op.execute("DROP TABLE IF EXISTS operations.leave_requests;")
  op.execute("DROP TABLE IF EXISTS operations.message_recipients;")
  op.execute("DROP TABLE IF EXISTS operations.messages;")
  op.execute("DROP TABLE IF EXISTS finance.fee_structures;")
  op.execute("DROP TABLE IF EXISTS finance.fee_plans;")
  op.execute("DROP TABLE IF EXISTS academics.attendance;")
  op.execute("DROP TABLE IF EXISTS operations.enquiries;")
  op.execute("DROP TABLE IF EXISTS academics.class_enrollments;")
  op.execute("DROP TABLE IF EXISTS people.parent_students;")
  op.execute("DROP TABLE IF EXISTS people.students;")
  op.execute("DROP TABLE IF EXISTS academics.classes;")
  op.execute("ALTER TABLE IF EXISTS people.users DROP CONSTRAINT IF EXISTS fk_people_users_branch;")
  op.execute("DROP TABLE IF EXISTS school.branches;")
  op.execute("DROP TABLE IF EXISTS people.users;")
  op.execute("DROP TABLE IF EXISTS people.roles;")
  op.execute("DROP TABLE IF EXISTS platform.platform_users;")
  op.execute("DROP TABLE IF EXISTS platform.tenant_modules;")
  op.execute("DROP TABLE IF EXISTS platform.modules;")
  op.execute("DROP TABLE IF EXISTS platform.tenants;")

