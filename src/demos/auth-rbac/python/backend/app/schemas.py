import re
import uuid
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, computed_field, field_validator, model_validator

from app.roles import Permission, permissions_of

EMAIL_PATTERN = re.compile(r"^\S+@\S+\.\S+$")


class RegisterInput(BaseModel):
    """POST /api/auth/register. There is no role field: every new account is a plain "user"."""

    name: str = ""
    email: str = ""
    password: str = ""

    @field_validator("name")
    @classmethod
    def check_name(cls, value: str) -> str:
        value = value.strip()
        if not value:
            raise ValueError("Name is required.")
        if len(value) > 50:
            raise ValueError("Name must be 50 characters or less.")
        return value

    @field_validator("email")
    @classmethod
    def check_email(cls, value: str) -> str:
        value = value.strip().lower()  # " Ana@Example.com " and "ana@example.com" are the same account
        if not value:
            raise ValueError("Email is required.")
        if not EMAIL_PATTERN.match(value):
            raise ValueError("Email is not valid.")
        return value

    @field_validator("password")
    @classmethod
    def check_password(cls, value: str) -> str:
        if len(value) < 8:
            raise ValueError("Password must be at least 8 characters.")
        if len(value.encode()) > 72:
            raise ValueError("Password must be 72 bytes or less.")  # bcrypt's limit
        return value


class LoginInput(BaseModel):
    """POST /api/auth/login: two non-empty strings."""

    email: str = ""
    password: str = ""

    @model_validator(mode="after")
    def check_filled(self) -> "LoginInput":
        if not self.email.strip() or not self.password:
            raise ValueError("Email and password are required.")
        self.email = self.email.strip().lower()
        return self


class RoleInput(BaseModel):
    """PATCH /api/users/{id}/role: { "role": "manager" }. Checked in user_service."""

    role: str = ""


class UserOut(BaseModel):
    """The user as the API sends it: the same JSON as the Node.js API (no password_hash, no token_version)."""

    model_config = ConfigDict(from_attributes=True)  # read values from a SQLAlchemy User object

    id: uuid.UUID
    name: str
    email: str
    role: str
    created_at: datetime = Field(serialization_alias="createdAt")
    updated_at: datetime = Field(serialization_alias="updatedAt")

    @computed_field
    @property
    def permissions(self) -> list[Permission]:
        """The React app shows or hides buttons with these."""
        return permissions_of(self.role)


class AuthOut(BaseModel):
    """What register, login and refresh return. The refresh token is in an httpOnly cookie, not here."""

    user: UserOut
    access_token: str = Field(serialization_alias="accessToken")
