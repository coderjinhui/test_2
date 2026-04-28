from decimal import Decimal

from pydantic import BaseModel, ConfigDict, Field, model_validator

from app.models.enums import PaymentMethod, OrderStatus, PaymentStatus


class OrderCreate(BaseModel):
    shipping_address: str = Field(min_length=1)
    payment_method: PaymentMethod


class OrderItemResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    order_id: int
    book_id: int
    quantity: int
    unit_price: Decimal
    book_title: str | None = None
    sub_total: Decimal | None = None

    @model_validator(mode="before")
    @classmethod
    def extract_book_info(cls, data: object) -> object:
        if hasattr(data, "book") and data.book is not None:
            book = data.book
            if isinstance(data, dict):
                data["book_title"] = book.title
                data["sub_total"] = Decimal(str(data.get("quantity", 0))) * book.price
            else:
                setattr(data, "book_title", book.title)
                setattr(data, "sub_total", data.quantity * book.price)
        return data


class OrderResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    total_amount: Decimal
    status: OrderStatus
    shipping_address: str
    items: list[OrderItemResponse] = []
    payment_status: PaymentStatus | None = None
    payment_method: PaymentMethod | None = None
    created_at: str
    updated_at: str

    @model_validator(mode="before")
    @classmethod
    def extract_payment_info(cls, data: object) -> object:
        if hasattr(data, "payment") and data.payment is not None:
            payment = data.payment
            if isinstance(data, dict):
                data["payment_status"] = payment.status
                data["payment_method"] = payment.method
            else:
                setattr(data, "payment_status", payment.status)
                setattr(data, "payment_method", payment.method)
        return data
