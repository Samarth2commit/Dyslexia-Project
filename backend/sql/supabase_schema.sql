-- Enable pgvector extension for semantic RAG retrieval
create extension if not exists vector;

-- 1. Uploaded Textbooks Registry
create table if not exists textbooks (
  id text primary key,
  subject_name text not null,
  grade text not null default '10th SSC',
  board text not null default 'Maharashtra State Board',
  doc_type text not null default 'textbook', -- 'textbook' | 'pyq_paper'
  total_pages integer not null default 0,
  status text not null default 'uploaded', -- 'uploaded' | 'processing' | 'paused' | 'rate_limit_paused' | 'completed' | 'failed'
  detected_chapters jsonb not null default '[]'::jsonb,
  structure jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Processed Chapters
create table if not exists textbook_chapters (
  id text primary key,
  book_id text not null references textbooks(id) on delete cascade,
  chapter_number integer not null,
  title text not null,
  subtitle text not null default '',
  chapter_json jsonb not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_textbook_chapters_book on textbook_chapters(book_id, chapter_number);

-- 3. Semantic RAG Chunks with pgvector Embeddings
create table if not exists textbook_chunks (
  id text primary key,
  book_id text not null references textbooks(id) on delete cascade,
  chapter_number integer not null default 0,
  topic_title text not null default '',
  page_number integer not null,
  content_hash text not null,
  content text not null,
  embedding vector(768),
  created_at timestamptz not null default now()
);

create index if not exists idx_textbook_chunks_book on textbook_chunks(book_id, chapter_number);
create index if not exists idx_textbook_chunks_hash on textbook_chunks(content_hash);

-- 4. Matched Real PYQs & Textbook Exercises
create table if not exists textbook_pyqs (
  id text primary key,
  book_id text not null references textbooks(id) on delete cascade,
  chapter_id text not null,
  topic_id text not null default '',
  exam_year text not null default 'Textbook Exercise',
  marks integer not null default 2,
  question_type text not null default 'Short Answer',
  question text not null,
  structured_answer jsonb not null default '[]'::jsonb,
  source text not null default 'textbook_exercise', -- 'official_paper' | 'textbook_exercise'
  created_at timestamptz not null default now()
);

create index if not exists idx_textbook_pyqs_book on textbook_pyqs(book_id, chapter_id);

-- RPC function for cosine similarity search on pgvector
create or replace function match_textbook_chunks(
  query_book_id text,
  query_embedding vector(768),
  match_count integer default 5,
  filter_chapter integer default null
)
returns table (
  id text,
  book_id text,
  chapter_number integer,
  topic_title text,
  page_number integer,
  content text,
  similarity float
)
language sql stable
as $$
  select
    c.id,
    c.book_id,
    c.chapter_number,
    c.topic_title,
    c.page_number,
    c.content,
    1 - (c.embedding <=> query_embedding) as similarity
  from textbook_chunks c
  where c.book_id = query_book_id
    and (filter_chapter is null or c.chapter_number = filter_chapter)
    and c.embedding is not null
  order by c.embedding <=> query_embedding
  limit match_count;
$$;

-- 5. Curated & One-Shot YouTube Video Suggestions per Chapter / Topic
create table if not exists chapter_videos (
  id text primary key,
  book_id text not null,
  chapter_number integer not null,
  topic_id text not null default '',
  title text not null,
  channel text not null default '',
  youtube_id text not null,
  duration text not null default '',
  is_one_shot boolean not null default true,
  language text not null default 'English/Hindi',
  created_at timestamptz not null default now()
);

create index if not exists idx_chapter_videos_book on chapter_videos(book_id, chapter_number);

-- 6. Student Study Progress (Topics, Chapters, Quizzes)
create table if not exists student_progress (
  student_id text primary key default 'default',
  completed_topics jsonb not null default '[]'::jsonb,
  completed_chapters jsonb not null default '[]'::jsonb,
  quiz_scores jsonb not null default '{}'::jsonb,
  streak_days integer not null default 1,
  last_active_date text not null default '',
  total_study_minutes integer not null default 0,
  updated_at timestamptz not null default now()
);

-- 7. Calendar Deadlines
create table if not exists calendar_deadlines (
  id text primary key,
  student_id text not null default 'default',
  title text not null,
  subject_id text not null default 'general',
  due_date text not null,
  priority text not null default 'medium',
  completed boolean not null default false,
  notes text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists idx_calendar_deadlines_student on calendar_deadlines(student_id, due_date);

-- 8. Study Planner Tasks
create table if not exists planner_tasks (
  id text primary key,
  student_id text not null default 'default',
  title text not null,
  subject_id text not null default 'general',
  chapter_id text not null default '',
  scheduled_date text not null,
  start_time text not null default '09:00',
  duration_minutes integer not null default 30,
  tag text not null default 'CHAPTER',
  completed boolean not null default false,
  source text not null default 'manual',
  created_at timestamptz not null default now()
);

create index if not exists idx_planner_tasks_student on planner_tasks(student_id, scheduled_date);

-- 9. Focus Studio Sessions
create table if not exists focus_sessions (
  id text primary key,
  student_id text not null default 'default',
  subject_id text not null default 'general',
  chapter_title text not null default '',
  duration_minutes integer not null default 25,
  completed boolean not null default true,
  tree_stage integer not null default 1,
  xp_earned integer not null default 25,
  created_at timestamptz not null default now()
);

create index if not exists idx_focus_sessions_student on focus_sessions(student_id, created_at desc);

-- 10. Well-being Mirror Check-ins
create table if not exists wellbeing_checkins (
  id text primary key,
  student_id text not null default 'default',
  mood text not null,
  energy integer not null default 3,
  stress integer not null default 2,
  note text not null default '',
  ai_advice text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists idx_wellbeing_student on wellbeing_checkins(student_id, created_at desc);

-- 11. Mock Exam Attempts
create table if not exists mock_exam_attempts (
  id text primary key,
  student_id text not null default 'default',
  book_id text not null,
  subject_name text not null,
  exam_mode text not null default 'chapter',
  total_marks integer not null default 0,
  obtained_marks float not null default 0,
  questions jsonb not null default '[]'::jsonb,
  answers jsonb not null default '{}'::jsonb,
  feedback jsonb not null default '{}'::jsonb,
  weak_chapters jsonb not null default '[]'::jsonb,
  duration_seconds integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_mock_exams_student on mock_exam_attempts(student_id, created_at desc);

-- 12. Rescue My Plan History
create table if not exists rescue_plans (
  id text primary key,
  student_id text not null default 'default',
  missed_days integer not null default 1,
  exam_date text not null default '',
  hours_per_day float not null default 2.0,
  focus_subjects jsonb not null default '[]'::jsonb,
  plan_json jsonb not null default '{}'::jsonb,
  applied boolean not null default false,
  created_at timestamptz not null default now()
);

-- 13. Sparky Companion History & Feedback
create table if not exists companion_messages (
  id text primary key,
  student_id text not null default 'default',
  book_id text not null default 'science-1',
  chapter_number integer,
  role text not null,
  content text not null,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists companion_feedback (
  id text primary key,
  message_id text not null,
  rating text not null,
  comment text not null default '',
  created_at timestamptz not null default now()
);

-- 14. Persisted Accessibility & Dyslexia Settings
create table if not exists user_settings (
  student_id text primary key default 'default',
  theme text not null default 'warm',
  dyslexic_mode boolean not null default true,
  dyslexia_font text not null default 'lexend',
  letter_spacing float not null default 0.04,
  line_height float not null default 1.7,
  reading_speed float not null default 0.9,
  tts_voice text not null default 'en-IN-NeerjaNeural',
  sidebar_expanded boolean not null default false,
  updated_at timestamptz not null default now()
);

-- 15. Persistent Study Cache (/adapt & /visuals)
create table if not exists study_cache (
  cache_key text primary key,
  payload jsonb not null,
  updated_at timestamptz not null default now()
);
