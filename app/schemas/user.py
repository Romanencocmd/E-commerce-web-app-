from pydantic import BaseModel, EmailStr

class UserSchema(BaseModel):
    id: int
    name: str
    password: str
    email: EmailStr
    
class UserCreate(BaseModel):
    email: EmailStr
    password: str

class UserOut(BaseModel):
    id: int
    name: str
    email: EmailStr

class UserUpdate(BaseModel):
    name: str | None
    email: EmailStr | None
    password: str | None

class UserLogin(BaseModel):
    email: EmailStr
    password: str

