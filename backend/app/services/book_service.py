import os
import uuid
from math import ceil

import aiofiles
from fastapi import HTTPException, UploadFile, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import settings
from app.repositories.book_repo import BookRepository
from app.schemas.book import BookCreate, BookListResponse, BookUpdate

ALLOWED_IMAGE_TYPES = {
    "image/jpeg",
    "image/png",
    "image/gif",
    "image/webp",
}
EXT_MAP = {
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "image/gif": ".gif",
    "image/webp": ".webp",
}


class BookService:
    def __init__(self, db: AsyncSession):
        self.repo = BookRepository(db)

    async def get_all(
        self,
        keyword: str | None = None,
        category_id: int | None = None,
        page: int = 1,
        size: int = 20,
    ) -> BookListResponse:
        offset = (page - 1) * size
        items = await self.repo.get_all(
            keyword=keyword,
            category_id=category_id,
            offset=offset,
            limit=size,
        )
        total = await self.repo.count(keyword=keyword, category_id=category_id)
        pages = ceil(total / size) if total > 0 else 0

        return BookListResponse(
            items=items,
            total=total,
            page=page,
            size=size,
            pages=pages,
        )

    async def get_by_id(self, book_id: int):
        book = await self.repo.get_by_id(book_id)
        if book is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Book not found",
            )
        return book

    async def create(
        self,
        data: BookCreate,
        cover_image: UploadFile | None = None,
    ):
        existing = await self.repo.get_by_isbn(data.isbn)
        if existing:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="ISBN already exists",
            )

        book_data = data.model_dump()
        if cover_image is not None:
            book_data["cover_image_url"] = await self._save_cover_image(cover_image)

        return await self.repo.create(book_data)

    async def update(
        self,
        book_id: int,
        data: BookUpdate,
        cover_image: UploadFile | None = None,
    ):
        book = await self.get_by_id(book_id)

        if data.isbn is not None and data.isbn != book.isbn:
            existing = await self.repo.get_by_isbn(data.isbn)
            if existing:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="ISBN already exists",
                )

        update_data = data.model_dump(exclude_unset=True)

        if cover_image is not None:
            self._delete_cover_image(book.cover_image_url)
            update_data["cover_image_url"] = await self._save_cover_image(cover_image)

        return await self.repo.update(book, update_data)

    async def delete(self, book_id: int):
        book = await self.get_by_id(book_id)
        self._delete_cover_image(book.cover_image_url)
        await self.repo.delete(book)

    async def _save_cover_image(self, upload_file: UploadFile) -> str:
        if upload_file.content_type not in ALLOWED_IMAGE_TYPES:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid image type. Allowed: jpeg, png, gif, webp",
            )

        os.makedirs(settings.upload_dir, exist_ok=True)

        ext = EXT_MAP.get(upload_file.content_type, ".jpg")
        filename = f"{uuid.uuid4()}{ext}"
        filepath = os.path.join(settings.upload_dir, filename)

        content = await upload_file.read()
        async with aiofiles.open(filepath, "wb") as f:
            await f.write(content)

        return f"/uploads/{filename}"

    @staticmethod
    def _delete_cover_image(cover_image_url: str | None) -> None:
        if not cover_image_url:
            return
        filename = os.path.basename(cover_image_url)
        if not filename:
            return
        filepath = os.path.join(settings.upload_dir, filename)
        if os.path.isfile(filepath):
            os.remove(filepath)
