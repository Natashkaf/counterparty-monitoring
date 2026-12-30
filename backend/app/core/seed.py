from sqlalchemy import select
from sqlalchemy.orm import Session
from backend.app.core.database import get_db
from backend.app.enums.enums import Role
from backend.app.exceptions.exceptions import UserAlreadyExists
from backend.app.models import User
from backend.app.core.security import hash_password
import sys

def init_admin(full_name: str, email: str, password: str) -> None:
    db_generator = get_db()
    db: Session = next(db_generator)
    try:
        found_user = db.scalar(select(User).where(User.email == email))
        if found_user:
            raise UserAlreadyExists("Admin with that email already exists")

        hashed_password = hash_password(password)
        admin_user = User(full_name=full_name,
                          email=email,
                          role=Role.ADMIN,
                          active=True,
                          password_hash=hashed_password)
        db.add(admin_user)
        db.commit()
        db.refresh(admin_user)

    except Exception:
        db.rollback()
        raise
    finally:
        db_generator.close()


if '__main__' == __name__:
    init_admin(
        full_name=sys.argv[1],
        email=sys.argv[2],
        password=sys.argv[3]
    )