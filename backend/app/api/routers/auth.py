from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.api.deps import require_tenant
from app.core.security import create_access_token, verify_password
from app.core.security import hash_password
from app.db.session import get_db

import firebase_admin
from firebase_admin import auth as firebase_auth


router = APIRouter(prefix="/auth", tags=["auth"])


class LoginRequest(BaseModel):
  tenant_id: int | None = None
  email: str
  password: str


class LoginResponse(BaseModel):
  access_token: str
  token_type: str = "bearer"


class PhoneLoginRequest(BaseModel):
  tenant_id: int
  firebase_id_token: str


class RegisterRequest(BaseModel):
  tenant_id: int
  role_name: str
  full_name: str
  email: str
  password: str
  branch_id: int | None = None


class RegisterSuperAdminRequest(BaseModel):
  full_name: str
  email: str
  password: str


@router.post("/login", response_model=LoginResponse)
def login(payload: LoginRequest, db: Session = Depends(get_db)) -> LoginResponse:
  if payload.tenant_id is None:
    raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="tenant_id is required for tenant login")

  row = db.execute(
    text(
      """
      SELECT u.id, u.tenant_id, u.email, u.password_hash, u.is_active, u.status, r.role_name
      FROM people.users u
      JOIN people.roles r ON r.id = u.role_id
      WHERE u.tenant_id = :tenant_id
        AND u.email = :email
        AND u.deleted_at IS NULL
      LIMIT 1
      """
    ),
    {"tenant_id": payload.tenant_id, "email": payload.email},
  ).mappings().first()

  if not row or not verify_password(payload.password, row["password_hash"]):
    raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")

  # Parents must use phone OTP (Firebase).
  if str(row["role_name"]) == "parent":
    raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Use phone OTP to login")

  user_status = str(row.get("status") or "APPROVED")
  if user_status != "APPROVED":
    msg = "Account not approved"
    if user_status in {"REGISTERED", "PENDING_APPROVAL"}:
      msg = "Account awaiting admin approval."
    elif user_status == "REJECTED":
      msg = "Account request rejected. Contact admin."
    elif user_status == "DISABLED":
      msg = "Account disabled. Contact admin."
    raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail=msg)

  if not bool(row.get("is_active", True)):
    raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Account disabled. Contact admin.")

  token = create_access_token(subject=f"user:{row['id']}", tenant_id=int(row["tenant_id"]), role=row["role_name"])
  return LoginResponse(access_token=token)


@router.post("/phone/login", response_model=LoginResponse)
def phone_login(payload: PhoneLoginRequest, db: Session = Depends(get_db)) -> LoginResponse:
  # Initialize Firebase Admin once (uses GOOGLE_APPLICATION_CREDENTIALS or default credentials)
  if not firebase_admin._apps:
    firebase_admin.initialize_app()

  try:
    decoded = firebase_auth.verify_id_token(payload.firebase_id_token)
  except Exception:
    raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid phone token")

  phone_number = decoded.get("phone_number")
  if not phone_number:
    raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Missing phone number in token")

  row = db.execute(
    text(
      """
      SELECT u.id, u.tenant_id, u.is_active, u.status, r.role_name
      FROM people.users u
      JOIN people.roles r ON r.id = u.role_id
      WHERE u.tenant_id = :tenant_id
        AND u.phone_number = :phone_number
        AND u.deleted_at IS NULL
      LIMIT 1
      """
    ),
    {"tenant_id": payload.tenant_id, "phone_number": phone_number},
  ).mappings().first()
  if not row:
    raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Parent account not found")

  if str(row["role_name"]) != "parent":
    raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not a parent account")

  user_status = str(row.get("status") or "APPROVED")
  if user_status != "APPROVED" or not bool(row.get("is_active", True)):
    if user_status in {"REGISTERED", "PENDING_APPROVAL"}:
      raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Account awaiting admin approval.")
    raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Account disabled. Contact admin.")

  token = create_access_token(subject=f"user:{row['id']}", tenant_id=int(row["tenant_id"]), role=row["role_name"])
  return LoginResponse(access_token=token)


def _register_user(body: RegisterRequest, db: Session) -> dict:
  tenant_id = int(body.tenant_id)
  role_name = str(body.role_name)
  full_name = str(body.full_name).strip()
  email = str(body.email).strip().lower()
  password = str(body.password)

  if not full_name:
    raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="full_name is required")
  if not email:
    raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="email is required")
  if len(password) < 8:
    raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="password must be at least 8 characters")

  # Only allow access-request roles here. Admin creates admins; parents are created by staff/admin; students are not users.
  allowed_signup_roles = {"staff", "coordinator"}
  if role_name not in allowed_signup_roles:
    raise HTTPException(
      status_code=status.HTTP_403_FORBIDDEN,
      detail=f"Cannot create account with role '{role_name}'. Allowed roles: {', '.join(sorted(allowed_signup_roles))}",
    )

  role_row = db.execute(
    text("SELECT id FROM people.roles WHERE role_name = :r LIMIT 1"),
    {"r": role_name},
  ).mappings().first()
  if not role_row:
    raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid role_name")
  role_id = int(role_row["id"])

  existing = db.execute(
    text(
      """
      SELECT id
      FROM people.users
      WHERE tenant_id = :tenant_id
        AND email = :email
        AND deleted_at IS NULL
      LIMIT 1
      """
    ),
    {"tenant_id": tenant_id, "email": email},
  ).mappings().first()
  if existing:
    raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Email already registered")

  pw_hash = hash_password(password)
  inserted = db.execute(
    text(
      """
      INSERT INTO people.users
      (tenant_id, branch_id, role_id, full_name, email, password_hash, is_email_verified, is_active, status)
      VALUES (:tenant_id, :branch_id, :role_id, :full_name, :email, :password_hash, FALSE, FALSE, 'PENDING_APPROVAL')
      RETURNING id
      """
    ),
    {
      "tenant_id": tenant_id,
      "branch_id": body.branch_id,
      "role_id": role_id,
      "full_name": full_name,
      "email": email,
      "password_hash": pw_hash,
    },
  ).mappings().first()
  user_id = int(inserted["id"])
  db.commit()

  return {
    "item": {
      "user_id": user_id,
      "tenant_id": tenant_id,
      "role_name": role_name,
      "email": email,
      "status": "PENDING_APPROVAL",
    },
    "message": "Account awaiting admin approval.",
  }


@router.post("/register")
def register(body: RegisterRequest, db: Session = Depends(get_db)):
  return _register_user(body, db)


@router.post("/register-super-admin")
def register_super_admin(body: RegisterSuperAdminRequest, db: Session = Depends(get_db)):
  """
  Register the first super-admin user. Only works if platform is not initialized.
  """
  # Check if platform is already initialized
  count = db.execute(
    text(
      """
      SELECT COUNT(*) as count
      FROM platform.platform_users
      WHERE deleted_at IS NULL
      """
    )
  ).mappings().first()
  
  if (count["count"] if count else 0) > 0:
    raise HTTPException(
      status_code=status.HTTP_403_FORBIDDEN,
      detail="Platform already initialized. Super-admin accounts can only be created by existing super-admins."
    )
  
  full_name = str(body.full_name).strip()
  email = str(body.email).strip().lower()
  password = str(body.password)
  
  if not full_name:
    raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="full_name is required")
  if not email:
    raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="email is required")
  if len(password) < 8:
    raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="password must be at least 8 characters")
  
  # Check if email already exists
  existing = db.execute(
    text(
      """
      SELECT id
      FROM platform.platform_users
      WHERE email = :email AND deleted_at IS NULL
      LIMIT 1
      """
    ),
    {"email": email},
  ).mappings().first()
  
  if existing:
    raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Email already registered")
  
  pw_hash = hash_password(password)
  inserted = db.execute(
    text(
      """
      INSERT INTO platform.platform_users
      (full_name, email, password_hash, is_active)
      VALUES (:full_name, :email, :password_hash, TRUE)
      RETURNING id
      """
    ),
    {
      "full_name": full_name,
      "email": email,
      "password_hash": pw_hash,
    },
  ).mappings().first()
  
  user_id = int(inserted["id"])
  db.commit()
  
  token = create_access_token(
    subject=f"platform:{user_id}",
    role="super-admin",
    tenant_id=None,
  )
  
  return {
    "item": {
      "user_id": user_id,
      "role": "super-admin",
      "email": email,
    },
    "access_token": token,
    "token_type": "bearer",
  }


@router.post("/profile")
def create_profile(body: RegisterRequest, db: Session = Depends(get_db)):
  return _register_user(body, db)


# ==================== Password Management ====================


class ChangePasswordRequestPayload(BaseModel):
  old_password: str
  new_password: str


@router.post("/password/change")
def change_password(
  body: ChangePasswordRequestPayload,
  payload: dict = Depends(require_tenant),
  db: Session = Depends(get_db),
):
  """
  Change password for authenticated user.
  Requires verification of old password.
  """
  tenant_id = int(payload["tenant_id"])
  user_id = int(payload["sub"].split(":", 1)[1])
  
  # Get user's current password hash
  user_row = db.execute(
    text(
      """
      SELECT id, password_hash
      FROM people.users
      WHERE id = :user_id AND tenant_id = :tenant_id AND deleted_at IS NULL
      LIMIT 1
      """
    ),
    {"user_id": user_id, "tenant_id": tenant_id},
  ).mappings().first()
  
  if not user_row:
    raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
  
  # Verify old password
  if not verify_password(body.old_password, user_row["password_hash"]):
    raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Old password is incorrect")
  
  # Hash new password and update
  new_pw_hash = hash_password(body.new_password)
  db.execute(
    text("UPDATE people.users SET password_hash = :ph WHERE id = :uid"),
    {"ph": new_pw_hash, "uid": user_id},
  )
  db.commit()
  
  return {"message": "Password changed successfully"}


# ==================== Profile Updates ====================


class UpdateProfileRequest(BaseModel):
  full_name: str | None = None
  email: str | None = None


@router.put("/users/{user_id}")
def update_user_profile(
  user_id: int,
  body: UpdateProfileRequest,
  payload: dict = Depends(require_tenant),
  db: Session = Depends(get_db),
):
  """
  Update user profile information.
  Only the authenticated user can update their own profile.
  """
  tenant_id = int(payload["tenant_id"])
  authenticated_user_id = int(payload["sub"].split(":", 1)[1])
  
  # Users can only update their own profile
  if authenticated_user_id != user_id:
    raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Cannot update other users")
  
  # Verify user exists
  user_row = db.execute(
    text(
      """
      SELECT id, tenant_id, full_name, email
      FROM people.users
      WHERE id = :user_id AND tenant_id = :tenant_id AND deleted_at IS NULL
      LIMIT 1
      """
    ),
    {"user_id": user_id, "tenant_id": tenant_id},
  ).mappings().first()
  
  if not user_row:
    raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
  
  # Build update query dynamically
  updates = {}
  if body.full_name is not None:
    updates["full_name"] = str(body.full_name).strip()
  if body.email is not None:
    updates["email"] = str(body.email).strip().lower()
  
  if not updates:
    return {"message": "No changes provided", "item": user_row}
  
  # Execute update
  set_clause = ", ".join([f"{k} = :{k}" for k in updates.keys()])
  query = f"UPDATE people.users SET {set_clause} WHERE id = :user_id RETURNING id, full_name, email"
  
  updated = db.execute(
    text(query),
    {"user_id": user_id, **updates},
  ).mappings().first()
  
  db.commit()
  
  return {"message": "Profile updated successfully", "item": updated}
