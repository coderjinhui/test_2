from sqlalchemy.ext.asyncio import AsyncSession

from app.repositories.category_repo import CategoryRepository


class CategoryService:
    def __init__(self, db: AsyncSession):
        self.repo = CategoryRepository(db)

    async def get_all_categories(self):
        return await self.repo.get_all()
