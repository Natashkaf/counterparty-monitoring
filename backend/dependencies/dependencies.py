from fastapi import Depends
from sqlalchemy.orm import Session
from backend.app.core.database import get_db
from backend.app.services.admin_service import AdminService
from backend.app.services.auth_service import AuthService


def get_auth_service(db: Session = Depends(get_db)) -> AuthService:
    return AuthService(db)

def get_admin_service(db: Session = Depends(get_db)) -> AdminService:
    return AdminService(db)

def get_counterparty_service(db: Session = Depends(get_db)) -> CounterpartyService:
    return CounterpartyService(db)