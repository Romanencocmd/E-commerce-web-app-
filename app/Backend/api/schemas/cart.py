from pydantic import BaseModel, Field
from app.Backend.api.schemas.item import ItemSchema

class CartItemSchema(BaseModel):
    item_id: int
    quantity: int
    item: ItemSchema

class AddToCartSchema(BaseModel):
    item_id: int = Field(gt=0)
    quantity: int = Field(gt=0, le=99)

class DeleteFromCart(BaseModel):
    item_id: int = Field(gt=0)
    quantity: int = Field(gt=0, le=99)

