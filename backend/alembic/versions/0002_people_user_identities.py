"""people user identities (firebase mapping)

Revision ID: 0002_user_identities
Revises: 0001_init
Create Date: 2026-02-23
"""

from alembic import op


# revision identifiers, used by Alembic.
revision = "0002_user_identities"
down_revision = "0001_init"
branch_labels = None
depends_on = None


def upgrade() -> None:
  op.execute(
    """
    CREATE TABLE IF NOT EXISTS people.user_identities (
      id BIGSERIAL PRIMARY KEY,
      tenant_id BIGINT NOT NULL REFERENCES platform.tenants(id) ON DELETE CASCADE,
      user_id BIGINT NOT NULL REFERENCES people.users(id) ON DELETE CASCADE,
      provider VARCHAR(30) NOT NULL,
      provider_uid VARCHAR(128) NOT NULL,
      email VARCHAR(255) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      deleted_at TIMESTAMP NULL
    );
    """
  )

  op.execute("CREATE INDEX IF NOT EXISTS idx_user_identities_tenant ON people.user_identities(tenant_id);")
  op.execute("CREATE INDEX IF NOT EXISTS idx_user_identities_user ON people.user_identities(user_id);")
  op.execute("CREATE INDEX IF NOT EXISTS idx_user_identities_provider_uid ON people.user_identities(provider, provider_uid);")
  op.execute(
    """
    CREATE UNIQUE INDEX IF NOT EXISTS uniq_user_identities_tenant_provider_uid_active
    ON people.user_identities(tenant_id, provider, provider_uid)
    WHERE deleted_at IS NULL;
    """
  )


def downgrade() -> None:
  # Non-destructive downgrade (keep data); drop index+table if you really need it.
  pass

