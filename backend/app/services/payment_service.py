import asyncio
import random
import uuid

from sqlalchemy.ext.asyncio import AsyncSession

from app.models.enums import PaymentMethod, PaymentStatus
from app.models.order import Order
from app.models.payment import Payment
from app.repositories.payment_repo import PaymentRepository


class PaymentService:
    def __init__(self, db: AsyncSession):
        self.payment_repo = PaymentRepository(db)

    async def process_payment(
        self, order: Order, payment_method: PaymentMethod
    ) -> Payment:
        await asyncio.sleep(random.uniform(0.5, 2.0))

        if random.random() < 0.9:
            return await self.payment_repo.create(
                order_id=order.id,
                amount=order.total_amount,
                method=payment_method,
                status=PaymentStatus.COMPLETED,
                transaction_id=f"TXN-{uuid.uuid4().hex[:12].upper()}",
            )
        else:
            return await self.payment_repo.create(
                order_id=order.id,
                amount=order.total_amount,
                method=payment_method,
                status=PaymentStatus.FAILED,
            )
