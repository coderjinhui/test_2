from contextlib import asynccontextmanager

from fastapi import Depends, FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession

from app.models import Base
from app.routers.admin import router as admin_router
from app.routers.auth import router as auth_router
from app.routers.books import router as books_router
from app.routers.cart import router as cart_router
from app.routers.categories import router as categories_router
from app.routers.orders import router as orders_router
from app.routers.payment import router as payment_router
from database import engine, get_db


@asynccontextmanager
async def lifespan(app: FastAPI):
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    yield


app = FastAPI(title="Online Bookstore API", version="1.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router, prefix="/api/auth")
app.include_router(admin_router, prefix="/api/admin")
app.include_router(books_router, prefix="/api/books")
app.include_router(cart_router, prefix="/api/cart")
app.include_router(categories_router, prefix="/api/categories")
app.include_router(orders_router, prefix="/api/orders")
app.include_router(payment_router, prefix="/api/orders")


@app.get("/api/health")
async def health():
    return {"status": "ok"}


@app.get("/api/")
async def root(db: AsyncSession = Depends(get_db)):
    await db.execute(text("SELECT 1"))
    return {"message": "Hello World"}