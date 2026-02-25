from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.api.deps import require_tenant
from app.db.session import get_db


router = APIRouter(prefix="/transport", tags=["transport"])


@router.get("/routes")
def list_routes(payload=Depends(require_tenant), db: Session = Depends(get_db)):
  tenant_id = int(payload["tenant_id"])
  rows = db.execute(
    text(
      """
      SELECT id, branch_id, name, vehicle_no, driver_user_id
      FROM operations.transport_routes
      WHERE tenant_id = :tenant_id AND deleted_at IS NULL
      ORDER BY id ASC
      """
    ),
    {"tenant_id": tenant_id},
  ).mappings().all()
  return {"items": rows}


@router.get("/routes/{route_id}/kids")
def list_route_kids(route_id: int, payload=Depends(require_tenant), db: Session = Depends(get_db)):
  tenant_id = int(payload["tenant_id"])
  rows = db.execute(
    text(
      """
      SELECT DISTINCT ON (a.student_id)
        a.student_id,
        s.full_name AS student_name,
        s.class_roll_no,
        st.name AS stop_name,
        a.pickup_time,
        pu.parent_name,
        pu.parent_email
      FROM operations.transport_assignments a
      JOIN people.students s ON s.id = a.student_id
      LEFT JOIN operations.transport_stops st ON st.id = a.stop_id
      LEFT JOIN LATERAL (
        SELECT u.full_name AS parent_name, u.email AS parent_email
        FROM people.parent_students ps
        JOIN people.users u ON u.id = ps.parent_user_id
        WHERE ps.student_id = a.student_id
          AND ps.deleted_at IS NULL
          AND ps.is_primary = TRUE
          AND u.deleted_at IS NULL
        ORDER BY ps.created_at DESC
        LIMIT 1
      ) pu ON TRUE
      WHERE a.tenant_id = :tenant_id
        AND a.route_id = :route_id
        AND a.deleted_at IS NULL
        AND a.is_active = TRUE
      ORDER BY a.student_id, st.sequence NULLS LAST, s.full_name ASC
      """
    ),
    {"tenant_id": tenant_id, "route_id": route_id},
  ).mappings().all()
  return {"items": rows}


class StartTripBody(BaseModel):
  route_id: int
  direction: str = "PICKUP"  # PICKUP | DROP


@router.post("/trips/start")
def start_trip(body: StartTripBody, payload=Depends(require_tenant), db: Session = Depends(get_db)):
  tenant_id = int(payload["tenant_id"])
  user_sub = str(payload.get("sub", ""))
  started_by = int(user_sub.split(":", 1)[1]) if user_sub.startswith("user:") else None

  row = db.execute(
    text(
      """
      INSERT INTO operations.transport_trips
        (tenant_id, route_id, trip_date, direction, status, started_at, started_by_user_id)
      VALUES
        (:tenant_id, :route_id, CURRENT_DATE, :direction, 'STARTED', CURRENT_TIMESTAMP, :started_by)
      RETURNING id
      """
    ),
    {"tenant_id": tenant_id, "route_id": body.route_id, "direction": body.direction, "started_by": started_by},
  ).mappings().first()

  # Initialize trip kid statuses from active assignments
  if row:
    trip_id = int(row["id"])
    db.execute(
      text(
        """
        INSERT INTO operations.transport_trip_kids (trip_id, student_id, status)
        SELECT :trip_id, a.student_id, 'WAITING'
        FROM operations.transport_assignments a
        WHERE a.tenant_id = :tenant_id
          AND a.route_id = :route_id
          AND a.deleted_at IS NULL
          AND a.is_active = TRUE
        ON CONFLICT (trip_id, student_id) DO NOTHING
        """
      ),
      {"trip_id": trip_id, "tenant_id": tenant_id, "route_id": body.route_id},
    )

  db.commit()
  return {"item": row}


class MarkKidStatusBody(BaseModel):
  status: str  # ONBOARD | DROPPED


@router.post("/trips/{trip_id}/kids/{student_id}")
def mark_kid_status(
  trip_id: int,
  student_id: int,
  body: MarkKidStatusBody,
  payload=Depends(require_tenant),
  db: Session = Depends(get_db),
):
  if body.status not in {"ONBOARD", "DROPPED"}:
    raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid status")
  tenant_id = int(payload["tenant_id"])
  row = db.execute(
    text(
      """
      UPDATE operations.transport_trip_kids
      SET status = :status, updated_at = CURRENT_TIMESTAMP
      WHERE trip_id = :trip_id AND student_id = :student_id AND deleted_at IS NULL
      RETURNING trip_id, student_id, status, updated_at
      """
    ),
    {"status": body.status, "trip_id": trip_id, "student_id": student_id},
  ).mappings().first()
  if not row:
    raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Trip kid not found")
  db.commit()
  return {"item": row}

