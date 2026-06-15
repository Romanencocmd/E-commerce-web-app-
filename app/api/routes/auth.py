from fastapi import APIRouter, Request
from fastapi import Depends
from fastapi import HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from app.schemas.user import UserCreate, UserLogin
from app.services.auth_service import create_user
from app.core.database import get_db
from app.models.user import User
from app.core.security import verify_password
from sqlalchemy import select

router = APIRouter(prefix="/auth", tags=["Auth"])

@router.post("/register")
async def register(user_data: UserCreate,db: AsyncSession = Depends(get_db)):
    try:
        user = await create_user(user_data, db)
        return user

    except ValueError as e:
        raise HTTPException(status_code=400,detail=str(e))
    
@router.post("/login")
async def login(user_data: UserLogin, request: Request, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(User).where(User.email == user_data.email))
    user = result.scalar_one_or_none()
    request.session["user"] = user.id

    if not user:
        raise HTTPException(status_code=401,detail="Invalid credentials")

    is_valid_password = verify_password(user_data.password, user.hashed_password)

    if not is_valid_password:
        raise HTTPException(status_code=401,detail="Invalid credentials")
    return {"message": "Login successful"}
    
        


    