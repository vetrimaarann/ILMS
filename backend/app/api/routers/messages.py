from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.api.deps import require_tenant
from app.db.session import get_db


router = APIRouter(prefix="/messages", tags=["messages"])


class CreateMessage(BaseModel):
  branch_id: int | None = None
  title: str | None = None
  body: str
  # Allowed:
  # - TENANT_ALL: to all tenant users
  # - BRANCH_ALL: to all users in branch_id
  # - ROLE: to role_id users (optionally within branch_id)
  # - TARGETED: explicit recipient_user_ids
  scope: str
  target_role_id: int | None = None
  recipient_user_ids: list[int] | None = None


@router.post("")
def create_message(payload=Depends(require_tenant), body: CreateMessage = None, db: Session = Depends(get_db)):
  if body is None:
    raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Missing body")

  tenant_id = int(payload["tenant_id"])
  role = str(payload.get("role"))
  # Only staff/coordinator/admin can send broadcast.
  if role not in {"school-admin", "coordinator", "branch-coordinator", "staff", "teacher", "super-admin", "bus-staff"}:
    raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not allowed")

  user_sub = str(payload.get("sub", ""))
  sender_id = int(user_sub.split(":", 1)[1]) if user_sub.startswith("user:") else None

  msg = db.execute(
    text(
      """
      INSERT INTO operations.messages
        (tenant_id, branch_id, sender_user_id, title, body, scope, target_role_id)
      VALUES
        (:tenant_id, :branch_id, :sender_user_id, :title, :body, :scope, :target_role_id)
      RETURNING id
      """
    ),
    {
      "tenant_id": tenant_id,
      "branch_id": body.branch_id,
      "sender_user_id": sender_id,
      "title": body.title,
      "body": body.body,
      "scope": body.scope,
      "target_role_id": body.target_role_id,
    },
  ).mappings().first()

  if not msg:
    raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Failed to create message")

  message_id = int(msg["id"])

  # Resolve recipients
  if body.scope == "TARGETED":
    if not body.recipient_user_ids:
      raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="recipient_user_ids required for TARGETED")
    recipients = [{"id": rid} for rid in body.recipient_user_ids]
  elif body.scope == "TENANT_ALL":
    recipients = db.execute(
      text(
        """
        SELECT id
        FROM people.users
        WHERE tenant_id = :tenant_id AND deleted_at IS NULL AND is_active = TRUE
        """
      ),
      {"tenant_id": tenant_id},
    ).mappings().all()
  elif body.scope == "BRANCH_ALL":
    if body.branch_id is None:
      raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="branch_id required for BRANCH_ALL")
    recipients = db.execute(
      text(
        """
        SELECT id
        FROM people.users
        WHERE tenant_id = :tenant_id AND branch_id = :branch_id
          AND deleted_at IS NULL AND is_active = TRUE
        """
      ),
      {"tenant_id": tenant_id, "branch_id": body.branch_id},
    ).mappings().all()
  elif body.scope == "ROLE":
    if body.target_role_id is None:
      raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="target_role_id required for ROLE")
    if body.branch_id is None:
      recipients = db.execute(
        text(
          """
          SELECT id
          FROM people.users
          WHERE tenant_id = :tenant_id AND role_id = :role_id
            AND deleted_at IS NULL AND is_active = TRUE
          """
        ),
        {"tenant_id": tenant_id, "role_id": body.target_role_id},
      ).mappings().all()
    else:
      recipients = db.execute(
        text(
          """
          SELECT id
          FROM people.users
          WHERE tenant_id = :tenant_id AND branch_id = :branch_id AND role_id = :role_id
            AND deleted_at IS NULL AND is_active = TRUE
          """
        ),
        {"tenant_id": tenant_id, "branch_id": body.branch_id, "role_id": body.target_role_id},
      ).mappings().all()
  else:
    raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid scope")

  if recipients:
    db.execute(
      text(
        """
        INSERT INTO operations.message_recipients (message_id, recipient_user_id)
        SELECT :message_id, r.id
        FROM (SELECT unnest(:recipient_ids::bigint[]) AS id) r
        ON CONFLICT (message_id, recipient_user_id) DO NOTHING
        """
      ),
      {"message_id": message_id, "recipient_ids": [int(r["id"]) for r in recipients]},
    )

  db.commit()
  return {"item": {"id": message_id, "recipient_count": len(recipients)}}


@router.get("")
def inbox(payload=Depends(require_tenant), db: Session = Depends(get_db)):
  tenant_id = int(payload["tenant_id"])
  user_sub = str(payload.get("sub", ""))
  if not user_sub.startswith("user:"):
    raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Tenant user required")
  user_id = int(user_sub.split(":", 1)[1])

  rows = db.execute(
    text(
      """
      SELECT m.id, m.title, m.body, m.scope, m.created_at, mr.read_at,
             u.full_name AS sender_name
      FROM operations.message_recipients mr
      JOIN operations.messages m ON m.id = mr.message_id
      LEFT JOIN people.users u ON u.id = m.sender_user_id
      WHERE m.tenant_id = :tenant_id
        AND mr.recipient_user_id = :user_id
        AND m.deleted_at IS NULL
        AND mr.deleted_at IS NULL
      ORDER BY m.created_at DESC
      """
    ),
    {"tenant_id": tenant_id, "user_id": user_id},
  ).mappings().all()
  return {"items": rows}


@router.post("/{message_id}/read")
def mark_read(message_id: int, payload=Depends(require_tenant), db: Session = Depends(get_db)):
  tenant_id = int(payload["tenant_id"])
  user_sub = str(payload.get("sub", ""))
  user_id = int(user_sub.split(":", 1)[1]) if user_sub.startswith("user:") else None
  row = db.execute(
    text(
      """
      UPDATE operations.message_recipients mr
      SET read_at = COALESCE(read_at, CURRENT_TIMESTAMP)
      FROM operations.messages m
      WHERE mr.message_id = m.id
        AND m.tenant_id = :tenant_id
        AND mr.message_id = :message_id
        AND mr.recipient_user_id = :user_id
      RETURNING mr.message_id, mr.read_at
      """
    ),
    {"tenant_id": tenant_id, "message_id": message_id, "user_id": user_id},
  ).mappings().first()
  if not row:
    raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Message not found")
  db.commit()
  return {"item": row}

