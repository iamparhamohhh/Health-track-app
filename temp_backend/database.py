# database.py
import os
from sqlmodel import create_engine, SQLModel, Session, select
from sqlalchemy.exc import OperationalError

DATABASE_URL = "sqlite:///database.db"
connect_args = {"check_same_thread": False}
engine = create_engine(DATABASE_URL, connect_args=connect_args)

def seed_admin():
    """Ensure admin@health.com with password Admin1234 always exists."""
    from models import User, UserProfile
    from security import hash_password

    with Session(engine) as session:
        admin = session.exec(select(User).where(User.email == "admin@health.com")).first()
        if not admin:
            admin = User(
                email="admin@health.com",
                password_hash=hash_password("Admin1234"),
                role="admin",
                is_verified=True,
                is_active=True
            )
            session.add(admin)
            session.commit()
            session.refresh(admin)
            # Create profile for admin
            profile = UserProfile(user_id=admin.id)
            session.add(profile)
            session.commit()
            print("✅ Admin user created: admin@health.com / Admin1234")
        else:
            # Make sure role is admin and password is correct
            admin.role = "admin"
            admin.password_hash = hash_password("Admin1234")
            admin.is_verified = True
            admin.is_active = True
            session.add(admin)
            session.commit()
            print("✅ Admin user already exists – updated credentials & role")

def create_db():
    try:
        import models  # registers tables
        SQLModel.metadata.create_all(engine)
        print("✅ Database tables created successfully!")
        seed_admin()
    except OperationalError as e:
        print(f"❌ Error: Could not connect to the database.\n{e}")

def get_session():
    with Session(engine) as session:
        yield session