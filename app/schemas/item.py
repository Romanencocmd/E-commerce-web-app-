from pydantic import BaseModel

class ItemSchema(BaseModel):
    item_id: int
    name: str
    description: str | None 
    price: float