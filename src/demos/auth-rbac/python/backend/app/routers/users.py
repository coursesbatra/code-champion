import uuid
from typing import Annotated

from fastapi import APIRouter, Depends, status

from app.deps import Db, require_permission
from app.models import User
from app.roles import Permission
from app.schemas import RoleInput, UserOut
from app.services import user_service

# User management. Read each route like a policy: it names the permission it needs.
router = APIRouter(prefix="/api/users", tags=["users"])

CanReadUsers = Annotated[User, Depends(require_permission(Permission.USERS_READ))]
CanUpdateRoles = Annotated[User, Depends(require_permission(Permission.USERS_UPDATE_ROLE))]
CanDeleteUsers = Annotated[User, Depends(require_permission(Permission.USERS_DELETE))]


@router.get("", response_model=list[UserOut])
def list_users(db: Db, actor: CanReadUsers):
    return user_service.list_users(db)


@router.patch("/{user_id}/role", response_model=UserOut)
def update_role(user_id: uuid.UUID, data: RoleInput, db: Db, actor: CanUpdateRoles):
    return user_service.change_role(db, actor, user_id, data.role)


@router.delete("/{user_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_user(user_id: uuid.UUID, db: Db, actor: CanDeleteUsers) -> None:
    user_service.delete_user(db, actor, user_id)
