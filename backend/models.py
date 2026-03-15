from sqlalchemy import Column, Integer, String, Float, Text, ForeignKey, UniqueConstraint
from sqlalchemy.orm import relationship
from datetime import datetime, timezone
from .database import Base

def now_utc():
    return datetime.now(timezone.utc).isoformat()

class Reviewer(Base):
    __tablename__ = "reviewers"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, nullable=False, index=True)
    created_at = Column(String, default=now_utc)
    reviews = relationship("Review", back_populates="reviewer")
    notes = relationship("DiscussionNote", back_populates="reviewer")

class Paper(Base):
    __tablename__ = "papers"
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False)
    authors = Column(Text, default="[]")  # JSON string
    abstract = Column(Text, default="")
    pdf_url = Column(String, default="")
    pdf_path = Column(String, default="")
    created_at = Column(String, default=now_utc)
    updated_at = Column(String, default=now_utc)
    reviews = relationship("Review", back_populates="paper", cascade="all, delete-orphan")
    notes = relationship("DiscussionNote", back_populates="paper", cascade="all, delete-orphan")

class Review(Base):
    __tablename__ = "reviews"
    __table_args__ = (UniqueConstraint("paper_id", "reviewer_id"),)
    id = Column(Integer, primary_key=True, index=True)
    paper_id = Column(Integer, ForeignKey("papers.id"), nullable=False)
    reviewer_id = Column(Integer, ForeignKey("reviewers.id"), nullable=False)
    summary_of_paper = Column(Text, default="")
    main_review = Column(Text, default="")
    summary_of_review = Column(Text, default="")
    correctness = Column(Integer, default=0)
    technical_novelty_and_significance = Column(Integer, default=0)
    empirical_novelty_and_significance = Column(Integer, default=0)
    flag_for_ethics_review = Column(Integer, default=0)
    recommendation = Column(String, default="")
    rating = Column(Float, default=0)
    confidence = Column(Integer, default=0)
    is_draft = Column(Integer, default=1)
    created_at = Column(String, default=now_utc)
    updated_at = Column(String, default=now_utc)
    paper = relationship("Paper", back_populates="reviews")
    reviewer = relationship("Reviewer", back_populates="reviews")

class DiscussionNote(Base):
    __tablename__ = "discussion_notes"
    id = Column(Integer, primary_key=True, index=True)
    paper_id = Column(Integer, ForeignKey("papers.id"), nullable=False)
    reviewer_id = Column(Integer, ForeignKey("reviewers.id"), nullable=True)
    content = Column(Text, nullable=False)
    created_at = Column(String, default=now_utc)
    paper = relationship("Paper", back_populates="notes")
    reviewer = relationship("Reviewer", back_populates="notes")
