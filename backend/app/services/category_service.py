from fastapi import HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.repositories.category_repo import CategoryRepository
from app.schemas.category import CategoryCreate, CategoryUpdate


class CategoryService:
    def __init__(self, db: AsyncSession):
        self.repo = CategoryRepository(db)

    async def get_all_categories(self):
        return await self.repo.get_all()

    async def get_by_id(self, category_id: int):
        category = await self.repo.get_by_id(category_id)
        if category is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Category not found",
            )
        return category

    async def create(self, data: CategoryCreate):
        existing = await self.repo.get_by_name(data.name)
        if existing:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Category name already exists",
            )
        return await self.repo.create(
            name=data.name,
            description=data.description,
        )

    async def update(self, category_id: int, data: CategoryUpdate):
        category = await self.get_by_id(category_id)

        if data.name is not None and data.name != category.name:
            existing = await self.repo.get_by_name(data.name)
            if existing:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Category name already exists",
                )

        return await self.repo.update(category, data.model_dump(exclude_unset=True))

    async def delete(self, category_id: int):
        category = await self.get_by_id(category_id)

        if category.books:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Cannot delete category that has books",
            )

        await self.repo.delete(category)