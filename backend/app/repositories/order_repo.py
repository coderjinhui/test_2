<<<<<<< HEAD
=======
from decimal import Decimal

>>>>>>> task/task-b0849f92fc63
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import joinedload

from app.models.order import Order
from app.models.order_item import OrderItem


class OrderRepository:
    def __init__(self, db: AsyncSession):
        self.db = db

<<<<<<< HEAD
=======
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

>>>>>>> task/task-b0849f92fc63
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

<<<<<<< HEAD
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

    async def get_all_for_admin(
        self, page: int = 1, size: int = 20
    ) -> tuple[list[Order], int]:
        count_query = select(func.count(Order.id))
        total_result = await self.db.execute(count_query)
        total = total_result.scalar_one()

        query = (
            select(Order)
            .options(
                joinedload(Order.items).joinedload(OrderItem.book),
                joinedload(Order.payment),
                joinedload(Order.user),
            )
            .order_by(Order.created_at.desc())
            .offset((page - 1) * size)
            .limit(size)
        )
        result = await self.db.execute(query)
        items = list(result.unique().scalars().all())

        return items, total

    async def update(self, order: Order, **kwargs) -> Order:
        for key, value in kwargs.items():
            if value is not None:
                setattr(order, key, value)
=======
    async def update_status(self, order_id: int, status: str) -> Order | None:
        order = await self.get_by_id(order_id)
        if not order:
            return None
        order.status = status
>>>>>>> task/task-b0849f92fc63
        await self.db.commit()
        await self.db.refresh(order)
        return order
