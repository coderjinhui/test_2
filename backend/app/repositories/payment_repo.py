from decimal import Decimal

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.enums import PaymentMethod, PaymentStatus
from app.models.payment import Payment


class PaymentRepository:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def create(
        self,
        order_id: int,
        amount: Decimal,
        method: PaymentMethod,
        status: PaymentStatus,
        transaction_id: str | None = None,
    ) -> Payment:
        payment = Payment(
            order_id=order_id,
            amount=amount,
            method=method,
            status=status,
            transaction_id=transaction_id,
        )
        self.db.add(payment)
        await self.db.commit()
        await self.db.refresh(payment)
        return payment

    async def get_by_id(self, payment_id: int) -> Payment | None:
        result = await self.db.execute(
            select(Payment).where(Payment.id == payment_id)
        )
        return result.scalar_one_or_none()

    async def update_status(self, payment: Payment, status: PaymentStatus) -> Payment:
        payment.status = status
        await self.db.commit()
        await self.db.refresh(payment)
        return payment
