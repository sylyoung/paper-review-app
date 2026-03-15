from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from .. import crud, schemas
from ..database import get_db

router = APIRouter(prefix="/api/papers", tags=["notes"])

@router.get("/{paper_id}/notes", response_model=list[schemas.NoteOut])
def list_notes(paper_id: int, db: Session = Depends(get_db)):
    return [crud.note_to_out(n) for n in crud.list_notes(db, paper_id)]

@router.post("/{paper_id}/notes", response_model=schemas.NoteOut, status_code=201)
async def add_note(paper_id: int, data: schemas.NoteCreate, db: Session = Depends(get_db)):
    paper = crud.get_paper(db, paper_id)
    if not paper:
        raise HTTPException(status_code=404, detail="Paper not found")
    note = crud.create_note(db, paper_id, data)
    await crud.notify_paper_event(paper_id, {"type": "note_added", "note_id": note.id})
    return crud.note_to_out(note)
