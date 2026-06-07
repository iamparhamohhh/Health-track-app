# conftest.py
import pytest
import tempfile
import os
from sqlmodel import create_engine, SQLModel, Session
from fastapi.testclient import TestClient

from database import get_session
from main import app
from models import User, UserProfile
from security import hash_password

@pytest.fixture(scope="function")
def client():
    """Provides a TestClient backed by a fresh SQLite database for each test."""
    # Create a temporary database file
    db_fd, db_path = tempfile.mkstemp(suffix=".db")

    # Engine for this test
    test_engine = create_engine(
        f"sqlite:///{db_path}",
        connect_args={"check_same_thread": False}
    )

    # Create all tables
    SQLModel.metadata.create_all(test_engine)

    # Seed the admin account directly
    with Session(test_engine) as session:
        admin = User(
            email="admin@health.com",
            password_hash=hash_password("Admin1234"),
            role="admin",
            is_active=True,
            is_verified=True,
        )
        session.add(admin)
        session.commit()
        session.refresh(admin)
        profile = UserProfile(user_id=admin.id)
        session.add(profile)
        session.commit()

    # Override the application's get_session dependency
    def override_get_session():
        with Session(test_engine) as session:
            yield session

    app.dependency_overrides[get_session] = override_get_session

    # Provide the test client
    with TestClient(app) as test_client:
        yield test_client

    # Clean up: close engine and delete the temporary file
    test_engine.dispose()
    os.close(db_fd)
    os.unlink(db_path)