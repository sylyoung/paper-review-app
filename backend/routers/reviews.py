from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from .. import crud, schemas
from ..database import get_db

router = APIRouter(prefix="/api/papers", tags=["reviews"])

@router.get("/{paper_id}/reviews", response_model=list[schemas.ReviewOut])
def list_reviews(paper_id: int, db: Session = Depends(get_db)):
    return [crud.review_to_out(r) for r in crud.get_submitted_reviews(db, paper_id)]

@router.get("/{paper_id}/reviews/my", response_model=schemas.ReviewOut)
def get_my_review(paper_id: int, reviewer_id: int, db: Session = Depends(get_db)):
    review = crud.get_my_review(db, paper_id, reviewer_id)
    if not review:
        raise HTTPException(status_code=404, detail="Review not found")
    return crud.review_to_out(review)

@router.put("/{paper_id}/reviews", response_model=schemas.ReviewOut)
def upsert_review(paper_id: int, data: schemas.ReviewUpsert, db: Session = Depends(get_db)):
    paper = crud.get_paper(db, paper_id)
    if not paper:
        raise HTTPException(status_code=404, detail="Paper not found")
    return crud.review_to_out(crud.upsert_review(db, paper_id, data))

@router.post("/{paper_id}/reviews/submit", response_model=schemas.ReviewOut)
async def submit_review(paper_id: int, body: dict, db: Session = Depends(get_db)):
    reviewer_id = body.get("reviewer_id")
    if not reviewer_id:
        raise HTTPException(status_code=400, detail="reviewer_id required")
    review = crud.submit_review(db, paper_id, reviewer_id)
    if not review:
        raise HTTPException(status_code=404, detail="Review not found")
    await crud.notify_paper_event(paper_id, {"type": "review_submitted", "reviewer_id": reviewer_id})
    return crud.review_to_out(review)
