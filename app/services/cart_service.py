from sqlalchemy import select
from app.models.cart import Cart
from app.models.cartitem import CartItem
from app.models.Item import Item
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from fastapi import Depends

async def add_to_cart(user_id: int,item_id: int,quantity: int,db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Item).where(Item.id == item_id))
    item = result.scalar_one_or_none()
    if not item:
        raise ValueError("Product not found")

    result = await db.execute(select(Cart).where(Cart.user_id == user_id))
    cart = result.scalar_one_or_none()

    if not cart:
        cart = Cart(user_id=user_id)
        db.add(cart)
        await db.commit()
        await db.refresh(cart)
        await db.close()

    result = await db.execute(select(CartItem).where(CartItem.cart_id == cart.id,CartItem.item_id == item_id))
    cart_item = result.scalar_one_or_none()
    if cart_item:
        cart_item.quantity += quantity

    else:
        cart_item = CartItem(cart_id=cart.id,item_id=item_id,quantity=quantity)
        db.add(cart_item)

    await db.commit()
    await db.refresh(cart_item)
    await db.close()
    return cart_item