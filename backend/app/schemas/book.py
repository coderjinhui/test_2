from decimal import Decimal
from typing import Optional

from pydantic import BaseModel, ConfigDict, Field, model_validator


class BookCreate(BaseModel):
    title: str = Field(min_length=1, max_length=255)
    author: str = Field(min_length=1, max_length=255)
    isbn: str = Field(min_length=10, max_length=13)
    price: Decimal = Field(gt=0, max_digits=10, decimal_places=2)
    stock: int = Field(ge=0)
    description: Optional[str] = None
    cover_image_url: Optional[str] = Field(None, max_length=500)
    category_id: Optional[int] = None


class BookUpdate(BaseModel):
    title: Optional[str] = Field(None, min_length=1, max_length=255)
    author: Optional[str] = Field(None, min_length=1, max_length=255)
    isbn: Optional[str] = Field(None, min_length=10, max_length=13)
    price: Optional[Decimal] = Field(None, gt=0, max_digits=10, decimal_places=2)
    stock: Optional[int] = Field(None, ge=0)
    description: Optional[str] = None
    cover_image_url: Optional[str] = Field(None, max_length=500)
    category_id: Optional[int] = None
    is_active: Optional[bool] = None


class BookResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    author: str
    isbn: str
    price: Decimal
    stock: int
    description: Optional[str] = None
    cover_image_url: Optional[str] = None
    category_id: Optional[int] = None
    category_name: Optional[str] = None
    is_active: bool
    created_at: str
    updated_at: str

    @model_validator(mode="before")
    @classmethod
    def extract_category_name(cls, data: object) -> object:
        if hasattr(data, "category") and data.category is not None:
            category_name = getattr(data.category, "name", None)
            if isinstance(data, dict):
                data["category_name"] = category_name
            else:
                setattr(data, "category_name", category_name)
        return data


class BookListResponse(BaseModel):
    items: list[BookResponse]
    total: int
    page: int
    size: int
    pages: int
