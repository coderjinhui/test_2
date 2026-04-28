from sqlalchemy.ext.asyncio import AsyncSession
from fastapi import HTTPException

from app.repositories.book_repo import BookRepository
from app.schemas.book import BookListResponse


class BookService:
    def __init__(self, db: AsyncSession):
        self.repo = BookRepository(db)

    async def get_book_list(
        self,
        keyword: str | None = None,
        category_id: int | None = None,
        page: int = 1,
        size: int = 20,
    ) -> BookListResponse:
        items, total = await self.repo.get_list(
            keyword=keyword,
            category_id=category_id,
            page=page,
            size=size,
        )
        pages = (total + size - 1) // size if size > 0 else 0
        return BookListResponse(
            items=items,
            total=total,
            page=page,
            size=size,
            pages=pages,
        )

    async def get_book_detail(self, book_id: int):
        book = await self.repo.get_by_id(book_id)
        if not book:
            raise HTTPException(status_code=404, detail="Book not found")
        return book
