# main.py
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi_swagger import patch_fastapi
import time

from database import create_db
import models

from auth_routes import router as auth_router
from profile_routes import router as profile_router
from logs_routes import router as logs_router
from weight_routes import router as weight_router
from goals_routes import router as goals_router
from dashboard_routes import router as dashboard_router
from admin_routes import router as admin_router   # <-- NEW


@asynccontextmanager
async def lifespan(app: FastAPI):
    print("Initializing database...")
    create_db()
    print("Database initialized successfully.")
    yield
    print("Shutting down application...")


app = FastAPI(
    title="Health & Wellness Tracker API",
    description="Protected health tracking API with JWT authentication",
    version="1.0.0",
    lifespan=lifespan,
    docs_url=None,
    swagger_ui_oauth2_redirect_url=None
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:5500",
        "http://localhost:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.middleware("http")
async def log_requests(request: Request, call_next):
    start = time.time()
    response = await call_next(request)
    duration = round(time.time() - start, 3)
    print(f"[{request.method}] {request.url.path} -> {response.status_code} ({duration}s)")
    return response

patch_fastapi(app, docs_url="/swagger")

# Routers
app.include_router(auth_router, prefix="/api/v1")
app.include_router(profile_router, prefix="/api/v1")
app.include_router(logs_router, prefix="/api/v1")
app.include_router(weight_router, prefix="/api/v1")
app.include_router(goals_router, prefix="/api/v1")
app.include_router(dashboard_router, prefix="/api/v1")
app.include_router(admin_router, prefix="/api/v1")