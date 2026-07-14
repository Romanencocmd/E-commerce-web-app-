from fastapi import Depends, requests
from sqlmodel import Session
from typing_extensions import Annotated
from app.Backend.api.core.database import engine


def get_session():
    with Session(engine) as session:
        yield session


SessionDep = Annotated[Session, Depends(get_session)]
