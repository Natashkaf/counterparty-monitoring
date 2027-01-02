from fastapi import FastAPI
from backend.app.api.auth import auth_router
from backend.app.api.contracts import contract_router
from backend.app.api.counterparties import counterparty_router
from backend.app.api.event import event_router
from backend.app.api.notifications import notification_router
from backend.app.api.task import task_router
from backend.app.api.users import user_router

app = FastAPI()

app.include_router(auth_router)
app.include_router(user_router)
app.include_router(counterparty_router)
app.include_router(contract_router)
app.include_router(event_router)
app.include_router(notification_router)
app.include_router(task_router)