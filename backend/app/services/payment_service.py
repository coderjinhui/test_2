import asyncio
import random
import uuid

<<<<<<< HEAD
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.enums import PaymentMethod, PaymentStatus
from app.models.order import Order
from app.models.payment import Payment
=======
from fastapi import HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.enums import OrderStatus, PaymentStatus
from app.repositories.order_repo import OrderRepository
>>>>>>> task/task-b0849f92fc63
from app.repositories.payment_repo import PaymentRepository


class PaymentService:
    def __init__(self, db: AsyncSession):
<<<<<<< HEAD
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
=======
        self.db = db
        self.order_repo = OrderRepository(db)
        self.payment_repo = PaymentRepository(db)

    async def process_payment(self, order_id: int, user_id: int, method: str):
        order = await self.order_repo.get_by_id(order_id)
        if not order:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Order not found",
            )
        if order.user_id != user_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access denied",
            )
        if order.status != OrderStatus.PENDING:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Order status '{order.status}' does not allow payment",
            )

        existing = await self.payment_repo.get_by_order_id(order_id)
        if existing and existing.status == PaymentStatus.COMPLETED:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Payment already completed",
            )

        if not existing:
            payment = await self.payment_repo.create(
                order_id=order_id,
                amount=order.total_amount,
                method=method,
            )
        else:
            payment = existing

        delay = random.uniform(1.0, 3.0)
        await asyncio.sleep(delay)

        success = random.random() < 0.9

        if success:
            txn_id = f"TXN-{uuid.uuid4().hex[:12].upper()}"
            await self.payment_repo.update_status(
                payment.id, PaymentStatus.COMPLETED, transaction_id=txn_id
            )
            await self.order_repo.update_status(order_id, OrderStatus.CONFIRMED)
        else:
            await self.payment_repo.update_status(payment.id, PaymentStatus.FAILED)

        return await self.order_repo.get_by_id(order_id)
>>>>>>> task/task-b0849f92fc63
