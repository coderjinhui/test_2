import math

from sqlalchemy import func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.book import Book


class BookRepository:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def get_all(
        self,
        keyword: str | None = None,
        category_id: int | None = None,
        offset: int = 0,
        limit: int = 20,
    ) -> list[Book]:
        query = select(Book).options(selectinload(Book.category))

        if keyword:
            pattern = f"%{keyword}%"
            query = query.where(
                or_(Book.title.ilike(pattern), Book.author.ilike(pattern))
            )
        if category_id is not None:
            query = query.where(Book.category_id == category_id)

        query = query.order_by(Book.created_at.desc()).offset(offset).limit(limit)
        result = await self.db.execute(query)
        return list(result.scalars().all())

    async def get_by_id(self, book_id: int) -> Book | None:
        result = await self.db.execute(
            select(Book)
            .options(selectinload(Book.category))
            .where(Book.id == book_id)
        )
        return result.scalar_one_or_none()

    async def get_by_isbn(self, isbn: str) -> Book | None:
        result = await self.db.execute(select(Book).where(Book.isbn == isbn))
        return result.scalar_one_or_none()

    async def create(self, data: dict) -> Book:
        book = Book(**data)
        self.db.add(book)
        await self.db.commit()
        await self.db.refresh(book)
        return book

    async def update(self, book: Book, data: dict) -> Book:
        for key, value in data.items():
            if value is not None:
                setattr(book, key, value)
        await self.db.commit()
        await self.db.refresh(book)
        return book

    async def delete(self, book: Book) -> None:
        await self.db.delete(book)
        await self.db.commit()

    async def count(
        self,
        keyword: str | None = None,
        category_id: int | None = None,
    ) -> int:
        query = select(func.count(Book.id))

        if keyword:
            pattern = f"%{keyword}%"
            query = query.where(
                or_(Book.title.ilike(pattern), Book.author.ilike(pattern))
            )
        if category_id is not None:
            query = query.where(Book.category_id == category_id)

        result = await self.db.execute(query)
        return result.scalar()
