from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException, status
from app.Backend.api.dependencies.auth import get_current_user
from app.Backend.api.models.user import User
from app.Backend.api.schemas.payment import (
    PaymentIntentCreate,
    PaymentIntentSchema,
    PaymentMethodSchema,
)

router = APIRouter(prefix="/payments", tags=["Payments"])

PAYMENT_METHODS = [
    {
        "id": "card",
        "name": "Credit or debit card",
        "description": "Visa, Mastercard, Amex, and other major cards.",
        "settlement": "Instant confirmation",
        "requires_card": True,
    },
    {
        "id": "paypal",
        "name": "PayPal",
        "description": "Use your PayPal balance, card, or linked bank account.",
        "settlement": "Instant confirmation",
    },
    {
        "id": "apple_pay",
        "name": "Apple Pay",
        "description": "Fast wallet checkout on supported Apple devices.",
        "settlement": "Instant confirmation",
    },
    {
        "id": "google_pay",
        "name": "Google Pay",
        "description": "Checkout with cards saved in your Google wallet.",
        "settlement": "Instant confirmation",
    },
    {
        "id": "bank_transfer",
        "name": "Bank transfer",
        "description": "Reserve the order and pay from your bank.",
        "settlement": "Manual review",
    },
    {
        "id": "installments",
        "name": "Pay in installments",
        "description": "Split the order into flexible monthly payments.",
        "settlement": "Provider approval",
    },
    {
        "id": "cod",
        "name": "Cash on delivery",
        "description": "Pay when the courier delivers your order.",
        "settlement": "Due at delivery",
    },
]


@router.get("/methods", response_model=list[PaymentMethodSchema])
async def get_payment_methods():
    return PAYMENT_METHODS


@router.post("/intents", response_model=PaymentIntentSchema, status_code=status.HTTP_201_CREATED)
async def create_payment_intent(
    data: PaymentIntentCreate,
    current_user: User = Depends(get_current_user),
):
    if str(data.receipt_email).lower() != current_user.email.lower():
        raise HTTPException(status_code=400, detail="Receipt email must match the authenticated account")

    method = next((item for item in PAYMENT_METHODS if item["id"] == data.method), None)

    if not method:
        raise HTTPException(status_code=400, detail="Unsupported payment method")

    order_number = f"MK-{uuid4().hex[:8].upper()}"
    return {
        "amount": data.amount,
        "method": data.method,
        "order_number": order_number,
        "status": "confirmed" if method["settlement"] == "Instant confirmation" else "pending",
        "message": f"{method['name']} selected. {method['settlement']}.",
    }
