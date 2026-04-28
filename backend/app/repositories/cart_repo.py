from sqlalchemy import delete, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import joinedload

from app.models.cart_item import CartItem


class CartRepository:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def get_items(self, user_id: int) -> list[CartItem]:
        result = await self.db.execute(
            select(CartItem)
            .options(joinedload(CartItem.book))
            .where(CartItem.user_id == user_id)
        )
        return list(result.scalars().all())

    async def get_item(self, item_id: int) -> CartItem | None:
        result = await self.db.execute(
            select(CartItem)
            .options(joinedload(CartItem.book))
            .where(CartItem.id == item_id)
        )
        return result.scalar_one_or_none()

    async def get_by_user_and_book(
        self, user_id: int, book_id: int
    ) -> CartItem | None:
        result = await self.db.execute(
            select(CartItem).where(
                CartItem.user_id == user_id, CartItem.book_id == book_id
            )
        )
        return result.scalar_one_or_none()

    async def add_item(
        self, user_id: int, book_id: int, quantity: int
    ) -> CartItem:
        existing = await self.get_by_user_and_book(user_id, book_id)
        if existing:
            existing.quantity += quantity
            await self.db.commit()
            await self.db.refresh(existing, ["book"])
            return existing
        else:
            item = CartItem(user_id=user_id, book_id=book_id, quantity=quantity)
            self.db.add(item)
            await self.db.commit()
            await self.db.refresh(item, ["book"])
            return item

    async def update_quantity(self, item_id: int, quantity: int) -> CartItem:
        result = await self.db.execute(
            select(CartItem)
            .options(joinedload(CartItem.book))
            .where(CartItem.id == item_id)
        )
        item = result.scalar_one()
        item.quantity = quantity
        await self.db.commit()
        await self.db.refresh(item)
        return item

    async def remove_item(self, item_id: int) -> bool:
        result = await self.db.execute(
            select(CartItem).where(CartItem.id == item_id)
        )
        item = result.scalar_one_or_none()
        if not item:
            return False
        await self.db.delete(item)
        await self.db.commit()
        return True

    async def clear_cart(self, user_id: int) -> int:
        result = await self.db.execute(
            delete(CartItem).where(CartItem.user_id == user_id)
        )
        await self.db.commit()
        return result.rowcount
