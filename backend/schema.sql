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
alter table public.mastery_states add column if not exists visual_affinity double precision not null default 0.5;
alter table public.mastery_states add column if not exists audio_affinity double precision not null default 0.5;
