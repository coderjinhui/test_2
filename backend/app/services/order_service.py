from fastapi import HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.user import User
from app.repositories.book_repo import BookRepository
from app.repositories.cart_item_repo import CartItemRepository
from app.repositories.order_repo import OrderRepository
from app.schemas.order import OrderCreate


class OrderService:
    def __init__(self, db: AsyncSession):
        self.db = db
        self.order_repo = OrderRepository(db)
        self.cart_repo = CartItemRepository(db)
        self.book_repo = BookRepository(db)

    async def create_order(self, user: User, data: OrderCreate):
        cart_items = await self.cart_repo.get_items(user.id)
        if not cart_items:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Cart is empty",
            )

        items_data = []
        total = 0
        stock_updates = []

        for item in cart_items:
            book = item.book
            if item.quantity > book.stock:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Insufficient stock for '{book.title}'. "
                    f"Available: {book.stock}, requested: {item.quantity}",
                )
            subtotal = item.quantity * book.price
            total += subtotal
            items_data.append({
                "book_id": book.id,
                "quantity": item.quantity,
                "unit_price": book.price,
            })
            stock_updates.append((book, item.quantity))

        try:
            order = await self.order_repo.create(
                user_id=user.id,
                total_amount=total,
                shipping_address=data.shipping_address,
                items=items_data,
            )
        except Exception:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to create order",
            )

        for book, qty in stock_updates:
            await self.book_repo.update(book, stock=book.stock - qty)

        await self.cart_repo.clear_cart(user.id)

        return await self.order_repo.get_by_id(order.id)

    async def get_user_orders(self, user_id: int, page: int = 1, size: int = 20):
        items, total = await self.order_repo.get_by_user(user_id, page, size)
        pages = max(1, (total + size - 1) // size)
        return {
            "items": items,
            "total": total,
            "page": page,
            "size": size,
            "pages": pages,
        }

    async def get_order_detail(self, order_id: int, user_id: int):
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
        return order
