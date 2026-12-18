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
