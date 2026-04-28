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
    book_id: int
    quantity: int
    book_title: str | None = None
    book_author: str | None = None
    book_price: Decimal | None = None
    book_cover_image_url: str | None = None

    @model_validator(mode="before")
    @classmethod
    def extract_book_fields(cls, data: object) -> object:
        if hasattr(data, "book") and data.book is not None:
            book = data.book
            if hasattr(data, "__setattr__"):
                setattr(data, "book_title", getattr(book, "title", None))
                setattr(data, "book_author", getattr(book, "author", None))
                setattr(data, "book_price", getattr(book, "price", None))
                setattr(data, "book_cover_image_url", getattr(book, "cover_image_url", None))
        return data
