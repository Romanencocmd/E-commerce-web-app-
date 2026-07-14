from datetime import datetime

from pydantic import BaseModel, ConfigDict, EmailStr, Field


class SupportTicketCreate(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    email: EmailStr
    subject: str = Field(min_length=4, max_length=180)
    message: str = Field(min_length=10, max_length=2000)
    category: str = Field(default="General", max_length=80)
    priority: str = Field(default="Normal", max_length=40)


class SupportTicketUpdate(BaseModel):
    status: str | None = Field(default=None, max_length=40)
    priority: str | None = Field(default=None, max_length=40)


class SupportTicketSchema(SupportTicketCreate):
    id: int
    ticket_number: str
    status: str
    created_at: datetime
    updated_at: datetime
    model_config = ConfigDict(from_attributes=True)
