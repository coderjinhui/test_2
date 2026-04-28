from decimal import Decimal

from fastapi import APIRouter, Depends, File, Form, Query, UploadFile
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession

from app.middleware.auth import get_admin_user
from app.models.enums import OrderStatus
from app.schemas.book import BookCreate, BookResponse
from app.schemas.category import CategoryCreate, CategoryResponse, CategoryUpdate
from app.schemas.order import OrderResponse
from app.services.book_service import BookService
from app.services.category_service import CategoryService
from app.services.order_service import OrderService
from database import get_db

router = APIRouter(tags=["admin"], dependencies=[Depends(get_admin_user)])


# ── Books ────────────────────────────────────────────────────────────────────

@router.post("/books", response_model=BookResponse, status_code=201)
async def create_book(
    title: str = Form(min_length=1, max_length=255),
    author: str = Form(min_length=1, max_length=255),
    isbn: str = Form(min_length=10, max_length=13),
    price: Decimal = Form(gt=0, max_digits=10, decimal_places=2),
    stock: int = Form(ge=0),
    description: str | None = Form(None),
    category_id: int | None = Form(None),
    cover_image: UploadFile | None = File(None),
    db: AsyncSession = Depends(get_db),
):
    data = BookCreate(
        title=title,
        author=author,
        isbn=isbn,
        price=price,
        stock=stock,
        description=description,
        category_id=category_id,
    )
    return await BookService(db).create(data, cover_image)


@router.put("/books/{book_id}", response_model=BookResponse)
async def update_book(
    book_id: int,
    title: str | None = Form(None, min_length=1, max_length=255),
    author: str | None = Form(None, min_length=1, max_length=255),
    isbn: str | None = Form(None, min_length=10, max_length=13),
    price: Decimal | None = Form(None, gt=0, max_digits=10, decimal_places=2),
    stock: int | None = Form(None, ge=0),
    description: str | None = Form(None),
    category_id: int | None = Form(None),
    is_active: bool | None = Form(None),
    cover_image: UploadFile | None = File(None),
    db: AsyncSession = Depends(get_db),
):
    from app.schemas.book import BookUpdate

    data = BookUpdate(
        title=title,
        author=author,
        isbn=isbn,
        price=price,
        stock=stock,
        description=description,
        category_id=category_id,
        is_active=is_active,
    )
    return await BookService(db).update(book_id, data, cover_image)


@router.delete("/books/{book_id}", status_code=204)
async def delete_book(book_id: int, db: AsyncSession = Depends(get_db)):
    await BookService(db).delete(book_id)


# ── Categories ────────────────────────────────────────────────────────────────

@router.post("/categories", response_model=CategoryResponse, status_code=201)
async def create_category(
    data: CategoryCreate, db: AsyncSession = Depends(get_db)
):
    return await CategoryService(db).create(data)


@router.put("/categories/{category_id}", response_model=CategoryResponse)
async def update_category(
    category_id: int,
    data: CategoryUpdate,
    db: AsyncSession = Depends(get_db),
):
    return await CategoryService(db).update(category_id, data)


@router.delete("/categories/{category_id}", status_code=204)
async def delete_category(category_id: int, db: AsyncSession = Depends(get_db)):
    await CategoryService(db).delete(category_id)


# ── Orders ────────────────────────────────────────────────────────────────────

class OrderListResponse(BaseModel):
    items: list[OrderResponse]
    total: int
    page: int
    size: int
    pages: int


class OrderStatusUpdate(BaseModel):
    status: OrderStatus


@router.get("/orders", response_model=OrderListResponse)
async def list_orders(
    page: int = Query(1, ge=1),
    size: int = Query(20, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
):
    items, total = await OrderService(db).get_all_orders(page=page, size=size)
    pages = (total + size - 1) // size
    return OrderListResponse(items=items, total=total, page=page, size=size, pages=pages)


@router.put("/orders/{order_id}/status", response_model=OrderResponse)
async def update_order_status(
    order_id: int,
    data: OrderStatusUpdate,
    db: AsyncSession = Depends(get_db),
):
    return await OrderService(db).update_order_status(order_id, data.status)
