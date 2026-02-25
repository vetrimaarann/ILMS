from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
  model_config = SettingsConfigDict(env_file=".env", extra="ignore")

  # Set this in backend/.env for your local machine.
  # Default is intentionally password-less so the server can boot even before configuration.
  database_url: str = "postgresql+psycopg://postgres@localhost:5432/ilms"
  jwt_secret: str = "CHANGE_ME"
  jwt_algorithm: str = "HS256"
  access_token_expires_minutes: int = 60

  # Firebase Admin SDK configuration (optional but required for Firebase-authenticated requests).
  # Set one of:
  # - firebase_credentials_path (service account JSON file path), OR
  # - GOOGLE_APPLICATION_CREDENTIALS env var (ADC).
  firebase_credentials_path: str = ""
  firebase_project_id: str = ""


settings = Settings()  # type: ignore[call-arg]

