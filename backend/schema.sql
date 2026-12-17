-- Supabase / PostgreSQL Schema for Dyslexia Adaptive Learning Platform
-- Run this in your Supabase SQL Editor to provision tables.

create table if not exists public.students (
  id text primary key,
  display_name text not null,
  preferred_mode text not null default 'balanced',
  visual_affinity double precision not null default 0.5,
  audio_affinity double precision not null default 0.5,
  grace_days integer not null default 2,
  recovery_badges jsonb not null default '[]'::jsonb,
  what_improved jsonb not null default '[]'::jsonb,
  unlocked_badges jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.concepts (
  id text primary key,
  title text not null,
  summary text not null default '',
  visual_diagram_url text not null default '',
  audio_summary_url text not null default '',
  prerequisite_ids jsonb not null default '[]'::jsonb,
  recommended_format text not null default 'balanced',
  chunks jsonb not null default '[]'::jsonb,
  keyword_checks jsonb not null default '[]'::jsonb,
  four_step_template jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.glossary_terms (
  word text primary key,
  display_label text not null,
  simple_meaning text not null,
  visual_url text not null default '',
  audio_url text not null default '',
  pronunciation_hint text not null default '',
  concept_id text references public.concepts(id) on delete set null
);

create table if not exists public.student_signals (
  id uuid primary key default gen_random_uuid(),
  student_id text not null references public.students(id) on delete cascade,
  concept_id text not null references public.concepts(id) on delete cascade,
  signal_type text not null,
  word text,
  dwell_ms integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.mastery_states (
  student_id text not null references public.students(id) on delete cascade,
  concept_id text not null references public.concepts(id) on delete cascade,
  status text not null default 'exploring',
  confidence_score double precision not null default 0.2,
  signal_count integer not null default 0,
  visual_affinity double precision not null default 0.5,
  audio_affinity double precision not null default 0.5,
  recommended_format text not null default 'balanced',
  updated_at timestamptz not null default now(),
  primary key (student_id, concept_id)
);

create table if not exists public.exam_attempts (
  id uuid primary key default gen_random_uuid(),
  student_id text not null references public.students(id) on delete cascade,
  concept_id text not null references public.concepts(id) on delete cascade,
  input_mode text not null default 'voice',
  transcript text not null default '',
  ordered_blocks jsonb not null default '[]'::jsonb,
  evaluation jsonb not null default '{}'::jsonb,
  milestone_unlocked text not null default '',
  created_at timestamptz not null default now()
);

-- Idempotent column migrations for existing Supabase tables
alter table public.concepts add column if not exists visual_source text not null default 'mermaid_fallback';
alter table public.concepts add column if not exists mermaid_code text not null default '';
alter table public.concepts add column if not exists animation_steps jsonb not null default '[]'::jsonb;
alter table public.concepts add column if not exists visual_slides jsonb not null default '[]'::jsonb;
alter table public.concepts add column if not exists related_videos jsonb not null default '[]'::jsonb;
alter table public.concepts add column if not exists subject text not null default 'General';
alter table public.concepts add column if not exists unit text not null default 'Core Unit';
alter table public.mastery_states add column if not exists visual_affinity double precision not null default 0.5;
alter table public.mastery_states add column if not exists audio_affinity double precision not null default 0.5;
alter table public.mastery_states add column if not exists text_affinity double precision not null default 0.5;

-- Onboarding & Student Profile Extensions
alter table public.students add column if not exists board_class text not null default 'Maharashtra State Board Class 10 SSC';
alter table public.students add column if not exists exam_dates jsonb not null default '[]'::jsonb;
alter table public.students add column if not exists learning_style text not null default 'visual';
alter table public.students add column if not exists daily_goal_minutes integer not null default 30;
alter table public.students add column if not exists onboarding_completed boolean not null default false;
alter table public.students add column if not exists current_mood text not null default 'good';
alter table public.students add column if not exists active_streak integer not null default 3;
alter table public.students add column if not exists streak_freezes integer not null default 1;
alter table public.students add column if not exists total_learning_minutes integer not null default 145;
alter table public.students add column if not exists text_affinity double precision not null default 0.5;

-- Glossary term enrichment
alter table public.glossary_terms add column if not exists learn_more_url text not null default '';
alter table public.glossary_terms add column if not exists interactive_model_id text not null default '';

-- Structured Syllabus (Subject -> Unit -> Topic with Prerequisites)
create table if not exists public.syllabi (
  id uuid primary key default gen_random_uuid(),
  student_id text not null references public.students(id) on delete cascade,
  board_name text not null,
  subjects jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now(),
  unique (student_id)
);

-- Calendar & AI Rescue Plan entries
create table if not exists public.calendar_plans (
  id uuid primary key default gen_random_uuid(),
  student_id text not null references public.students(id) on delete cascade,
  plan_date date not null,
  topic_id text not null,
  topic_title text not null,
  subject text not null default 'General',
  duration_minutes integer not null default 25,
  mode text not null default 'standard', -- 'standard' | 'fast_track'
  completed boolean not null default false,
  is_exam_day boolean not null default false,
  flashcards jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

-- Persistent Excalidraw-style Focus Space Notes
create table if not exists public.focus_notes (
  id text primary key,
  student_id text not null references public.students(id) on delete cascade,
  title text not null default 'Study Note',
  description text not null default '',
  color text not null default '#FDE68A',
  linked_topic text not null default '',
  completed boolean not null default false,
  x double precision not null default 24,
  y double precision not null default 24,
  width double precision not null default 260,
  height double precision not null default 190,
  updated_at timestamptz not null default now()
);

-- Wellbeing check-in logs
create table if not exists public.wellbeing_logs (
  id uuid primary key default gen_random_uuid(),
  student_id text not null references public.students(id) on delete cascade,
  mood text not null,
  energy_level integer not null default 3,
  adaptation_applied text not null default '',
  created_at timestamptz not null default now()
);

-- Study sessions for GitHub-style streak heatmap & total learning hours
create table if not exists public.study_sessions (
  id uuid primary key default gen_random_uuid(),
  student_id text not null references public.students(id) on delete cascade,
  study_date date not null default current_date,
  minutes integer not null default 15,
  modality text not null default 'visual',
  topic_id text not null default '',
  created_at timestamptz not null default now()
);
