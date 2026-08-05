from fastapi import FastAPI
from app.api.v1.router import api_router
from app.core.exceptions import register_exception_handlers
from app.core.logging import setup_logging
from app.config import settings

setup_logging()

app = FastAPI(title=settings.app_name, version="1.0.0")

register_exception_handlers(app)
app.include_router(api_router, prefix=settings.api_v1_prefix)


@app.get("/health")
async def health():
    return {"status": "ok"}

@app.get("/")
def root():
    return {"message": "FastAPI is running"}