from sqlalchemy import select
from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from app.Backend.api.models.cart import Cart
from app.Backend.api.models.cartitem import CartItem
from app.Backend.api.schemas.cart import AddToCartSchema
from app.Backend.api.services.cart_service import add_to_cart
from app.Backend.api.core.database import get_db
from app.Backend.api.dependencies.auth import get_current_user
from app.Backend.api.models.user import User


router = APIRouter(prefix="/cart",tags=["Cart"])

@router.get("/cart")
async def get_cart_items(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    cart = await db.execute(select(Cart).where(Cart.user_id == current_user.id))
    result = cart.scalar_one_or_none()

    if not result:
        raise HTTPException(status_code=404,detail="Cart not found")
    return result


@router.post("/add")
async def add_product_to_cart(
    data: AddToCartSchema,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    try:
        item = await add_to_cart(user_id=current_user.id,item_id=data.item_id,quantity=data.quantity,db=db)

    except ValueError as e:
        raise HTTPException(status_code=404,detail=str(e))
    
    db.add(item)
    await db.commit()
    await db.refresh(item)
    return {"message": "Cart item added successfully"}
    
    
@router.put("/update_cart_item/{item_id}")
async def update_cart_item(
    item_id: int,
    quantity: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    if quantity <= 0:
        raise HTTPException(status_code=400, detail="Quantity must be greater than 0")

    result = await db.execute(select(Cart).where(Cart.user_id == current_user.id))
    cart = result.scalar_one_or_none()

    if not cart:
        raise HTTPException(status_code=404, detail="Cart not found")

    result = await db.execute(select(CartItem).where(CartItem.item_id == item_id,CartItem.cart_id == cart.id))
    cart_item = result.scalar_one_or_none()

    if not cart_item:
        raise HTTPException(status_code=404, detail="Cart item not found")

    cart_item.quantity = quantity

    await db.commit()
    await db.refresh(cart_item)
    return {"message": "Cart item updated successfully", "item_id": cart_item.id, "quantity": cart_item.quantity}

@router.delete("/remove_cart_item/{item_id}")
async def remove_cart_item(
    item_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Cart).where(Cart.user_id == current_user.id))
    cart = result.scalar_one_or_none()

    if not cart:
        raise HTTPException(status_code=404,detail="Cart not found")

    result = await db.execute(select(CartItem).where(CartItem.item_id == item_id,CartItem.cart_id == cart.id))
    cart_item = result.scalar_one_or_none()

    if not cart_item:
        raise HTTPException(status_code=404,detail="Cart item not found")

    await db.delete(cart_item)
    await db.commit()
    return {"message": "Cart item removed successfully"}
