from fastapi import Depends
from sqlalchemy.orm import Session
from backend.app.core.database import get_db
from backend.app.services.admin_service import AdminService
from backend.app.services.auth_service import AuthService
from backend.app.services.check_record_service import CheckRecordService
from backend.app.services.contract_service import ContractService
from backend.app.services.counterparty_service import CounterpartyService
from backend.app.services.event_service import EventService
from backend.app.services.notification_service import NotificationService
from backend.app.services.sync_job_service import SyncJobService
from backend.app.services.task_service import TaskService


def get_auth_service(db: Session = Depends(get_db)) -> AuthService:
    return AuthService(db)

def get_admin_service(db: Session = Depends(get_db)) -> AdminService:
    return AdminService(db)

def get_counterparty_service(db: Session = Depends(get_db)) -> CounterpartyService:
    return CounterpartyService(db)

def get_contract_service(db: Session = Depends(get_db)) -> ContractService:
    return ContractService(db)

def get_event_service(db: Session = Depends(get_db)) -> EventService:
    return EventService(db)

def get_notification_service(db: Session = Depends(get_db)) -> NotificationService:
    return NotificationService(db)

def get_task_service(db: Session = Depends(get_db)) -> TaskService:
    return TaskService(db)

def get_check_record_service(db: Session = Depends(get_db)) -> CheckRecordService:
    return CheckRecordService(db)

def get_sync_job_service(db: Session = Depends(get_db)) -> SyncJobService:
    return SyncJobService(db)