from __future__ import annotations

import gc
import logging
from pathlib import Path
from typing import Any

from app.config import settings
from app.services.chunker import chunk_pages
from app.services.pdf_parser import extract_pdf_pages
from app.services.pyq_and_videos import get_pyqs_for_book, get_videos_for_chapter
from app.services.storage import load_book_record, save_book_record, upsert_chapter_in_book
from app.services.supabase_client import get_supabase_client
from app.services.vector_store import index_chunks

logger = logging.getLogger(__name__)

ACCENT_PALETTE = [
    ("#DCEEFB", "#74B4E6"),
    ("#D6F3EE", "#74C9BC"),
    ("#F7DFEA", "#F39BC1"),
    ("#F5ECD7", "#EBC46A"),
    ("#FBE4D8", "#F09D75"),
    ("#EAE4FA", "#9E8AE8"),
]

CORE_SSC_BOOKS: list[dict[str, Any]] = [
    {
        "book_id": "science-1",
        "filename": "C10EEscience1.pdf",
        "subject_name": "Science and Technology Part 1",
        "grade": "10th SSC",
        "board": "Maharashtra State Board",
        "chapters": [
            (1, "Gravitation", "Forces, Kepler's laws, Newton's law, free fall & escape velocity"),
            (2, "Periodic Classification of Elements", "Dobereiner, Newlands, Mendeleev & Modern Periodic Trends"),
            (3, "Chemical Reactions and Equations", "Balancing equations, reaction types, rates, redox & corrosion"),
            (4, "Effects of Electric Current", "Joule's heating, solenoid, electric motor, Faraday's induction & AC/DC"),
            (5, "Heat", "Latent heat, regelation, anomalous water (4°C), humidity & calorimetry"),
            (6, "Refraction of Light", "Snell's law, refractive index, mirage, dispersion & total internal reflection"),
            (7, "Lenses", "Convex/concave ray diagrams, lens formula, power & eye defects"),
            (8, "Metallurgy", "Metals, reactivity series, ionic compounds & ore concentration"),
            (9, "Carbon Compounds", "Covalent bonding, hydrocarbons, functional groups, IUPAC & polymers"),
            (10, "Space Missions", "Artificial satellites, LEO/MEO/HEO orbits, PSLV/GSLV & ISRO"),
        ],
    },
    {
        "book_id": "science-2",
        "filename": "C10EEscience2.pdf",
        "subject_name": "Science and Technology Part 2",
        "grade": "10th SSC",
        "board": "Maharashtra State Board",
        "chapters": [
            (1, "Heredity and Evolution", "Transcription, translation, Darwin's theory & human evolution"),
            (2, "Life Processes in Living Organisms Part - 1", "Aerobic/anaerobic respiration, glycolysis, Krebs cycle & mitosis/meiosis"),
            (3, "Life Processes in Living Organisms Part - 2", "Asexual/sexual reproduction, pollination, human reproductive system"),
            (4, "Environmental Management", "Ecosystems, biodiversity conservation, sacred groves & environmental laws"),
            (5, "Towards Green Energy", "Thermal, nuclear, hydroelectric, wind & solar power generation"),
            (6, "Animal Classification", "Non-chordates to chordates, symmetry, coelom & phylum characteristics"),
            (7, "Introduction to Microbiology", "Applied microbiology, probiotics, biofuels & microbial enzymes"),
            (8, "Cell Biology and Biotechnology", "Stem cells, cloning, GM crops, DNA fingerprinting & green revolution"),
            (9, "Social Health", "Mental stress, cyber addiction, tobacco/alcohol hazards & stress management"),
            (10, "Disaster Management", "Types of disasters, pre/post disaster management & first aid"),
        ],
    },
    {
        "book_id": "algebra",
        "filename": "C10EEganit1.pdf",
        "subject_name": "Algebra (Mathematics Part 1)",
        "grade": "10th SSC",
        "board": "Maharashtra State Board",
        "chapters": [
            (1, "Linear Equations in Two Variables", "Simultaneous equations, graphical method, Cramer's rule & word problems"),
            (2, "Quadratic Equations", "Factorization, completing square, formula method, discriminant & Vieta's relations"),
            (3, "Arithmetic Progression", "nth term, sum of n terms, common difference & AP applications"),
            (4, "Financial Planning", "GST calculation, CGST/SGST, shares, dividends & mutual funds"),
            (5, "Probability", "Random experiment, sample space, events & classical probability"),
            (6, "Statistics", "Mean (direct, assumed, step-deviation), median, mode, histogram & pie diagram"),
        ],
    },
    {
        "book_id": "geometry",
        "filename": "C10EEganit2.pdf",
        "subject_name": "Geometry (Mathematics Part 2)",
        "grade": "10th SSC",
        "board": "Maharashtra State Board",
        "chapters": [
            (1, "Similarity", "Ratio of areas, BPT, angle bisector theorem & AA/SAS/SSS similarity tests"),
            (2, "Pythagoras Theorem", "Geometric mean, Pythagoras theorem, converse & Apollonius theorem"),
            (3, "Circle", "Tangent theorem, cyclic quadrilateral, inscribed angle & secant-tangent theorem"),
            (4, "Geometric Constructions", "Similar triangles construction & tangents from external point"),
            (5, "Co-ordinate Geometry", "Distance formula, section formula, midpoint formula & slope of a line"),
            (6, "Trigonometry", "Trigonometric identities, complementary angles & heights and distances"),
            (7, "Mensuration", "Surface area and volume of frustum, cone, sphere, cylinder & sector area"),
        ],
    },
    {
        "book_id": "geography",
        "filename": "C10EEbhugol.pdf",
        "subject_name": "Geography",
        "grade": "10th SSC",
        "board": "Maharashtra State Board",
        "chapters": [
            (1, "Field Visit", "Planning, questionnaire, safety precautions & geographical report writing"),
            (2, "Location and Extent", "India & Brazil latitudes, longitudes, neighbours & historical background"),
            (3, "Physiography and Drainage", "Himalayas, Plains, Peninsula, Amazon & Ganga-Brahmaputra basins"),
            (4, "Climate", "Monsoon in India, equatorial/tropical climate of Brazil & rainfall graphs"),
            (5, "Natural Vegetation and Wildlife", "Evergreen, deciduous, thorny forests & endemic wildlife of India & Brazil"),
            (6, "Population", "Density, sex ratio, age pyramid, literacy & urbanization comparison"),
            (7, "Human Settlements", "Nucleated vs dispersed settlements & urbanization patterns"),
            (8, "Economy and Occupations", "Primary, secondary, tertiary sectors, GDP & Indo-Brazil trade"),
            (9, "Tourism, Transport and Communication", "Roadways, railways, waterways, eco-tourism & IST vs BRT time zones"),
        ],
    },
    {
        "book_id": "english",
        "filename": "C10EEkumarbharti.pdf",
        "subject_name": "English (English Kumarbharati)",
        "grade": "10th SSC",
        "board": "Maharashtra State Board",
        "chapters": [
            (1, "Unit 1: Inspiring Minds & Poetry", "Where the Mind is Without Fear, The Thief's Story, On Wings of Courage, Joan of Arc"),
            (2, "Unit 2: Wisdom & Leadership", "Animals, Three Questions, Connecting the Dots, Let's March, Science & Spirituality"),
            (3, "Unit 3: Courage & Achievement", "Night of the Scorpion, Stephen Hawking, The Will to Win, Mary Kom, The Concert"),
            (4, "Unit 4: Beauty & Humanity", "A Thing of Beauty, The Luncheon, World Heritage, The Gift of the Magi"),
        ],
    },
]


def _build_topics_from_pages(
    book_id: str,
    chap_num: int,
    chap_title: str,
    chap_sub: str,
    pages: list[Any],
    start_page: int,
    end_page: int,
) -> list[dict[str, Any]]:
    """Split a chapter's PDF pages into 3-4 dyslexia-friendly adaptive study topics."""
    chap_pages = [p for p in pages if start_page <= p.page_number <= end_page]
    if not chap_pages:
        chap_pages = pages[:2]

    num_topics = min(4, max(2, len(chap_pages) // 3 or 2))
    chunk_size = max(1, len(chap_pages) // num_topics)
    topics: list[dict[str, Any]] = []

    sub_parts = [s.strip() for s in chap_sub.split(",") if s.strip()]
    for idx in range(num_topics):
        slice_pages = chap_pages[idx * chunk_size : (idx + 1) * chunk_size if idx < num_topics - 1 else len(chap_pages)]
        if not slice_pages:
            continue
        p_start = slice_pages[0].page_number
        p_end = slice_pages[-1].page_number
        raw_text = " ".join((p.text or "").strip() for p in slice_pages)
        # Clean whitespace and split into concise readable sentences
        sentences = [s.strip() for s in raw_text.replace("\n", " ").split(".") if len(s.strip()) > 25]
        excerpt_1 = ". ".join(sentences[:3]) + "." if sentences else f"Core concepts of {chap_title} (Textbook Pages {p_start}–{p_end})."
        excerpt_2 = ". ".join(sentences[3:6]) + "." if len(sentences) > 3 else f"Review the key definitions, examples, and board-exam points from pages {p_start}–{p_end}."

        topic_label = sub_parts[idx] if idx < len(sub_parts) else f"{chap_title} — Part {idx + 1}"
        topic_id = f"{book_id}-ch{chap_num}-t{idx + 1}"
        topics.append(
            {
                "id": topic_id,
                "number": f"{chap_num}.{idx + 1}",
                "title": topic_label[:90],
                "page_range": f"pp. {p_start}–{p_end}",
                "read_minutes": max(4, min(10, len(slice_pages) * 2)),
                "summary": excerpt_1[:220],
                "blocks": [
                    {
                        "id": f"{topic_id}-b1",
                        "heading": f"Key Concept (Textbook pp. {p_start}–{p_end})",
                        "text": excerpt_1[:650],
                        "analogy": f"Think of {topic_label} step-by-step: focus on the main rule first, then connect it to a real-life example.",
                        "derivation_steps": [],
                    },
                    {
                        "id": f"{topic_id}-b2",
                        "heading": "Important Details & Exam Focus",
                        "text": excerpt_2[:650],
                        "analogy": "Highlight keywords and practice writing answers in 2–3 crisp bullet points for SSC Board full marks.",
                        "derivation_steps": [],
                    },
                ],
                "diagrams": [
                    {
                        "figure_code": f"Fig {chap_num}.{idx + 1}",
                        "caption": f"{topic_label} — Visual Concept Map",
                        "description": f"Textbook reference from pages {p_start}–{p_end} of {chap_title}.",
                        "labels": ["Core Principle", "Board Exam Formula / Rule", "Real-World Example"],
                    }
                ],
                "solved_examples": [],
            }
        )
    return topics


def seed_single_book(spec: dict[str, Any], force: bool = False) -> bool:
    """Index one PDF from backend/data/books/ into vector store + structured book JSON."""
    book_id = spec["book_id"]
    if not force and load_book_record(book_id) is not None:
        return False

    pdf_path: Path = settings.BOOKS_DIR / spec["filename"]
    if not pdf_path.exists():
        logger.warning("Core SSC PDF not found: %s", pdf_path)
        return False

    pages = extract_pdf_pages(pdf_path)
    total_pages = len(pages) or 1
    chapters_spec: list[tuple[int, str, str]] = spec["chapters"]
    pages_per_chap = max(1, total_pages // max(1, len(chapters_spec)))

    detected_chapters: list[dict[str, Any]] = []
    structured_chapters: list[dict[str, Any]] = []
    all_pyqs = get_pyqs_for_book(book_id)

    for idx, (chap_num, chap_title, chap_sub) in enumerate(chapters_spec):
        start_p = idx * pages_per_chap + 1
        end_p = (idx + 1) * pages_per_chap if idx < len(chapters_spec) - 1 else total_pages
        start_p = min(start_p, total_pages)
        end_p = max(start_p, min(end_p, total_pages))

        detected_chapters.append(
            {
                "chapter_number": chap_num,
                "title": chap_title,
                "start_page": start_p,
                "end_page": end_p,
            }
        )

        accent_bg, accent_fill = ACCENT_PALETTE[idx % len(ACCENT_PALETTE)]
        topics = _build_topics_from_pages(
            book_id, chap_num, chap_title, chap_sub, pages, start_p, end_p
        )
        chap_pyqs = [q for q in all_pyqs if q.get("chapter_number") == chap_num]
        videos = get_videos_for_chapter(book_id, chap_num, chap_title)

        structured_chapters.append(
            {
                "id": f"{book_id}-ch{chap_num}",
                "number": chap_num,
                "title": chap_title,
                "subtitle": chap_sub,
                "page_range": f"pp. {start_p}–{end_p}",
                "accent_bg": accent_bg,
                "accent_fill": accent_fill,
                "topics": topics,
                "glossary": [
                    {
                        "key": chap_title.lower().split()[0],
                        "word": chap_title,
                        "phonetic": chap_title,
                        "plain_meaning": chap_sub,
                        "textbook_definition": chap_sub,
                        "mental_picture": f"Core chapter {chap_num} of {spec['subject_name']}.",
                    }
                ],
                "formulas": [],
                "exercises": [],
                "pyqs": chap_pyqs,
                "videos": videos,
                "lmr": [
                    f"Chapter {chap_num}: {chap_title}",
                    f"Key focus areas: {chap_sub}",
                    f"Textbook pages: {start_p}–{end_p}",
                ],
                "audio_summary": f"Chapter {chap_num}, {chap_title}, covers {chap_sub}.",
                "quiz": [
                    {
                        "id": f"q-{book_id}-{chap_num}-1",
                        "topic_id": topics[0]["id"] if topics else f"{book_id}-ch{chap_num}-t1",
                        "question": f"Which of the following is a primary focus of '{chap_title}'?",
                        "options": [
                            chap_sub.split(",")[0].strip(),
                            "Unrelated historical dates",
                            "Organic polymer nomenclature only",
                            "None of the above",
                        ],
                        "correct_index": 0,
                        "explanation": f"'{chap_title}' focuses on {chap_sub}.",
                        "tricky_words": [],
                    }
                ],
            }
        )

    # Index chunks for Sparky AI RAG (0 Gemini API quota)
    from app.schemas import DetectedChapter

    chap_infos = [
        DetectedChapter(
            chapter_number=d["chapter_number"],
            title=d["title"],
            start_page=d["start_page"],
            end_page=d["end_page"],
        )
        for d in detected_chapters
    ]
    chunks = chunk_pages(book_id, pages, chap_infos)
    index_chunks(book_id, chunks)

    record = {
        "book_id": book_id,
        "subject_name": spec["subject_name"],
        "grade": spec["grade"],
        "board": spec["board"],
        "doc_type": "textbook",
        "total_pages": total_pages,
        "status": "completed",
        "detected_chapters": detected_chapters,
        "chapters": structured_chapters,
    }
    save_book_record(record)
    client = get_supabase_client()
    if client is not None:
        chap_rows = [
            {
                "id": f"{book_id}-ch{c['number']}",
                "book_id": book_id,
                "chapter_number": c["number"],
                "title": c["title"],
                "subtitle": c.get("subtitle", ""),
                "chapter_json": c,
            }
            for c in structured_chapters
        ]
        try:
            client.table("textbook_chapters").upsert(chap_rows, on_conflict="id").execute()
        except Exception as exc:
            logger.warning("Failed to upsert textbook_chapters for %s: %s", book_id, exc)
    logger.info("Seeded core book %s (%d pages, %d chunks)", book_id, total_pages, len(chunks))
    return True


def seed_all_core_books(force: bool = False) -> dict[str, Any]:
    """Seed any missing core SSC books from backend/data/books/."""
    seeded: list[str] = []
    skipped: list[str] = []
    for spec in CORE_SSC_BOOKS:
        if seed_single_book(spec, force=force):
            seeded.append(spec["book_id"])
        else:
            skipped.append(spec["book_id"])
        gc.collect()
    return {"seeded": seeded, "skipped": skipped}
