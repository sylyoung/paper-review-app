import json
import asyncio
from datetime import datetime, timezone
from sqlalchemy.orm import Session
from . import models, schemas

# SSE connection registry: paper_id -> list of asyncio.Queue
_listeners: dict[int, list[asyncio.Queue]] = {}

def now_utc():
    return datetime.now(timezone.utc).isoformat()

def get_or_create_reviewer(db: Session, name: str) -> models.Reviewer:
    reviewer = db.query(models.Reviewer).filter(models.Reviewer.name == name).first()
    if not reviewer:
        reviewer = models.Reviewer(name=name)
        db.add(reviewer)
        db.commit()
        db.refresh(reviewer)
    return reviewer

def list_reviewers(db: Session):
    return db.query(models.Reviewer).all()

def compute_aggregate(paper: models.Paper) -> schemas.AggregateStats:
    submitted = [r for r in paper.reviews if r.is_draft == 0]
    if not submitted:
        return schemas.AggregateStats()
    ratings = [r.rating for r in submitted if r.rating and r.rating > 0]
    correctnesses = [r.correctness for r in submitted if r.correctness and r.correctness > 0]
    rec_dist: dict[str, int] = {}
    for r in submitted:
        if r.recommendation:
            rec_dist[r.recommendation] = rec_dist.get(r.recommendation, 0) + 1
    return schemas.AggregateStats(
        avg_rating=sum(ratings) / len(ratings) if ratings else None,
        avg_correctness=sum(correctnesses) / len(correctnesses) if correctnesses else None,
        review_count=len(submitted),
        recommendation_distribution=rec_dist,
    )

def list_papers(db: Session):
    return db.query(models.Paper).order_by(models.Paper.created_at.desc()).all()

def get_paper(db: Session, paper_id: int) -> models.Paper | None:
    return db.query(models.Paper).filter(models.Paper.id == paper_id).first()

def create_paper(db: Session, data: schemas.PaperCreate) -> models.Paper:
    paper = models.Paper(
        title=data.title,
        authors=json.dumps(data.authors or []),
        abstract=data.abstract or "",
        pdf_url=data.pdf_url or "",
    )
    db.add(paper)
    db.commit()
    db.refresh(paper)
    return paper

def update_paper(db: Session, paper: models.Paper, data: schemas.PaperUpdate) -> models.Paper:
    if data.title is not None:
        paper.title = data.title
    if data.authors is not None:
        paper.authors = json.dumps(data.authors)
    if data.abstract is not None:
        paper.abstract = data.abstract
    if data.pdf_url is not None:
        paper.pdf_url = data.pdf_url
    paper.updated_at = now_utc()
    db.commit()
    db.refresh(paper)
    return paper

def delete_paper(db: Session, paper: models.Paper):
    db.delete(paper)
    db.commit()

def paper_to_out(paper: models.Paper) -> schemas.PaperOut:
    try:
        authors = json.loads(paper.authors) if paper.authors else []
    except Exception:
        authors = []
    return schemas.PaperOut(
        id=paper.id,
        title=paper.title,
        authors=authors,
        abstract=paper.abstract or "",
        pdf_url=paper.pdf_url or "",
        pdf_path=paper.pdf_path or "",
        created_at=paper.created_at,
        updated_at=paper.updated_at,
        aggregate=compute_aggregate(paper),
    )

def get_submitted_reviews(db: Session, paper_id: int):
    return (
        db.query(models.Review)
        .filter(models.Review.paper_id == paper_id, models.Review.is_draft == 0)
        .all()
    )

def get_my_review(db: Session, paper_id: int, reviewer_id: int) -> models.Review | None:
    return (
        db.query(models.Review)
        .filter(models.Review.paper_id == paper_id, models.Review.reviewer_id == reviewer_id)
        .first()
    )

def upsert_review(db: Session, paper_id: int, data: schemas.ReviewUpsert) -> models.Review:
    review = get_my_review(db, paper_id, data.reviewer_id)
    if review is None:
        review = models.Review(paper_id=paper_id, reviewer_id=data.reviewer_id)
        db.add(review)
    for field in [
        "summary_of_paper", "main_review", "summary_of_review",
        "correctness", "technical_novelty_and_significance",
        "empirical_novelty_and_significance", "flag_for_ethics_review",
        "recommendation", "rating", "confidence", "is_draft",
    ]:
        val = getattr(data, field)
        if val is not None:
            setattr(review, field, val)
    review.updated_at = now_utc()
    db.commit()
    db.refresh(review)
    return review

def submit_review(db: Session, paper_id: int, reviewer_id: int) -> models.Review | None:
    review = get_my_review(db, paper_id, reviewer_id)
    if review is None:
        return None
    review.is_draft = 0
    review.updated_at = now_utc()
    db.commit()
    db.refresh(review)
    return review

def review_to_out(review: models.Review) -> schemas.ReviewOut:
    return schemas.ReviewOut(
        id=review.id,
        paper_id=review.paper_id,
        reviewer_id=review.reviewer_id,
        reviewer_name=review.reviewer.name if review.reviewer else None,
        summary_of_paper=review.summary_of_paper or "",
        main_review=review.main_review or "",
        summary_of_review=review.summary_of_review or "",
        correctness=review.correctness or 0,
        technical_novelty_and_significance=review.technical_novelty_and_significance or 0,
        empirical_novelty_and_significance=review.empirical_novelty_and_significance or 0,
        flag_for_ethics_review=review.flag_for_ethics_review or 0,
        recommendation=review.recommendation or "",
        rating=review.rating or 0,
        confidence=review.confidence or 0,
        is_draft=review.is_draft,
        created_at=review.created_at,
        updated_at=review.updated_at,
    )

def list_notes(db: Session, paper_id: int):
    return (
        db.query(models.DiscussionNote)
        .filter(models.DiscussionNote.paper_id == paper_id)
        .order_by(models.DiscussionNote.created_at)
        .all()
    )

def create_note(db: Session, paper_id: int, data: schemas.NoteCreate) -> models.DiscussionNote:
    note = models.DiscussionNote(
        paper_id=paper_id,
        reviewer_id=data.reviewer_id,
        content=data.content,
    )
    db.add(note)
    db.commit()
    db.refresh(note)
    return note

def note_to_out(note: models.DiscussionNote) -> schemas.NoteOut:
    return schemas.NoteOut(
        id=note.id,
        paper_id=note.paper_id,
        reviewer_id=note.reviewer_id,
        reviewer_name=note.reviewer.name if note.reviewer else None,
        content=note.content,
        created_at=note.created_at,
    )

async def notify_paper_event(paper_id: int, event: dict):
    queues = _listeners.get(paper_id, [])
    for q in queues:
        await q.put(event)

def add_listener(paper_id: int, q: asyncio.Queue):
    _listeners.setdefault(paper_id, []).append(q)

def remove_listener(paper_id: int, q: asyncio.Queue):
    if paper_id in _listeners:
        try:
            _listeners[paper_id].remove(q)
        except ValueError:
            pass
