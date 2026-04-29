from decimal import Decimal

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

<<<<<<< HEAD
from app.models.enums import PaymentMethod, PaymentStatus
=======
>>>>>>> task/task-b0849f92fc63
from app.models.payment import Payment


class PaymentRepository:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def create(
        self,
        order_id: int,
        amount: Decimal,
<<<<<<< HEAD
        method: PaymentMethod,
        status: PaymentStatus,
        transaction_id: str | None = None,
=======
        method: str,
>>>>>>> task/task-b0849f92fc63
    ) -> Payment:
        payment = Payment(
            order_id=order_id,
            amount=amount,
            method=method,
<<<<<<< HEAD
            status=status,
            transaction_id=transaction_id,
=======
>>>>>>> task/task-b0849f92fc63
        )
        self.db.add(payment)
        await self.db.commit()
        await self.db.refresh(payment)
        return payment

<<<<<<< HEAD
    async def get_by_id(self, payment_id: int) -> Payment | None:
        result = await self.db.execute(
            select(Payment).where(Payment.id == payment_id)
        )
        return result.scalar_one_or_none()

    async def update_status(self, payment: Payment, status: PaymentStatus) -> Payment:
        payment.status = status
=======
    async def get_by_order_id(self, order_id: int) -> Payment | None:
        result = await self.db.execute(
            select(Payment).where(Payment.order_id == order_id)
        )
        return result.scalar_one_or_none()

    async def update_status(
        self, payment_id: int, status: str, transaction_id: str | None = None
    ) -> Payment | None:
        result = await self.db.execute(
            select(Payment).where(Payment.id == payment_id)
        )
        payment = result.scalar_one_or_none()
        if not payment:
            return None
        payment.status = status
        if transaction_id:
            payment.transaction_id = transaction_id
>>>>>>> task/task-b0849f92fc63
        await self.db.commit()
        await self.db.refresh(payment)
        return payment
