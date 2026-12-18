from __future__ import annotations

from typing import Literal, Optional
from pydantic import BaseModel, Field


class DetectedChapter(BaseModel):
    chapter_number: int
    title: str
    start_page: int
    end_page: int


class TextbookCalloutSchema(BaseModel):
    type: Literal[
        "Try this",
        "Use your brain power!",
        "Do you know?",
        "Always remember",
        "Can you recall?",
    ]
    title: str
    body: str


class TextbookTableSchema(BaseModel):
    caption: str
    headers: list[str] = Field(default_factory=list)
    rows: list[list[str]] = Field(default_factory=list)


class TrickyWordSchema(BaseModel):
    key: str
    word: str
    phonetic: str
    plain_meaning: str
    textbook_definition: str = ""
    mental_picture: str
    pronunciation_hint: str = ""
    everyday_analogy: str = ""


class AdaptiveBlockSchema(BaseModel):
    id: str
    heading: Optional[str] = None
    text: str
    analogy: str
    derivation_steps: list[str] = Field(default_factory=list)
    callout: Optional[TextbookCalloutSchema] = None
    table: Optional[TextbookTableSchema] = None


class MarkingBreakdownSchema(BaseModel):
    given: str = "½ Mark"
    formula: str = "½ Mark"
    substitution: str = "1 Mark"
    final_answer: str = "1 Mark"


class SolvedExampleSchema(BaseModel):
    id: str
    title: str
    problem: str
    given: list[str] = Field(default_factory=list)
    formula: str
    steps: list[str] = Field(default_factory=list)
    answer: str
    marking_breakdown: MarkingBreakdownSchema = Field(
        default_factory=MarkingBreakdownSchema
    )


class DiagramPromptSchema(BaseModel):
    figure_code: str
    caption: str
    description: str
    labels: list[str] = Field(default_factory=list)


class FormulaSchema(BaseModel):
    name: str
    formula: str
    si_unit: str
    cgs_unit: str = ""
    symbols: str
    when_to_use: str = ""


class StructuredPointSchema(BaseModel):
    point: str
    mark_allocation: str


class PyqOrExerciseSchema(BaseModel):
    id: str
    chapter_id: str
    topic_id: str = ""
    exam_year: str = "Textbook Exercise"
    marks: Literal[1, 2, 3, 5] = 2
    question_type: Literal[
        "MCQ",
        "Scientific Reason",
        "Numerical",
        "Diagram",
        "Long Answer",
        "Distinguish Between",
    ] = "Scientific Reason"
    question: str
    structured_answer: list[StructuredPointSchema] = Field(default_factory=list)
    source: Literal["official_paper", "textbook_exercise"] = "textbook_exercise"


class QuizQuestionSchema(BaseModel):
    id: str
    topic_id: str
    question: str
    options: list[str]
    correct_index: int
    explanation: str
    tricky_words: list[str] = Field(default_factory=list)


class TopicSchema(BaseModel):
    id: str
    number: str
    title: str
    page_range: str = ""
    read_minutes: int = 5
    summary: str
    blocks: list[AdaptiveBlockSchema] = Field(default_factory=list)
    diagrams: list[DiagramPromptSchema] = Field(default_factory=list)
    solved_examples: list[SolvedExampleSchema] = Field(default_factory=list)


class ChapterSchema(BaseModel):
    id: str
    number: int
    title: str
    subtitle: str = ""
    page_range: str = ""
    accent_bg: str = "#DCEEFB"
    accent_fill: str = "#74B4E6"
    topics: list[TopicSchema] = Field(default_factory=list)
    glossary: list[TrickyWordSchema] = Field(default_factory=list)
    formulas: list[FormulaSchema] = Field(default_factory=list)
    exercises: list[PyqOrExerciseSchema] = Field(default_factory=list)
    pyqs: list[PyqOrExerciseSchema] = Field(default_factory=list)
    lmr: list[str] = Field(default_factory=list)
    audio_summary: str = ""
    quiz: list[QuizQuestionSchema] = Field(default_factory=list)


class UploadResponse(BaseModel):
    book_id: str
    subject_name: str
    grade: str
    board: str
    doc_type: str
    total_pages: int
    detected_chapters: list[DetectedChapter]
    status: str


class ProcessRequest(BaseModel):
    chapter_numbers: Optional[list[int]] = None
    mode: Literal["full", "single_chapter"] = "single_chapter"
    delay_seconds: Optional[float] = None
    resume: bool = True


class JobStatusResponse(BaseModel):
    book_id: str
    status: Literal[
        "uploaded",
        "processing",
        "paused",
        "rate_limit_paused",
        "completed",
        "failed",
    ]
    current_chapter: int = 0
    current_page: int = 0
    total_pages: int = 0
    percent_complete: float = 0.0
    processed_chapters: list[int] = Field(default_factory=list)
    extracted_topics_count: int = 0
    formulas_count: int = 0
    glossary_count: int = 0
    rate_limit_paused: bool = False
    last_error: Optional[str] = None


class AskRequest(BaseModel):
    question: str
    chapter_id: Optional[str] = None
    dyslexia_friendly: bool = True


class CitationChunk(BaseModel):
    page_number: int
    chapter_number: int
    topic_title: str
    excerpt: str
    similarity: float


class AskResponse(BaseModel):
    answer: str
    citations: list[CitationChunk] = Field(default_factory=list)
    grounded: bool = True


class BookSummaryItem(BaseModel):
    book_id: str
    subject_name: str
    grade: str
    board: str
    doc_type: str
    total_pages: int
    status: str
    chapters_count: int
    topics_count: int
    formulas_count: int
    glossary_count: int
    detected_chapters: list[DetectedChapter] = Field(default_factory=list)
