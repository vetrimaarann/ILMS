# ILMS Backend (FastAPI)

This backend provides APIs for the ILMS Flutter app and uses PostgreSQL.

## Local development (Windows)

1. Create a virtual env and install deps:

```bash
python -m venv .venv
.\.venv\Scripts\pip install -r requirements.txt
```

2. Configure environment:

- Copy `.env.example` to `.env` and set `DATABASE_URL`.

3. Run migrations:

```bash
.\.venv\Scripts\alembic upgrade head
```

4. Seed demo data (optional):

```bash
$env:DATABASE_URL="postgresql+psycopg://postgres:YOUR_PASSWORD@localhost:5432/ilms"
.\.venv\Scripts\python scripts\seed_demo.py
```

5. Start server:

```bash
.\.venv\Scripts\uvicorn app.main:app --reload --port 8000
```

