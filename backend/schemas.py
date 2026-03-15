from pydantic import BaseModel
from typing import Optional, List
from enum import Enum

class RecommendationEnum(str, Enum):
    strong_reject = "strong reject"
    reject = "reject, not good enough"
    marginally_below = "marginally below the acceptance threshold"
    marginally_above = "marginally above the acceptance threshold"
    accept = "accept, good paper"
    strong_accept = "strong accept, should be highlighted at the conference"

class ReviewerCreate(BaseModel):
    name: str

class ReviewerOut(BaseModel):
    id: int
    name: str
    created_at: str
    model_config = {"from_attributes": True}

class PaperCreate(BaseModel):
    title: str
    authors: Optional[List[str]] = []
    abstract: Optional[str] = ""
    pdf_url: Optional[str] = ""

class PaperUpdate(BaseModel):
    title: Optional[str] = None
    authors: Optional[List[str]] = None
    abstract: Optional[str] = None
    pdf_url: Optional[str] = None

class AggregateStats(BaseModel):
    avg_rating: Optional[float] = None
    avg_correctness: Optional[float] = None
    review_count: int = 0
    recommendation_distribution: dict = {}

class PaperOut(BaseModel):
    id: int
    title: str
    authors: List[str]
    abstract: str
    pdf_url: str
    pdf_path: str
    created_at: str
    updated_at: str
    aggregate: AggregateStats
    model_config = {"from_attributes": True}

class ReviewUpsert(BaseModel):
    reviewer_id: int
    summary_of_paper: Optional[str] = ""
    main_review: Optional[str] = ""
    summary_of_review: Optional[str] = ""
    correctness: Optional[int] = 0
    technical_novelty_and_significance: Optional[int] = 0
    empirical_novelty_and_significance: Optional[int] = 0
    flag_for_ethics_review: Optional[int] = 0
    recommendation: Optional[str] = ""
    rating: Optional[float] = 0
    confidence: Optional[int] = 0
    is_draft: Optional[int] = 1

class ReviewOut(BaseModel):
    id: int
    paper_id: int
    reviewer_id: int
    reviewer_name: Optional[str] = None
    summary_of_paper: str
    main_review: str
    summary_of_review: str
    correctness: int
    technical_novelty_and_significance: int
    empirical_novelty_and_significance: int
    flag_for_ethics_review: int
    recommendation: str
    rating: float
    confidence: int
    is_draft: int
    created_at: str
    updated_at: str
    model_config = {"from_attributes": True}

class NoteCreate(BaseModel):
    reviewer_id: Optional[int] = None
    content: str

class NoteOut(BaseModel):
    id: int
    paper_id: int
    reviewer_id: Optional[int]
    reviewer_name: Optional[str] = None
    content: str
    created_at: str
    model_config = {"from_attributes": True}
