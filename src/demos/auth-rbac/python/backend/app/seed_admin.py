"""
Creates the first admin (nobody can become admin through the API on their own).
Run once: uv run python -m app.seed_admin. Uses ADMIN_EMAIL, ADMIN_PASSWORD and ADMIN_NAME from .env.
"""

from sqlalchemy import select

from app.config import settings
from app.database import Base, SessionLocal, engine
from app.models import User
from app.roles import Role
from app.security import hash_password


def main() -> None:
    if not settings.admin_email or not settings.admin_password:
        raise SystemExit("❌ Set ADMIN_EMAIL and ADMIN_PASSWORD in .env first.")

    Base.metadata.create_all(bind=engine)  # the table may not exist yet
    email = settings.admin_email.strip().lower()

    with SessionLocal() as db:
        user = db.scalar(select(User).where(User.email == email))
        if user:
            user.role = Role.ADMIN
            print(f"✅ {email} is now an admin.")
        else:
            db.add(User(name=settings.admin_name, email=email, password_hash=hash_password(settings.admin_password), role=Role.ADMIN))
            print(f"✅ Admin {email} created.")
        db.commit()


if __name__ == "__main__":
    main()
