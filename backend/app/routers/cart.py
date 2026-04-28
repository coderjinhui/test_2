from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.middleware.auth import get_current_user
from app.schemas.cart import CartItemCreate, CartItemResponse, CartItemUpdate
from app.services.cart_service import CartService
from database import get_db

router = APIRouter(tags=["cart"])


@router.get("/", response_model=list[CartItemResponse])
async def get_cart(current_user=Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    return await CartService(db).get_cart(current_user)


@router.post("/items", response_model=CartItemResponse, status_code=201)
async def add_item(
    data: CartItemCreate,
    current_user=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    return await CartService(db).add_to_cart(current_user, data.book_id, data.quantity)


@router.put("/items/{item_id}", response_model=CartItemResponse)
async def update_item(
    item_id: int,
    data: CartItemUpdate,
    current_user=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    return await CartService(db).update_quantity(current_user, item_id, data.quantity)


@router.delete("/items/{item_id}")
async def remove_item(
    item_id: int,
    current_user=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    await CartService(db).remove_item(current_user, item_id)
    return {"detail": "Item removed"}


@router.delete("/")
async def clear_cart(
    current_user=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    await CartService(db).clear_cart(current_user)
    return {"detail": "Cart cleared"}
