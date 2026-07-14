from pydantic import BaseModel, ConfigDict, Field

class ItemBase(BaseModel):
    sku: str = Field(min_length=2, max_length=64)
    name: str
    description: str
    category: str
    collection: str
    material: str
    price: float = Field(gt=0)
    rating: float = Field(ge=0, le=5)
    inventory: int = Field(ge=0)
    tag: str
    image: str
    is_featured: bool = False
    is_active: bool = True


class ItemCreate(ItemBase):
    pass


class ItemUpdate(BaseModel):
    sku: str | None = Field(default=None, min_length=2, max_length=64)
    name: str | None = None
    description: str | None = None
    category: str | None = None
    collection: str | None = None
    material: str | None = None
    price: float | None = Field(default=None, gt=0)
    rating: float | None = Field(default=None, ge=0, le=5)
    inventory: int | None = Field(default=None, ge=0)
    tag: str | None = None
    image: str | None = None
    is_featured: bool | None = None
    is_active: bool | None = None


class ItemSchema(ItemBase):
    id: int
    model_config = ConfigDict(from_attributes=True)


class ItemPage(BaseModel):
    items: list[ItemSchema]
    total: int
    page: int
    page_size: int
    total_pages: int
    has_next: bool
    has_previous: bool
