from decimal import Decimal

from pydantic import BaseModel, ConfigDict, Field, model_validator

from .payment import PaymentResponse


class OrderCreate(BaseModel):
    shipping_address: str = Field(min_length=1, max_length=500)
    payment_method: str = Field(min_length=1)


class OrderItemResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    book_id: int
    quantity: int
    unit_price: Decimal
    book_title: str | None = None
    book_author: str | None = None

    @model_validator(mode="before")
    @classmethod
    def extract_book_info(cls, data: object) -> object:
        if hasattr(data, "book") and data.book is not None:
            book = data.book
            if isinstance(data, dict):
                data["book_title"] = book.title
                data["book_author"] = book.author
            else:
                setattr(data, "book_title", book.title)
                setattr(data, "book_author", book.author)
        return data


class OrderResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    total_amount: Decimal
    status: str
    shipping_address: str
    created_at: str
    updated_at: str
    items: list[OrderItemResponse] = []
    payment: PaymentResponse | None = None


class OrderListResponse(BaseModel):
    items: list[OrderResponse]
    total: int
    page: int
    size: int
    pages: int
