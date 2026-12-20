from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, StrictBool, field_validator


class TaskInput(BaseModel):
    """The body of POST and PUT. Same rules as the React form."""

    title: str
    completed: StrictBool = False  # StrictBool: "yes" or 1 is rejected, only true/false

    @field_validator("title")
    @classmethod
    def check_title(cls, value: str) -> str:
        value = value.strip()
        if not value:
            raise ValueError("Title is required.")
        if len(value) > 200:
            raise ValueError("Title must be 200 characters or less.")
        return value


class TaskOut(BaseModel):
    """What the API sends back. createdAt is camelCase in JSON, like the React Task type."""

    model_config = ConfigDict(from_attributes=True)  # read values from a SQLAlchemy Task object

    id: int
    title: str
    completed: bool
    created_at: datetime = Field(serialization_alias="createdAt")
