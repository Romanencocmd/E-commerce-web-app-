from uuid import uuid4

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.Backend.api.models.support_ticket import SupportTicket
from app.Backend.api.schemas.support import SupportTicketCreate, SupportTicketUpdate


async def create_support_ticket(db: AsyncSession, data: SupportTicketCreate) -> SupportTicket:
    ticket = SupportTicket(ticket_number=f"SP-{uuid4().hex[:8].upper()}", **data.model_dump())
    db.add(ticket)
    await db.commit()
    await db.refresh(ticket)
    return ticket


async def list_support_tickets(db: AsyncSession) -> list[SupportTicket]:
    result = await db.execute(select(SupportTicket).order_by(SupportTicket.created_at.desc()))
    return list(result.scalars().all())


async def get_support_ticket(db: AsyncSession, ticket_id: int) -> SupportTicket | None:
    result = await db.execute(select(SupportTicket).where(SupportTicket.id == ticket_id))
    return result.scalar_one_or_none()


async def update_support_ticket(
    db: AsyncSession,
    ticket: SupportTicket,
    data: SupportTicketUpdate,
) -> SupportTicket:
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(ticket, field, value)

    await db.commit()
    await db.refresh(ticket)
    return ticket
