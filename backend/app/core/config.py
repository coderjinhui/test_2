from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    database_url: str = (
        "postgresql+asyncpg://app_user:app_password@localhost:5432/app"
    )
    app_name: str = "FastAPI App"
    debug: bool = False

    model_config = {"env_file": ".env", "extra": "allow"}


settings = Settings()
