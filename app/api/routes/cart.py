from sqlalchemy import select
from fastapi import APIRouter, Request, HTTPException, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.cart import Cart
from app.models.cartitem import CartItem
from app.schemas.cart import AddToCartSchema
from app.services.cart_service import add_to_cart
from app.core.database import get_db


router = APIRouter(prefix="/cart",tags=["Cart"])

@router.get("/cart")
async def get_cart_items(request: Request, db: AsyncSession = Depends(get_db)):
    current_user = request.session.get("user")
    cart = await db.execute(select(Cart).where(Cart.user_id == current_user))
    result = cart.scalar_one_or_none()

    if not result:
        raise HTTPException(status_code=404,detail="Cart not found")
    return result


@router.post("/add")
async def add_product_to_cart(data: AddToCartSchema, request: Request,db: AsyncSession = Depends(get_db)):
    current_user = request.session.get("user") 

    if not current_user:
        raise HTTPException(status_code=404,detail="User not found")
    
    try:
        item = await add_to_cart(user_id=current_user,item_id=data.item_id,quantity=data.quantity,db=db)

    except ValueError as e:
        raise HTTPException(status_code=404,detail=str(e))
    
    db.add(item)
    await db.commit()
    await db.refresh(item)
    return {"message": "Cart item added successfully"}
    
    
@router.put("/update_cart_item/{item_id}")
async def update_cart_item(request: Request,item_id: int,quantity: int,db: AsyncSession = Depends(get_db)):
    current_user = request.session.get("user")

    if not current_user:
        raise HTTPException(status_code=401, detail="Login required")

    if quantity <= 0:
        raise HTTPException(status_code=400, detail="Quantity must be greater than 0")

    result = await db.execute(select(Cart).where(Cart.user_id == current_user))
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
async def remove_cart_item(request: Request, item_id: int, db: AsyncSession = Depends(get_db)):
    current_user = request.session.get("user")
    result = await db.execute(select(Cart).where(Cart.user_id == current_user))
    cart = result.scalar_one_or_none()

    if not cart:
        raise HTTPException(status_code=404,detail="Cart not found")

    result = await db.execute(select(CartItem).where(CartItem.item_id == item_id,CartItem.cart_id == cart.id))
    cart_item = result.scalar_one_or_none()

    if not cart_item:
        raise HTTPException(status_code=404,detail="Cart item not found")

    await db.delete(cart_item)
    await db.commit()
    await db.close()
    return {"message": "Cart item removed successfully"}