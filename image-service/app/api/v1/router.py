from fastapi import APIRouter
from app.api.v1.endpoints import signature

api_router = APIRouter()
api_router.include_router(signature.router, prefix="/signature", tags=["signature"])

# Tương lai:
# from app.api.v1.endpoints import stamp, ocr
# api_router.include_router(stamp.router, prefix="/stamp", tags=["stamp"])