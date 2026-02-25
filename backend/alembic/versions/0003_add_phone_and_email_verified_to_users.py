"""Add phone_number and is_email_verified to users

Revision ID: 0003_add_phone_email_verified
Revises: 0002_user_identities
Create Date: 2026-02-23
"""

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision = "0003_add_phone_email_verified"
down_revision = "0002_user_identities"
branch_labels = None
depends_on = None


def upgrade() -> None:
  # Add phone_number column (nullable, for phone-based authentication)
  op.add_column(
    "users",
    sa.Column("phone_number", sa.VARCHAR(20), nullable=True),
    schema="people"
  )
  
  # Add is_email_verified column (default False for email-based accounts)
  op.add_column(
    "users",
    sa.Column("is_email_verified", sa.BOOLEAN, nullable=False, server_default="false"),
    schema="people"
  )
  
  # Create index on phone_number for quick phone lookups
  op.create_index(
    "idx_users_phone_number",
    "users",
    ["phone_number"],
    schema="people"
  )
  
  # Create unique index for phone_number per tenant (where not deleted)
  op.execute(
    """
    CREATE UNIQUE INDEX IF NOT EXISTS uniq_users_tenant_phone_active
    ON people.users(tenant_id, phone_number)
    WHERE deleted_at IS NULL AND phone_number IS NOT NULL;
    """
  )


def downgrade() -> None:
  # Drop indexes
  op.drop_index("uniq_users_tenant_phone_active", schema="people", if_exists=True)
  op.drop_index("idx_users_phone_number", schema="people", if_exists=True)
  
  # Drop columns
  op.drop_column("users", "is_email_verified", schema="people")
  op.drop_column("users", "phone_number", schema="people")
