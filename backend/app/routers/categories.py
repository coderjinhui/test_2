from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.repositories.category_repo import CategoryRepository
from app.schemas.category import CategoryResponse
from database import get_db

router = APIRouter(tags=["categories"])


@router.get("/", response_model=list[CategoryResponse])
async def list_categories(db: AsyncSession = Depends(get_db)):
    return await CategoryRepository(db).get_all()
