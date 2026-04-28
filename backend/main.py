from contextlib import asynccontextmanager

from fastapi import FastAPI

from app.core.database import engine


@asynccontextmanager
async def lifespan(app: FastAPI):
    yield
    await engine.dispose()


app = FastAPI(title="FastAPI App", lifespan=lifespan)


@app.get("/api/health")
async def health_check():
    return {"status": "ok"}
