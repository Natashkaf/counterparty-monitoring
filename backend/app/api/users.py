from fastapi import APIRouter
from fastapi import Depends, Query, HTTPException
from starlette.status import HTTP_404_NOT_FOUND, HTTP_403_FORBIDDEN

from backend.app.api.deps import required_role
from backend.app.enums.enums import Role
from backend.app.exceptions.exceptions import UserNotFound, NotEnoughAdmins
from backend.app.schemas.user import UserResponse, UserRoleUpdate, UserActiveUpdate
from backend.app.services.admin_service import AdminService
from backend.dependencies.dependencies import get_admin_service
from typing import List, Annotated

user_router = APIRouter(prefix="/users", tags=["users"],
                        dependencies=[Depends(required_role(Role.ADMIN))])


@user_router.get("/", response_model=List[UserResponse])
def get_users(skip: Annotated[int, Query(ge=0)] = 0,
              limit: Annotated[int, Query(ge=1, le=100)] = 20,
              admin_service: AdminService = Depends(get_admin_service)):
    return admin_service.get_users(skip, limit)


@user_router.patch("/{user_id}/role", response_model=UserResponse)
def update_role(user_id: int, new_role: UserRoleUpdate, admin_service: AdminService = Depends(get_admin_service)):
    try:
        changed_user = admin_service.change_role(user_id, new_role.role)
    except UserNotFound:
        raise HTTPException(status_code=HTTP_404_NOT_FOUND, detail="User not found")
    except NotEnoughAdmins:
        raise HTTPException(status_code=HTTP_403_FORBIDDEN, detail="Cannot demote the last active administrator")

    return changed_user

@user_router.patch("/{user_id}/active", response_model=UserResponse)
def update_active(
    user_id: int,
    user_data: UserActiveUpdate,
    admin_service: AdminService = Depends(get_admin_service)
):
    try:
        return admin_service.change_active(user_id, user_data.active)

    except UserNotFound:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    except NotEnoughAdmins:
        raise HTTPException(
            status_code=403,
            detail="Cannot deactivate the last active administrator"
        )