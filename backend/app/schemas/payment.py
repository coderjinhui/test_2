from decimal import Decimal

from pydantic import BaseModel, ConfigDict

<<<<<<< HEAD
from app.models.enums import PaymentMethod, PaymentStatus

=======
>>>>>>> task/task-b0849f92fc63

class PaymentResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    order_id: int
    amount: Decimal
<<<<<<< HEAD
    method: PaymentMethod
    status: PaymentStatus
=======
    method: str
    status: str
>>>>>>> task/task-b0849f92fc63
    transaction_id: str | None = None
    created_at: str
    updated_at: str
