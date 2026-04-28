from decimal import Decimal

from pydantic import BaseModel, ConfigDict, Field, model_validator


class CartItemCreate(BaseModel):
    book_id: int
    quantity: int = Field(default=1, ge=1)


class CartItemUpdate(BaseModel):
    quantity: int = Field(ge=1)


class CartItemResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    book_id: int
    quantity: int
    book_title: str | None = None
    book_author: str | None = None
    book_price: Decimal | None = None
    book_cover_image_url: str | None = None
    sub_total: Decimal | None = None
    created_at: str
    updated_at: str

    @model_validator(mode="before")
    @classmethod
    def extract_book_info(cls, data: object) -> object:
        if hasattr(data, "book") and data.book is not None:
            book = data.book
            if isinstance(data, dict):
                data["book_title"] = book.title
                data["book_author"] = book.author
                data["book_price"] = book.price
                data["book_cover_image_url"] = book.cover_image_url
                data["sub_total"] = data.get("quantity", 0) * book.price
            else:
                setattr(data, "book_title", book.title)
                setattr(data, "book_author", book.author)
                setattr(data, "book_price", book.price)
                setattr(data, "book_cover_image_url", book.cover_image_url)
                setattr(data, "sub_total", data.quantity * book.price)
        return data
