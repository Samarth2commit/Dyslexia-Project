from typing import Literal
from pydantic import BaseModel, ConfigDict, Field


RecommendedFormat = Literal["visual_first", "audio_first", "balanced"]
MasteryStatus = Literal["exploring", "connecting", "exam_ready"]


class ConceptChunk(BaseModel):
    id: str
    text: str
    audio_cue: str = ""


class VisualSlide(BaseModel):
    step: int
    title: str
    caption: str
    analogy: str
    image_url: str


class RelatedVideo(BaseModel):
    title: str
    channel: str
    url: str
    embed_url: str
    duration: str


class AnimationStep(BaseModel):
    step: int
    node_id: str
    title: str
    caption: str
    analogy: str


class OnlineVisualReference(BaseModel):
    title: str
    source: str
    url: str
    preview_image_url: str = ""
    is_fallback: bool = True


class ConceptResponse(BaseModel):
    id: str
    title: str
    subject: str = "General"
    unit: str = "Core Unit"
    summary: str
    visual_diagram_url: str
    audio_summary_url: str
    prerequisite_ids: list[str] = Field(default_factory=list)
    recommended_format: RecommendedFormat = "balanced"
    auto_animate_diagram: bool = False
    visual_source: Literal["online_image", "mermaid_fallback"] = "mermaid_fallback"
    mermaid_code: str = ""
    animation_steps: list[AnimationStep] = Field(default_factory=list)
    online_visual_reference: OnlineVisualReference | None = None
    chunks: list[ConceptChunk]
    visual_slides: list[VisualSlide] = Field(default_factory=list)
    related_videos: list[RelatedVideo] = Field(default_factory=list)


class GlossaryTermResponse(BaseModel):
    word: str
    display_label: str
    simple_meaning: str
    visual_url: str
    audio_url: str = ""
    pronunciation_hint: str = ""
    learn_more_url: str = ""
    interactive_model_id: str = ""
    concept_id: str | None = None
    is_fallback: bool = False


class SignalCreate(BaseModel):
    student_id: str = "demo-visual"
    concept_id: str
    signal_type: str = Field(
        ...,
        description="e.g. word_hover, word_tap, audio_play, checkpoint_retry, visual_focus, chunk_complete",
    )
    word: str | None = None
    dwell_ms: int = Field(default=0, ge=0)


class MasteryStateSummary(BaseModel):
    student_id: str
    concept_id: str
    status: MasteryStatus
    confidence_score: float
    signal_count: int
    visual_affinity: float
    audio_affinity: float


class SignalResponse(BaseModel):
    ok: bool = True
    updated_mastery: MasteryStateSummary
    recommended_next_format: RecommendedFormat


class GraphNode(BaseModel):
    id: str
    title: str
    mastery_status: MasteryStatus
    confidence_score: float
    recommended_format: RecommendedFormat
    signal_count: int
    prerequisite_ids: list[str] = Field(default_factory=list)


class GraphEdge(BaseModel):
    source: str
    target: str
    relation: str = "prerequisite"


class GrowthMilestones(BaseModel):
    grace_days: int
    recovery_badges: list[str] = Field(default_factory=list)
    what_improved: list[str] = Field(default_factory=list)
    unlocked_badges: list[str] = Field(default_factory=list)


class QuietCoStudySummary(BaseModel):
    active_peers_nearby: int
    shared_calm_minutes_today: int
    session_mode: str = "quiet_presence"
    gentle_note: str


class UnderstandingGraphResponse(BaseModel):
    student_id: str
    preferred_mode: str
    nodes: list[GraphNode]
    edges: list[GraphEdge]
    personal_growth_milestones: GrowthMilestones
    quiet_co_study_summary: QuietCoStudySummary


class ExamEvaluateRequest(BaseModel):
    student_id: str = "demo-visual"
    concept_id: str
    concept_title: str = ""
    concept_summary: str = ""
    transcript: str = ""
    ordered_blocks: list[str] = Field(default_factory=list)
    input_mode: Literal["voice", "blocks", "mixed"] = "voice"
    modality_used: Literal["visual", "audio", "text"] = "text"


class PrerequisiteLink(BaseModel):
    concept_id: str
    title: str
    reason: str = ""


class FourStepAnswer(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    step_1_definition: str = Field(..., alias="1_definition")
    step_2_diagram_cue: str = Field(..., alias="2_diagram_cue")
    step_3_working_steps: str = Field(..., alias="3_working_steps")
    step_4_conclusion: str = Field(..., alias="4_conclusion")


class ExamEvaluateResponse(BaseModel):
    verdict: Literal["Correct", "Partially Correct", "Needs Review"] = "Needs Review"
    what_you_got_right: list[str]
    what_was_wrong_or_missing: list[str] = Field(default_factory=list)
    gentle_missing_keywords: list[str]
    prerequisite_concepts_to_relearn: list[PrerequisiteLink] = Field(default_factory=list)
    four_step_exam_answer: FourStepAnswer
    encouraging_feedback: str
    milestone_unlocked: str
    modality_used: Literal["visual", "audio", "text"] = "text"


class HealthResponse(BaseModel):
    status: str
    db_mode: Literal["supabase", "in_memory_fallback"]
    llm_mode: Literal["configured", "deterministic_fallback"]
    timestamp: str


class TTSRequest(BaseModel):
    text: str = ""
    concept_id: str | None = None
    word: str | None = None
    rate: float = Field(default=0.9, ge=0.5, le=1.5)


class TTSResponse(BaseModel):
    ok: bool = True
    clean_text: str
    segments: list[str] = Field(default_factory=list)
    speech_rate: float = 0.9
    pronunciation_hint: str = ""
    audio_url: str = ""
    tts_mode: str = "browser_speech_synthesis_fallback"


# --- Platform Extensions: Onboarding, Syllabus, Calendar/Rescue, Wellbeing, Notes, Gamification ---


class ExamDateItem(BaseModel):
    subject: str
    date: str  # YYYY-MM-DD


class OnboardingPayload(BaseModel):
    student_id: str = "demo-visual"
    display_name: str = ""
    board_class: str = "Maharashtra State Board Class 10 SSC"
    preset: Literal["maharashtra_ssc_10", "custom"] = "maharashtra_ssc_10"
    custom_topics: list[str] = Field(default_factory=list)
    exam_dates: list[ExamDateItem] = Field(default_factory=list)
    learning_style: Literal["visual", "audio", "text"] = "visual"
    daily_goal_minutes: int = Field(default=30, ge=10, le=180)


class NotesIngestRequest(BaseModel):
    student_id: str = "demo-visual"
    title: str = "My Study Notes"
    notes_text: str


class FlashcardItem(BaseModel):
    front: str
    back: str


class CalendarPlanItem(BaseModel):
    id: str
    plan_date: str
    topic_id: str
    topic_title: str
    subject: str = "General"
    duration_minutes: int = 25
    mode: Literal["standard", "fast_track"] = "standard"
    completed: bool = False
    is_exam_day: bool = False
    flashcards: list[FlashcardItem] = Field(default_factory=list)


class RescuePlanRequest(BaseModel):
    exam_date: str | None = None
    remaining_topics: list[str] = Field(default_factory=list)
    hours_available_per_day: float = 1.5


class RescuePlanResponse(BaseModel):
    ok: bool = True
    message: str
    fast_track_count: int
    grace_day_activated: bool = True
    updated_plans: list[CalendarPlanItem]


class WellbeingCheckInRequest(BaseModel):
    mood: Literal["rough", "low", "okay", "good", "great"]
    energy_level: int = Field(default=3, ge=1, le=5)


class WellbeingCheckInResponse(BaseModel):
    ok: bool = True
    mood: str
    energy_level: int
    adaptation_applied: str
    suggest_breathing: bool = False
    shorter_chunks: bool = False
    calmer_spacing: bool = False


class FocusNoteItem(BaseModel):
    id: str
    student_id: str = "demo-visual"
    title: str = "Study Note"
    description: str = ""
    color: str = "#FDE68A"
    linked_topic: str = ""
    completed: bool = False
    x: float = 24
    y: float = 24
    width: float = 260
    height: float = 190


class StudySessionLogRequest(BaseModel):
    minutes: int = Field(default=15, ge=1, le=240)
    modality: Literal["visual", "audio", "text"] = "visual"
    topic_id: str = ""
