from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from database import get_db
from app.services.book_service import BookService

router = APIRouter()


@router.get("")
async def list_books(
    keyword: str | None = Query(None),
    category_id: int | None = Query(None),
    page: int = Query(1, ge=1),
    size: int = Query(20, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
):
    service = BookService(db)
    return await service.get_book_list(
        keyword=keyword, category_id=category_id, page=page, size=size
    )


@router.get("/{book_id}")
async def get_book(book_id: int, db: AsyncSession = Depends(get_db)):
    service = BookService(db)
    return await service.get_book_detail(book_id)
