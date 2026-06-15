from fastapi import FastAPI
import uvicorn
from app.api.routes.auth import router as auth_router
from app.api.routes.cart import router as cart_router
from app.core.config import settings
from app.core.database import create_table
from starlette.middleware.sessions import SessionMiddleware

app = FastAPI()
app.include_router(auth_router)
app.include_router(cart_router)
app.add_middleware(SessionMiddleware,secret_key=settings.secret_key)


@app.on_event("startup")
async def startup():
    await create_table()

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)