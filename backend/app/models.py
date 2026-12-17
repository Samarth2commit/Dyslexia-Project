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
    transcript: str = ""
    ordered_blocks: list[str] = Field(default_factory=list)
    input_mode: Literal["voice", "blocks", "mixed"] = "voice"


class FourStepAnswer(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    step_1_definition: str = Field(..., alias="1_definition")
    step_2_diagram_cue: str = Field(..., alias="2_diagram_cue")
    step_3_working_steps: str = Field(..., alias="3_working_steps")
    step_4_conclusion: str = Field(..., alias="4_conclusion")


class ExamEvaluateResponse(BaseModel):
    what_you_got_right: list[str]
    gentle_missing_keywords: list[str]
    four_step_exam_answer: FourStepAnswer
    encouraging_feedback: str
    milestone_unlocked: str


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
