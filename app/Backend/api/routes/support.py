from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.Backend.api.core.database import get_db
from app.Backend.api.core.security import require_admin_api_key
from app.Backend.api.schemas.support import (
    SupportTicketCreate,
    SupportTicketSchema,
    SupportTicketUpdate,
)
from app.Backend.api.services.support_service import (
    create_support_ticket,
    get_support_ticket,
    list_support_tickets,
    update_support_ticket,
)

router = APIRouter(prefix="/support", tags=["Support"])


@router.post("/tickets", response_model=SupportTicketSchema, status_code=status.HTTP_201_CREATED)
async def submit_support_ticket(data: SupportTicketCreate, db: AsyncSession = Depends(get_db)):
    return await create_support_ticket(db, data)


@router.get(
    "/tickets",
    response_model=list[SupportTicketSchema],
    dependencies=[Depends(require_admin_api_key)],
)
async def get_support_tickets(db: AsyncSession = Depends(get_db)):
    return await list_support_tickets(db)


@router.patch(
    "/tickets/{ticket_id}",
    response_model=SupportTicketSchema,
    dependencies=[Depends(require_admin_api_key)],
)
async def edit_support_ticket(
    ticket_id: int,
    data: SupportTicketUpdate,
    db: AsyncSession = Depends(get_db),
):
    ticket = await get_support_ticket(db, ticket_id)

    if not ticket:
        raise HTTPException(status_code=404, detail="Support ticket not found")

    return await update_support_ticket(db, ticket, data)
