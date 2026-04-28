from fastapi import HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.user import User
from app.repositories.book_repo import BookRepository
from app.repositories.cart_repo import CartRepository
from app.repositories.cart_item_repo import CartItemRepository


class CartService:
    def __init__(self, db: AsyncSession):
        self.cart_repo = CartRepository(db)
        self.cart_item_repo = CartItemRepository(db)
        self.book_repo = BookRepository(db)

    async def get_cart(self, user: User) -> list:
        return await self.cart_repo.get_items(user.id)

    async def add_to_cart(self, user: User, book_id: int, quantity: int):
        book = await self.book_repo.get_by_id(book_id)
        if not book:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Book not found",
            )

        existing = await self.cart_repo.get_by_user_and_book(user.id, book_id)
        current_qty = existing.quantity if existing else 0

        if current_qty + quantity > book.stock:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Insufficient stock. Available: {book.stock}, "
                f"in cart: {current_qty}, requested: {quantity}",
            )

        return await self.cart_repo.add_item(user.id, book_id, quantity)

    async def update_quantity(self, user: User, item_id: int, quantity: int):
        item = await self.cart_repo.get_item(item_id)
        if not item:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Cart item not found",
            )
        if item.user_id != user.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Cart item does not belong to current user",
            )

        if quantity > item.book.stock:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Insufficient stock. Available: {item.book.stock}",
            )

        return await self.cart_repo.update_quantity(item_id, quantity)

    async def remove_item(self, user: User, item_id: int):
        item = await self.cart_repo.get_item(item_id)
        if not item:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Cart item not found",
            )
        if item.user_id != user.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Cart item does not belong to current user",
            )

        deleted = await self.cart_repo.remove_item(item_id)
        if not deleted:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to remove cart item",
            )

    async def clear_cart(self, user: User):
        await self.cart_repo.clear_cart(user.id)