from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Query, status

from backend.app.api.deps import get_current_user
from backend.app.enums.enums import NotificationChannel, Severity
from backend.app.exceptions.exceptions import NotificationNotFound
from backend.app.models.user import User
from backend.app.schemas.notification import NotificationResponse
from backend.app.services.notification_service import NotificationService
from backend.dependencies.dependencies import get_notification_service


notification_router = APIRouter(
    prefix="/notifications",
    tags=["notifications"],
    dependencies=[Depends(get_current_user)],
)


@notification_router.get("/", response_model=list[NotificationResponse])
def get_notifications(
    skip: Annotated[int, Query(ge=0)] = 0,
    limit: Annotated[int, Query(ge=1, le=100)] = 20,
    read: bool | None = None,
    severity: Severity | None = None,
    channel: NotificationChannel | None = None,
    counterparty_id: Annotated[int | None, Query(gt=0)] = None,
    current_user: User = Depends(get_current_user),
    service: NotificationService = Depends(get_notification_service),
):
    return service.get_all(
        user_id=current_user.id,
        skip=skip,
        limit=limit,
        read=read,
        severity=severity,
        channel=channel,
        counterparty_id=counterparty_id,
    )


@notification_router.get("/{notification_id}", response_model=NotificationResponse)
def get_notification(
    notification_id: int,
    current_user: User = Depends(get_current_user),
    service: NotificationService = Depends(get_notification_service),
):
    try:
        return service.get_by_id(notification_id, current_user.id)
    except NotificationNotFound:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Notification not found",
        )


@notification_router.patch(
    "/{notification_id}/read",
    response_model=NotificationResponse,
)
def mark_notification_as_read(
    notification_id: int,
    current_user: User = Depends(get_current_user),
    service: NotificationService = Depends(get_notification_service),
):
    try:
        return service.mark_as_read(notification_id, current_user.id)
    except NotificationNotFound:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Notification not found",
        )
