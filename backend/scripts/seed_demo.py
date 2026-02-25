from __future__ import annotations

import os
import sys
from pathlib import Path

from sqlalchemy import create_engine, text
from sqlalchemy.orm import Session

BACKEND_ROOT = Path(__file__).resolve().parents[1]
if str(BACKEND_ROOT) not in sys.path:
  sys.path.insert(0, str(BACKEND_ROOT))

from app.core.security import hash_password


def main() -> None:
  database_url = os.environ.get("DATABASE_URL")
  if not database_url:
    raise SystemExit("DATABASE_URL env var is required")

  engine = create_engine(database_url, pool_pre_ping=True)
  with Session(engine) as db:
    # Tenant
    tenant = db.execute(
      text(
        """
        INSERT INTO platform.tenants (name, domain, subscription_plan, is_active)
        VALUES ('Sunkidz', 'sunkidz.ilms.com', 'Enterprise', TRUE)
        ON CONFLICT (domain) DO UPDATE SET name = EXCLUDED.name
        RETURNING id
        """
      )
    ).mappings().first()
    tenant_id = int(tenant["id"])

    # Roles
    roles = [
      "super-admin",
      "school-admin",
      "coordinator",
      "staff",
      "bus-staff",
      "parent",
      "student",
    ]
    for r in roles:
      db.execute(
        text("INSERT INTO people.roles (role_name) VALUES (:r) ON CONFLICT (role_name) DO NOTHING"),
        {"r": r},
      )

    role_ids = {
      row["role_name"]: int(row["id"])
      for row in db.execute(text("SELECT id, role_name FROM people.roles")).mappings().all()
    }

    # Branch (idempotent)
    branch_row = db.execute(
      text("SELECT id FROM school.branches WHERE tenant_id=:t AND name='Munnekolala' AND deleted_at IS NULL LIMIT 1"),
      {"t": tenant_id},
    ).mappings().first()
    if not branch_row:
      branch_row = db.execute(
        text(
          """
          INSERT INTO school.branches (tenant_id, name, address)
          VALUES (:tenant_id, 'Munnekolala', 'Bangalore, India')
          RETURNING id
          """
        ),
        {"tenant_id": tenant_id},
      ).mappings().first()
    branch_id = int(branch_row["id"])

    # Users (password: demo123)
    users = [
      ("Roopa S", "admin@sunkidz.com", "school-admin"),
      ("Meera", "coordinator@sunkidz.com", "coordinator"),
      ("Priya", "teacher@sunkidz.com", "staff"),
      ("Ramesh Kumar", "driver@sunkidz.com", "bus-staff"),
      ("Rajesh Kumar", "parent@sunkidz.com", "parent"),
      ("Arjun", "student@sunkidz.com", "student"),
    ]

    for full_name, email, role in users:
      db.execute(
        text(
          """
          INSERT INTO people.users (tenant_id, branch_id, role_id, full_name, email, password_hash, is_active)
          VALUES (:tenant_id, :branch_id, :role_id, :full_name, :email, :password_hash, TRUE)
          ON CONFLICT DO NOTHING
          """
        ),
        {
          "tenant_id": tenant_id,
          "branch_id": branch_id if role != "school-admin" else None,
          "role_id": role_ids[role],
          "full_name": full_name,
          "email": email,
          "password_hash": hash_password("demo123"),
        },
      )

    # Students + parents (align with BusStaffDashboard mock list)
    demo_kids = [
      ("Arjun Patel", "SUN2026001", "IG3A-01", "2021-01-10", "M", "Rajesh Kumar", "parent1@sunkidz.com", "+91 98765 43210", "Father"),
      ("Meera Nair", "SUN2026002", "IG3A-02", "2021-02-18", "F", "Priya Nair", "parent2@sunkidz.com", "+91 98765 43211", "Mother"),
      ("Kabir Malhotra", "SUN2026003", "IG3A-03", "2021-03-22", "M", "Rohit Malhotra", "parent3@sunkidz.com", "+91 98765 43212", "Father"),
      ("Saanvi Kapoor", "SUN2026004", "IG3A-04", "2021-04-05", "F", "Anjali Kapoor", "parent4@sunkidz.com", "+91 98765 43213", "Mother"),
      ("Aarav Kumar", "SUN2026005", "IG3A-05", "2021-05-12", "M", "Rajesh Kumar", "parent5@sunkidz.com", "+91 98765 43214", "Father"),
    ]

    kid_ids: list[int] = []
    for full_name, adm_no, roll_no, dob, gender, parent_name, parent_email, _phone, relationship in demo_kids:
      # Parent user
      db.execute(
        text(
          """
          INSERT INTO people.users (tenant_id, branch_id, role_id, full_name, email, password_hash, is_active)
          VALUES (:tenant_id, :branch_id, :role_id, :full_name, :email, :password_hash, TRUE)
          ON CONFLICT DO NOTHING
          """
        ),
        {
          "tenant_id": tenant_id,
          "branch_id": branch_id,
          "role_id": role_ids["parent"],
          "full_name": parent_name,
          "email": parent_email,
          "password_hash": hash_password("demo123"),
        },
      )

      student_row = db.execute(
        text("SELECT id FROM people.students WHERE tenant_id=:t AND admission_number=:a AND deleted_at IS NULL"),
        {"t": tenant_id, "a": adm_no},
      ).mappings().first()
      if not student_row:
        student_row = db.execute(
          text(
            """
            INSERT INTO people.students (tenant_id, branch_id, full_name, dob, gender, admission_number, class_roll_no, joined_date, status)
            VALUES (:tenant_id, :branch_id, :full_name, :dob, :gender, :admission_number, :class_roll_no, '2024-01-15', 'ACTIVE')
            RETURNING id
            """
          ),
          {
            "tenant_id": tenant_id,
            "branch_id": branch_id,
            "full_name": full_name,
            "dob": dob,
            "gender": gender,
            "admission_number": adm_no,
            "class_roll_no": roll_no,
          },
        ).mappings().first()

      student_id = int(student_row["id"])
      kid_ids.append(student_id)

      parent_id = int(
        db.execute(
          text("SELECT id FROM people.users WHERE tenant_id=:t AND email=:e AND deleted_at IS NULL"),
          {"t": tenant_id, "e": parent_email},
        )
        .mappings()
        .first()["id"]
      )
      db.execute(
        text(
          """
          INSERT INTO people.parent_students (parent_user_id, student_id, relationship, is_primary)
          VALUES (:p, :s, :relationship, TRUE)
          ON CONFLICT (parent_user_id, student_id) DO NOTHING
          """
        ),
        {"p": parent_id, "s": student_id, "relationship": relationship},
      )

    # Class (idempotent)
    cls = db.execute(
      text(
        "SELECT id FROM academics.classes WHERE tenant_id=:t AND branch_id=:b AND name='IG3-A' AND deleted_at IS NULL LIMIT 1"
      ),
      {"t": tenant_id, "b": branch_id},
    ).mappings().first()
    if not cls:
      cls = db.execute(
        text(
          """
          INSERT INTO academics.classes (tenant_id, branch_id, name, capacity)
          VALUES (:tenant_id, :branch_id, 'IG3-A', 22)
          RETURNING id
          """
        ),
        {"tenant_id": tenant_id, "branch_id": branch_id},
      ).mappings().first()
    class_id = int(cls["id"])

    for sid in kid_ids:
      exists = db.execute(
        text(
          """
          SELECT id FROM academics.class_enrollments
          WHERE tenant_id=:t AND student_id=:s AND deleted_at IS NULL AND status='ACTIVE'
          LIMIT 1
          """
        ),
        {"t": tenant_id, "s": sid},
      ).mappings().first()
      if not exists:
        db.execute(
          text(
            """
            INSERT INTO academics.class_enrollments (tenant_id, student_id, class_id, start_date, status)
            VALUES (:tenant_id, :student_id, :class_id, CURRENT_DATE, 'ACTIVE')
            """
          ),
          {"tenant_id": tenant_id, "student_id": sid, "class_id": class_id},
        )

    # Transport route + assignment (idempotent)
    driver_id = int(
      db.execute(text("SELECT id FROM people.users WHERE tenant_id=:t AND email='driver@sunkidz.com'"), {"t": tenant_id})
      .mappings()
      .first()["id"]
    )
    route = db.execute(
      text(
        """
        SELECT id
        FROM operations.transport_routes
        WHERE tenant_id=:t AND branch_id=:b AND name='Route 3 - Marathahalli' AND deleted_at IS NULL
        LIMIT 1
        """
      ),
      {"t": tenant_id, "b": branch_id},
    ).mappings().first()
    if not route:
      route = db.execute(
        text(
          """
          INSERT INTO operations.transport_routes (tenant_id, branch_id, name, vehicle_no, driver_user_id)
          VALUES (:tenant_id, :branch_id, 'Route 3 - Marathahalli', 'KA-01-AB-1234', :driver_id)
          RETURNING id
          """
        ),
        {"tenant_id": tenant_id, "branch_id": branch_id, "driver_id": driver_id},
      ).mappings().first()
    route_id = int(route["id"])
    # Stops + assignments
    stops = [
      ("Marathahalli Bridge", 1, "7:15 AM"),
      ("Spice Garden", 2, "7:22 AM"),
      ("HAL Stop", 3, "7:30 AM"),
      ("Munnekolala Signal", 4, "7:35 AM"),
    ]
    stop_ids: dict[str, int] = {}
    for name, seq, _time in stops:
      existing = db.execute(
        text(
          """
          SELECT id FROM operations.transport_stops
          WHERE tenant_id=:t AND route_id=:r AND name=:name AND deleted_at IS NULL
          LIMIT 1
          """
        ),
        {"t": tenant_id, "r": route_id, "name": name},
      ).mappings().first()
      if existing:
        stop_ids[name] = int(existing["id"])
      else:
        row = db.execute(
          text(
            """
            INSERT INTO operations.transport_stops (tenant_id, route_id, name, sequence)
            VALUES (:tenant_id, :route_id, :name, :seq)
            RETURNING id
            """
          ),
          {"tenant_id": tenant_id, "route_id": route_id, "name": name, "seq": seq},
        ).mappings().first()
        stop_ids[name] = int(row["id"])

    kid_stop_map = {
      "IG3A-01": "Marathahalli Bridge",
      "IG3A-02": "Marathahalli Bridge",
      "IG3A-03": "Spice Garden",
      "IG3A-04": "HAL Stop",
      "IG3A-05": "Munnekolala Signal",
    }
    kid_time_map = {
      "Marathahalli Bridge": "7:15 AM",
      "Spice Garden": "7:22 AM",
      "HAL Stop": "7:30 AM",
      "Munnekolala Signal": "7:35 AM",
    }

    for full_name, adm_no, roll_no, _dob, _gender, _pname, _pemail, _phone, _rel in demo_kids:
      sid = int(
        db.execute(
          text("SELECT id FROM people.students WHERE tenant_id=:t AND admission_number=:a AND deleted_at IS NULL"),
          {"t": tenant_id, "a": adm_no},
        )
        .mappings()
        .first()["id"]
      )
      stop_name = kid_stop_map[roll_no]
      exists = db.execute(
        text(
          """
          SELECT id FROM operations.transport_assignments
          WHERE tenant_id=:t AND student_id=:s AND route_id=:r AND deleted_at IS NULL
          LIMIT 1
          """
        ),
        {"t": tenant_id, "s": sid, "r": route_id},
      ).mappings().first()
      if not exists:
        db.execute(
          text(
            """
            INSERT INTO operations.transport_assignments (tenant_id, student_id, route_id, stop_id, pickup_time, is_active)
            VALUES (:tenant_id, :student_id, :route_id, :stop_id, :pickup_time, TRUE)
            """
          ),
          {
            "tenant_id": tenant_id,
            "student_id": sid,
            "route_id": route_id,
            "stop_id": stop_ids[stop_name],
            "pickup_time": kid_time_map[stop_name],
          },
        )

    db.commit()
    print("Seeded demo tenant: Sunkidz")


if __name__ == "__main__":
  main()

