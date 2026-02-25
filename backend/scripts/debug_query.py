from __future__ import annotations

import os
from sqlalchemy import create_engine, text


def main() -> None:
  url = os.environ.get("DATABASE_URL", "postgresql+psycopg://postgres@localhost:5432/ilms")
  engine = create_engine(url, pool_pre_ping=True)
  with engine.connect() as conn:
    row = conn.execute(
      text(
        "SELECT id, tenant_id, email, password_hash, is_active, deleted_at FROM people.users WHERE email=:email LIMIT 1"
      ),
      {"email": "parent@sunkidz.com"},
    ).mappings().first()
    print(row)


if __name__ == "__main__":
  main()

