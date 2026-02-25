"""Add user lifecycle status + approval metadata

Revision ID: 0005_user_status
Revises: 0004_marks_schema
Create Date: 2026-02-25
"""

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision = "0005_user_status"
down_revision = "0004_marks_schema"
branch_labels = None
depends_on = None


def upgrade() -> None:
  # User lifecycle status
  op.add_column(
    "users",
    sa.Column("status", sa.VARCHAR(30), nullable=False, server_default="APPROVED"),
    schema="people",
  )

  # Track who approved (audit trail; optional for now)
  op.add_column(
    "users",
    sa.Column("approved_by_user_id", sa.BIGINT(), nullable=True),
    schema="people",
  )
  op.add_column(
    "users",
    sa.Column("approved_at", sa.TIMESTAMP(), nullable=True),
    schema="people",
  )

  # Constrain status values (Postgres CHECK)
  op.execute(
    """
    ALTER TABLE people.users
    ADD CONSTRAINT chk_people_users_status
    CHECK (status IN ('REGISTERED','PENDING_APPROVAL','APPROVED','REJECTED','DISABLED'));
    """
  )

  # Helpful index for approvals listing
  op.execute(
    """
    CREATE INDEX IF NOT EXISTS idx_users_tenant_status_active
    ON people.users(tenant_id, status)
    WHERE deleted_at IS NULL;
    """
  )


def downgrade() -> None:
  # Non-destructive downgrade (keep data)
  pass

