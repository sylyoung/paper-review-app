import os, shutil
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session
from .. import crud, schemas
from ..database import get_db

router = APIRouter(prefix="/api/papers", tags=["papers"])
UPLOAD_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)

@router.get("", response_model=list[schemas.PaperOut])
def list_papers(db: Session = Depends(get_db)):
    return [crud.paper_to_out(p) for p in crud.list_papers(db)]

@router.post("", response_model=schemas.PaperOut, status_code=201)
def create_paper(data: schemas.PaperCreate, db: Session = Depends(get_db)):
    paper = crud.create_paper(db, data)
    return crud.paper_to_out(paper)

@router.get("/{paper_id}", response_model=schemas.PaperOut)
def get_paper(paper_id: int, db: Session = Depends(get_db)):
    paper = crud.get_paper(db, paper_id)
    if not paper:
        raise HTTPException(status_code=404, detail="Paper not found")
    return crud.paper_to_out(paper)

@router.put("/{paper_id}", response_model=schemas.PaperOut)
def update_paper(paper_id: int, data: schemas.PaperUpdate, db: Session = Depends(get_db)):
    paper = crud.get_paper(db, paper_id)
    if not paper:
        raise HTTPException(status_code=404, detail="Paper not found")
    return crud.paper_to_out(crud.update_paper(db, paper, data))

@router.delete("/{paper_id}", status_code=204)
def delete_paper(paper_id: int, db: Session = Depends(get_db)):
    paper = crud.get_paper(db, paper_id)
    if not paper:
        raise HTTPException(status_code=404, detail="Paper not found")
    crud.delete_paper(db, paper)

@router.post("/{paper_id}/upload", response_model=schemas.PaperOut)
async def upload_pdf(paper_id: int, file: UploadFile = File(...), db: Session = Depends(get_db)):
    paper = crud.get_paper(db, paper_id)
    if not paper:
        raise HTTPException(status_code=404, detail="Paper not found")
    filename = f"paper_{paper_id}_{file.filename}"
    dest = os.path.join(UPLOAD_DIR, filename)
    with open(dest, "wb") as f:
        shutil.copyfileobj(file.file, f)
    paper.pdf_path = dest
    from ..database import SessionLocal
    db.commit()
    db.refresh(paper)
    return crud.paper_to_out(paper)
