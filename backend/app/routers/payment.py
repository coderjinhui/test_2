from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.middleware.auth import get_current_user
from app.models.user import User
from app.schemas.order import OrderResponse
from app.services.payment_service import PaymentService
from database import get_db

router = APIRouter(tags=["payment"])


@router.post("/{order_id}/pay", response_model=OrderResponse)
async def pay_order(
    order_id: int,
    method: str = Query(default="credit_card"),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    return await PaymentService(db).process_payment(
        order_id, current_user.id, method
    )
