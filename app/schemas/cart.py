from pydantic import BaseModel
from app.schemas.item import ItemSchema

class CartItemSchema(BaseModel):
    item_id: int
    quantity: int
    item: ItemSchema

class AddToCartSchema(BaseModel):
    item_id: int
    quantity: int

class DeleteFromCart(BaseModel):
    item_id: int
    quantity: int

