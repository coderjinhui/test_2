from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.repositories.book_repo import BookRepository
from app.schemas.book import BookListResponse, BookResponse
from database import get_db

router = APIRouter(tags=["books"])


@router.get("/", response_model=BookListResponse)
async def list_books(
    keyword: str | None = Query(None, description="搜索关键词（标题/作者）"),
    category_id: int | None = Query(None, description="分类ID筛选"),
    page: int = Query(1, ge=1, description="页码"),
    size: int = Query(20, ge=1, le=100, description="每页数量"),
    db: AsyncSession = Depends(get_db),
):
    items, total = await BookRepository(db).get_list(
        keyword=keyword, category_id=category_id, page=page, size=size
    )
    pages = (total + size - 1) // size
    return BookListResponse(items=items, total=total, page=page, size=size, pages=pages)


@router.get("/{book_id}", response_model=BookResponse)
async def get_book(book_id: int, db: AsyncSession = Depends(get_db)):
    book = await BookRepository(db).get_by_id(book_id)
    if not book:
        raise HTTPException(status_code=404, detail="图书不存在")
    return book
