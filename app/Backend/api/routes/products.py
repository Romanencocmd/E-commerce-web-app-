from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.Backend.api.core.database import get_db
from app.Backend.api.core.security import require_admin_api_key
from app.Backend.api.schemas.item import ItemCreate, ItemPage, ItemSchema, ItemUpdate
from app.Backend.api.services.product_service import (
    create_product,
    get_featured_product,
    get_product_by_id,
    list_categories,
    list_products,
    list_products_page,
    update_product,
)

router = APIRouter(prefix="/products", tags=["Products"])


@router.get("", response_model=list[ItemSchema])
async def get_products(
    category: str | None = Query(default=None),
    search: str | None = Query(default=None, max_length=80),
    db: AsyncSession = Depends(get_db),
):
    return await list_products(db=db, category=category, search=search)


@router.get("/page", response_model=ItemPage)
async def get_products_page(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=9, ge=4, le=24),
    category: str | None = Query(default=None),
    search: str | None = Query(default=None, max_length=80),
    sort: str = Query(default="featured", max_length=24),
    db: AsyncSession = Depends(get_db),
):
    return await list_products_page(
        db=db,
        page=page,
        page_size=page_size,
        category=category,
        search=search,
        sort=sort,
    )


@router.get("/categories", response_model=list[str])
async def get_product_categories(db: AsyncSession = Depends(get_db)):
    return await list_categories(db)


@router.get("/featured", response_model=ItemSchema)
async def get_featured(db: AsyncSession = Depends(get_db)):
    product = await get_featured_product(db)

    if not product:
        raise HTTPException(status_code=404, detail="No featured product found")

    return product


@router.get("/{product_id}", response_model=ItemSchema)
async def get_product(product_id: int, db: AsyncSession = Depends(get_db)):
    product = await get_product_by_id(db, product_id)

    if not product or not product.is_active:
        raise HTTPException(status_code=404, detail="Product not found")

    return product


@router.post(
    "",
    response_model=ItemSchema,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(require_admin_api_key)],
)
async def add_product(data: ItemCreate, db: AsyncSession = Depends(get_db)):
    return await create_product(db, data)


@router.patch(
    "/{product_id}",
    response_model=ItemSchema,
    dependencies=[Depends(require_admin_api_key)],
)
async def edit_product(product_id: int, data: ItemUpdate, db: AsyncSession = Depends(get_db)):
    product = await get_product_by_id(db, product_id)

    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    return await update_product(db, product, data)


@router.delete(
    "/{product_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    dependencies=[Depends(require_admin_api_key)],
)
async def archive_product(product_id: int, db: AsyncSession = Depends(get_db)):
    product = await get_product_by_id(db, product_id)

    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    product.is_active = False
    await db.commit()
