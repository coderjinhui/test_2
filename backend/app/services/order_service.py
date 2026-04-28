from decimal import Decimal

from fastapi import HTTPException, status
from sqlalchemy import delete, update
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.book import Book
from app.models.cart_item import CartItem
from app.models.enums import OrderStatus
from app.models.order import Order
from app.models.order_item import OrderItem
from app.models.user import User
from app.repositories.cart_repo import CartRepository
from app.repositories.order_repo import OrderRepository
from app.schemas.order import OrderCreate
from app.services.payment_service import PaymentService


class OrderService:
    def __init__(self, db: AsyncSession):
        self.db = db
        self.cart_repo = CartRepository(db)
        self.order_repo = OrderRepository(db)

    async def create_order(
        self, user: User, data: OrderCreate
    ) -> Order:
        cart_items = await self.cart_repo.get_items(user.id)

        if not cart_items:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Cart is empty",
            )

        for item in cart_items:
            if item.quantity > item.book.stock:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Insufficient stock for '{item.book.title}'. "
                    f"Available: {item.book.stock}, in cart: {item.quantity}",
                )

        async with self.db.begin():
            total_amount = Decimal("0")
            for item in cart_items:
                total_amount += item.book.price * item.quantity

            order = Order(
                user_id=user.id,
                total_amount=total_amount,
                status=OrderStatus.PENDING,
                shipping_address=data.shipping_address,
            )
            self.db.add(order)
            await self.db.flush()

            for item in cart_items:
                order_item = OrderItem(
                    order_id=order.id,
                    book_id=item.book_id,
                    quantity=item.quantity,
                    unit_price=item.book.price,
                )
                self.db.add(order_item)

                result = await self.db.execute(
                    update(Book)
                    .where(Book.id == item.book_id, Book.stock >= item.quantity)
                    .values(stock=Book.stock - item.quantity)
                )
                if result.rowcount == 0:
                    raise HTTPException(
                        status_code=status.HTTP_400_BAD_REQUEST,
                        detail=f"Insufficient stock for '{item.book.title}'",
                    )

            await self.db.execute(
                delete(CartItem).where(CartItem.user_id == user.id)
            )

        order = await self.order_repo.get_by_id(order.id)

        payment = await PaymentService(self.db).process_payment(
            order, data.payment_method
        )
        order.payment = payment

        return order

    async def get_order(self, user: User, order_id: int) -> Order:
        order = await self.order_repo.get_by_id(order_id)
        if not order or order.user_id != user.id:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Order not found",
            )
        return order

    async def get_user_orders(self, user: User) -> list[Order]:
        return await self.order_repo.get_by_user_id(user.id)

    async def get_all_orders(
        self, page: int = 1, size: int = 20
    ) -> tuple[list[Order], int]:
        return await self.order_repo.get_all_for_admin(page=page, size=size)

    async def update_order_status(self, order_id: int, status: OrderStatus) -> Order:
        order = await self.order_repo.get_by_id(order_id)
        if not order:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Order not found",
            )
        return await self.order_repo.update(order, status=status)
