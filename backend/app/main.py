from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routers.auth import router as auth_router
from app.api.routers.approvals import router as approvals_router
from app.api.routers.branches import router as branches_router
from app.api.routers.classes import router as classes_router
from app.api.routers.leave_requests import router as leave_requests_router
from app.api.routers.marks import router as marks_router
from app.api.routers.me import router as me_router
from app.api.routers.messages import router as messages_router
from app.api.routers.public import router as public_router
from app.api.routers.staff import router as staff_router
from app.api.routers.students import router as students_router
from app.api.routers.tenants import router as tenants_router
from app.api.routers.transport import router as transport_router


app = FastAPI(title="ILMS API", version="0.1.0")

app.add_middleware(
  CORSMiddleware,
  allow_origins=["*"],
  allow_credentials=True,
  allow_methods=["*"],
  allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(approvals_router)
app.include_router(public_router)
app.include_router(tenants_router)
app.include_router(branches_router)
app.include_router(classes_router)
app.include_router(me_router)
app.include_router(messages_router)
app.include_router(leave_requests_router)
app.include_router(marks_router)
app.include_router(transport_router)
app.include_router(students_router)
app.include_router(staff_router)


@app.get("/health")
def health():
  return {"ok": True}

