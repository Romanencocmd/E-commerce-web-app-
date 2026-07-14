from pydantic import BaseModel, EmailStr, Field


class PaymentMethodSchema(BaseModel):
    id: str
    name: str
    description: str
    settlement: str
    requires_card: bool = False


class PaymentIntentCreate(BaseModel):
    amount: float = Field(gt=0)
    billing_address: dict[str, str] | None = None
    delivery_address: dict[str, str] | None = None
    method: str = Field(min_length=2, max_length=40)
    receipt_email: EmailStr
    items_count: int = Field(default=0, ge=0)


class PaymentIntentSchema(BaseModel):
    amount: float
    method: str
    order_number: str
    status: str
    message: str
