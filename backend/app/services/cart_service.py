from fastapi import HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.repositories.book_repo import BookRepository
from app.repositories.cart_item_repo import CartItemRepository


class CartService:
    def __init__(self, db: AsyncSession):
        self.db = db
        self.cart_repo = CartItemRepository(db)
        self.book_repo = BookRepository(db)

    async def get_items(self, user_id: int):
        return await self.cart_repo.get_items(user_id)

    async def add_item(self, user_id: int, book_id: int, quantity: int):
        book = await self.book_repo.get_by_id(book_id)
        if book is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Book not found",
            )

        existing = await self.cart_repo.get_by_user_and_book(user_id, book_id)
        if existing:
            new_quantity = existing.quantity + quantity
            if new_quantity > book.stock:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Insufficient stock",
                )
            return await self.cart_repo.update_quantity(existing.id, new_quantity)

        if quantity > book.stock:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Insufficient stock",
            )

        return await self.cart_repo.add_item(user_id, book_id, quantity)

    async def update_quantity(self, item_id: int, user_id: int, quantity: int):
        item = await self.cart_repo.get_item(item_id)
        if item is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Cart item not found",
            )
        if item.user_id != user_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access denied",
            )

        if quantity > item.book.stock:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Insufficient stock",
            )

        return await self.cart_repo.update_quantity(item_id, quantity)

    async def remove_item(self, item_id: int, user_id: int):
        item = await self.cart_repo.get_item(item_id)
        if item is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Cart item not found",
            )
        if item.user_id != user_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access denied",
            )

        await self.cart_repo.remove_item(item_id)

    async def clear_cart(self, user_id: int):
        await self.cart_repo.clear_cart(user_id)
