from decimal import Decimal

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import joinedload

from app.models.order import Order
from app.models.order_item import OrderItem


class OrderRepository:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def create(
        self,
        user_id: int,
        total_amount: Decimal,
        shipping_address: str,
        items: list[dict],
    ) -> Order:
        order = Order(
            user_id=user_id,
            total_amount=total_amount,
            shipping_address=shipping_address,
        )
        self.db.add(order)
        await self.db.flush()

        for item in items:
            order_item = OrderItem(
                order_id=order.id,
                book_id=item["book_id"],
                quantity=item["quantity"],
                unit_price=item["unit_price"],
            )
            self.db.add(order_item)

        await self.db.commit()
        await self.db.refresh(order, ["items"])
        return order

    async def get_by_user(
        self, user_id: int, page: int = 1, size: int = 20
    ) -> tuple[list[Order], int]:
        count_query = (
            select(func.count(Order.id)).where(Order.user_id == user_id)
        )
        total_result = await self.db.execute(count_query)
        total = total_result.scalar_one()

        query = (
            select(Order)
            .options(
                joinedload(Order.items).joinedload(OrderItem.book),
                joinedload(Order.payment),
            )
            .where(Order.user_id == user_id)
            .order_by(Order.created_at.desc())
            .offset((page - 1) * size)
            .limit(size)
        )
        result = await self.db.execute(query)
        return list(result.unique().scalars().all()), total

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

    async def update_status(self, order_id: int, status: str) -> Order | None:
        order = await self.get_by_id(order_id)
        if not order:
            return None
        order.status = status
        await self.db.commit()
        await self.db.refresh(order)
        return order
