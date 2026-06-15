from http.client import HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.user import User
from app.schemas.user import UserCreate, UserSchema
from app.core.security import hash_password, verify_password
from app.api.dependencies.session import SessionDep

async def create_user(user_data: UserCreate,db: AsyncSession):
    result = await db.execute(select(User).where(User.email == user_data.email))
    existing_user = result.scalar_one_or_none()
    if existing_user:
        raise ValueError("User already exists")
    user = User(email=user_data.email,hashed_password=hash_password(user_data.password))
    db.add(user)
    await db.commit()
    await db.refresh(user)
    await db.close()
    return user


async def authenticate_user(user_data: UserSchema, db: AsyncSession, session: SessionDep):
    result = await db.execute(select(User).where(User.email == user_data.email))
    user = result.scalar_one_or_none()
    if user not in session or not verify_password(user_data.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    return {"message": "Authentication successful", "user_id": user.id}
    
