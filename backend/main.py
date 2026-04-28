from fastapi import Depends, FastAPI
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession

from database import get_db

app = FastAPI(title="App")


@app.get("/api/health")
async def health():
    return {"status": "ok"}


@app.get("/api/")
async def root(db: AsyncSession = Depends(get_db)):
    await db.execute(text("SELECT 1"))
    return {"message": "Hello World"}
