from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import joinedload

from app.models.order import Order
from app.models.order_item import OrderItem


class OrderRepository:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def get_by_id(self, order_id: int) -> Order | None:
        result = await self.db.execute(
            select(Order)
            .options(
                joinedload(Order.items).joinedload(OrderItem.book),
                joinedload(Order.payment),
            )
            .where(Order.id == order_id)
        )
        return result.unique().scalar_one_or_none()

    async def get_by_user_id(self, user_id: int) -> list[Order]:
        result = await self.db.execute(
            select(Order)
            .options(
                joinedload(Order.items).joinedload(OrderItem.book),
                joinedload(Order.payment),
            )
            .where(Order.user_id == user_id)
            .order_by(Order.created_at.desc())
        )
        return list(result.unique().scalars().all())
