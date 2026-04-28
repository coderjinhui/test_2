from sqlalchemy import func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import joinedload

from app.models.book import Book


class BookRepository:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def get_by_id(self, book_id: int) -> Book | None:
        result = await self.db.execute(
            select(Book).options(joinedload(Book.category)).where(Book.id == book_id)
        )
        return result.scalar_one_or_none()

    async def get_list(
        self,
        keyword: str | None = None,
        category_id: int | None = None,
        page: int = 1,
        size: int = 20,
    ) -> tuple[list[Book], int]:
        conditions = [Book.is_active == True]

        if keyword:
            conditions.append(
                or_(
                    Book.title.ilike(f"%{keyword}%"),
                    Book.author.ilike(f"%{keyword}%"),
                )
            )

        if category_id is not None:
            conditions.append(Book.category_id == category_id)

        count_query = select(func.count(Book.id)).where(*conditions)
        total_result = await self.db.execute(count_query)
        total = total_result.scalar_one()

        query = (
            select(Book)
            .options(joinedload(Book.category))
            .where(*conditions)
            .offset((page - 1) * size)
            .limit(size)
        )
        result = await self.db.execute(query)
        items = list(result.scalars().all())

        return items, total

    async def create(self, **kwargs) -> Book:
        book = Book(**kwargs)
        self.db.add(book)
        await self.db.commit()
        await self.db.refresh(book)
        return book

    async def update(self, book: Book, **kwargs) -> Book:
        for key, value in kwargs.items():
            if value is not None:
                setattr(book, key, value)
        await self.db.commit()
        await self.db.refresh(book)
        return book

    async def delete(self, book_id: int) -> bool:
        book = await self.get_by_id(book_id)
        if not book:
            return False
        book.is_active = False
        await self.db.commit()
        return True
