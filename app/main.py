from fastapi import FastAPI
import uvicorn
from app.Backend.api.routes.auth import router as auth_router
from app.Backend.api.routes.cart import router as cart_router
from app.Backend.api.routes.payments import router as payments_router
from app.Backend.api.routes.products import router as products_router
from app.Backend.api.routes.support import router as support_router
from app.Backend.api.core.config import settings
from app.Backend.api.core.database import create_table
from app.Backend.api.core.security_middleware import RequestSecurityMiddleware, SecurityHeadersMiddleware
from app.Backend.api.services.product_service import seed_products
from fastapi.middleware.cors import CORSMiddleware
from starlette.middleware.trustedhost import TrustedHostMiddleware

is_production = settings.ENVIRONMENT.lower() in {"production", "prod"}
app = FastAPI(
    title=settings.APP_NAME,
    docs_url=None if is_production else "/docs",
    redoc_url=None if is_production else "/redoc",
    openapi_url=None if is_production else "/openapi.json",
)
app.include_router(auth_router)
app.include_router(cart_router)
app.include_router(payments_router)
app.include_router(products_router)
app.include_router(support_router)
app.add_middleware(SecurityHeadersMiddleware)
app.add_middleware(RequestSecurityMiddleware)
app.add_middleware(TrustedHostMiddleware, allowed_hosts=settings.allowed_hosts)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization", "X-Admin-Key", "X-CSRF-Token"],
)

@app.get("/health", tags=["System"])
async def health_check():
    return {"status": "ok", "app": settings.APP_NAME}


@app.on_event("startup")
async def startup():
    settings.validate_security_settings()
    await create_table()
    await seed_products()

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
