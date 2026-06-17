from fastapi import APIRouter
from app.api.v1.endpoints.analyze   import router   as analyze_router
from app.api.v1.endpoints.history   import router   as history_router
from app.api.v1.endpoints.dashboard import dashboard_router, model_router

api_router = APIRouter()
api_router.include_router(analyze_router)
api_router.include_router(history_router)
api_router.include_router(dashboard_router)
api_router.include_router(model_router)
