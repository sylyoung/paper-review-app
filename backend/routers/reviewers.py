from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from .. import crud, schemas
from ..database import get_db

router = APIRouter(prefix="/api/reviewers", tags=["reviewers"])

@router.get("", response_model=list[schemas.ReviewerOut])
def list_reviewers(db: Session = Depends(get_db)):
    return crud.list_reviewers(db)

@router.post("", response_model=schemas.ReviewerOut)
def create_or_get_reviewer(data: schemas.ReviewerCreate, db: Session = Depends(get_db)):
    return crud.get_or_create_reviewer(db, data.name.strip())
