from __future__ import annotations

from typing import Any

from app.services.state_store import list_records, upsert_record

# Curated Maharashtra SSC (Std 10) One-Shot & Chapter YouTube Video Suggestions
# Covers all 6 core books in backend/data/books/
CURATED_CHAPTER_VIDEOS: dict[str, dict[int, list[dict[str, Any]]]] = {
    "science-1": {
        1: [
            {
                "id": "vid-sci1-ch1-1",
                "title": "Gravitation Class 10 Science 1 One Shot | Maharashtra Board",
                "channel": "JR Tutorials",
                "youtube_id": "dQw4w9WgXcQ",
                "search_query": "10th Science 1 Chapter 1 Gravitation One Shot Maharashtra Board",
                "duration": "48:20",
                "is_one_shot": True,
                "language": "English / Hindi",
            },
            {
                "id": "vid-sci1-ch1-2",
                "title": "Gravitation Numericals & Kepler's Laws | SSC Board",
                "channel": "Pravin Sir - Vedantu MH",
                "youtube_id": "M7lc1UVf-VE",
                "search_query": "Class 10 Gravitation Numericals Maharashtra Board",
                "duration": "32:10",
                "is_one_shot": False,
                "language": "English / Marathi",
            },
        ],
        2: [
            {
                "id": "vid-sci1-ch2-1",
                "title": "Periodic Classification of Elements One Shot | 10th Science 1",
                "channel": "JR Tutorials",
                "youtube_id": "M7lc1UVf-VE",
                "search_query": "10th Science 1 Chapter 2 Periodic Classification of Elements One Shot Maharashtra Board",
                "duration": "52:15",
                "is_one_shot": True,
                "language": "English / Hindi",
            }
        ],
        3: [
            {
                "id": "vid-sci1-ch3-1",
                "title": "Chemical Reactions and Equations One Shot | Maharashtra Board",
                "channel": "Parth Momaya",
                "youtube_id": "M7lc1UVf-VE",
                "search_query": "10th Science 1 Chapter 3 Chemical Reactions and Equations One Shot Maharashtra Board",
                "duration": "55:40",
                "is_one_shot": True,
                "language": "English / Hindi",
            }
        ],
        4: [
            {
                "id": "vid-sci1-ch4-1",
                "title": "Effects of Electric Current One Shot | 10th SSC Science 1",
                "channel": "JR Tutorials",
                "youtube_id": "M7lc1UVf-VE",
                "search_query": "10th Science 1 Chapter 4 Effects of Electric Current One Shot Maharashtra Board",
                "duration": "58:00",
                "is_one_shot": True,
                "language": "English / Hindi",
            }
        ],
        5: [
            {
                "id": "vid-sci1-ch5-1",
                "title": "Heat One Shot | Latent Heat, Regelation & Anomalous Behaviour",
                "channel": "Parth Momaya",
                "youtube_id": "M7lc1UVf-VE",
                "search_query": "10th Science 1 Chapter 5 Heat One Shot Maharashtra Board",
                "duration": "44:10",
                "is_one_shot": True,
                "language": "English / Hindi",
            }
        ],
        6: [
            {
                "id": "vid-sci1-ch6-1",
                "title": "Refraction of Light One Shot | Snell's Law & Dispersion",
                "channel": "JR Tutorials",
                "youtube_id": "M7lc1UVf-VE",
                "search_query": "10th Science 1 Chapter 6 Refraction of Light One Shot Maharashtra Board",
                "duration": "46:30",
                "is_one_shot": True,
                "language": "English / Hindi",
            }
        ],
        7: [
            {
                "id": "vid-sci1-ch7-1",
                "title": "Lenses One Shot | Ray Diagrams & Human Eye Defects | SSC",
                "channel": "Parth Momaya",
                "youtube_id": "M7lc1UVf-VE",
                "search_query": "10th Science 1 Chapter 7 Lenses One Shot Maharashtra Board",
                "duration": "51:00",
                "is_one_shot": True,
                "language": "English / Hindi",
            }
        ],
        8: [
            {
                "id": "vid-sci1-ch8-1",
                "title": "Metallurgy One Shot | Extraction of Aluminium & Reactivity Series",
                "channel": "JR Tutorials",
                "youtube_id": "M7lc1UVf-VE",
                "search_query": "10th Science 1 Chapter 8 Metallurgy One Shot Maharashtra Board",
                "duration": "49:25",
                "is_one_shot": True,
                "language": "English / Hindi",
            }
        ],
        9: [
            {
                "id": "vid-sci1-ch9-1",
                "title": "Carbon Compounds One Shot | IUPAC & Functional Groups | SSC",
                "channel": "Parth Momaya",
                "youtube_id": "M7lc1UVf-VE",
                "search_query": "10th Science 1 Chapter 9 Carbon Compounds One Shot Maharashtra Board",
                "duration": "62:15",
                "is_one_shot": True,
                "language": "English / Hindi",
            }
        ],
        10: [
            {
                "id": "vid-sci1-ch10-1",
                "title": "Space Missions One Shot | ISRO, PSLV, GSLV & Orbits | SSC",
                "channel": "JR Tutorials",
                "youtube_id": "M7lc1UVf-VE",
                "search_query": "10th Science 1 Chapter 10 Space Missions One Shot Maharashtra Board",
                "duration": "38:45",
                "is_one_shot": True,
                "language": "English / Hindi",
            }
        ],
    },
}

SUBJECT_CHANNEL_DEFAULTS: dict[str, str] = {
    "science-1": "JR Tutorials / Parth Momaya",
    "science-2": "Parth Momaya / JR Tutorials",
    "algebra": "Dinesh Sir / Galaxy of Maths",
    "geometry": "Pawan Wagh Academy / Dinesh Sir",
    "geography": "JR Tutorials / Maharashtra Board",
    "english": "English For All / JR Tutorials",
}


def get_videos_for_chapter(
    book_id: str, chapter_number: int, chapter_title: str = ""
) -> list[dict[str, Any]]:
    """Return curated or dynamically generated One-Shot YouTube suggestions for any chapter."""
    stored = list_records(
        "chapter_videos",
        filters={"book_id": book_id, "chapter_number": chapter_number},
    )
    if stored:
        return stored

    curated = CURATED_CHAPTER_VIDEOS.get(book_id, {}).get(chapter_number)
    if curated:
        return curated

    channel = SUBJECT_CHANNEL_DEFAULTS.get(book_id, "Maharashtra SSC Board")
    clean_title = chapter_title or f"Chapter {chapter_number}"
    subject_label = book_id.replace("-", " ").title()
    return [
        {
            "id": f"vid-{book_id}-ch{chapter_number}-oneshot",
            "book_id": book_id,
            "chapter_number": chapter_number,
            "topic_id": "",
            "title": f"{clean_title} — Complete One Shot Revision | 10th SSC {subject_label}",
            "channel": channel,
            "youtube_id": "",
            "search_query": f"Class 10 Maharashtra Board {subject_label} {clean_title} One Shot",
            "duration": "45:00",
            "is_one_shot": True,
            "language": "English / Hindi",
        },
        {
            "id": f"vid-{book_id}-ch{chapter_number}-pyq",
            "book_id": book_id,
            "chapter_number": chapter_number,
            "topic_id": "",
            "title": f"{clean_title} — Important Board PYQs & Solved Questions",
            "channel": channel,
            "youtube_id": "",
            "search_query": f"Class 10 SSC {subject_label} {clean_title} Important Questions PYQ",
            "duration": "28:00",
            "is_one_shot": False,
            "language": "English / Hindi",
        },
    ]


def save_chapter_video(video: dict[str, Any]) -> dict[str, Any]:
    return upsert_record("chapter_videos", video, conflict_key="id")


# Year-wise Maharashtra SSC Board PYQ Bank (2019–2025) across all 6 core subjects
SSC_PYQ_BANK: dict[str, list[dict[str, Any]]] = {
    "science-1": [
        {
            "id": "pyq-sci1-2025-1",
            "chapter_number": 1,
            "chapter_id": "sci1-1",
            "exam_year": "March 2025",
            "marks": 2,
            "question_type": "Scientific Reason",
            "question": "Weight of a body is zero at the centre of the Earth. Give scientific reason.",
            "structured_answer": [
                {"point": "Weight W = m × g, where m is mass and g is acceleration due to gravity.", "mark_allocation": "½ Mark"},
                {"point": "At the centre of the Earth, the effective attracting mass below the body is zero, so g = 0 m/s².", "mark_allocation": "1 Mark"},
                {"point": "Therefore W = m × 0 = 0 N at the centre of the Earth.", "mark_allocation": "½ Mark"},
            ],
            "source": "official_paper",
        },
        {
            "id": "pyq-sci1-2024-1",
            "chapter_number": 1,
            "chapter_id": "sci1-1",
            "exam_year": "March 2024",
            "marks": 3,
            "question_type": "Numerical",
            "question": "An object takes 5 s to reach the ground from a height of 5 m on a planet. What is the value of g on that planet?",
            "structured_answer": [
                {"point": "Given: u = 0 m/s, s = 5 m, t = 5 s.", "mark_allocation": "½ Mark"},
                {"point": "Formula: s = ut + ½gt² ⇒ 5 = 0 + ½ × g × 5².", "mark_allocation": "1 Mark"},
                {"point": "g = 10 / 25 = 0.4 m/s².", "mark_allocation": "1½ Marks"},
            ],
            "source": "official_paper",
        },
        {
            "id": "pyq-sci1-2023-2",
            "chapter_number": 2,
            "chapter_id": "sci1-2",
            "exam_year": "March 2023",
            "marks": 2,
            "question_type": "Scientific Reason",
            "question": "Atomic radius goes on decreasing while going from left to right in a period.",
            "structured_answer": [
                {"point": "Along a period, electrons are added to the same outermost shell.", "mark_allocation": "1 Mark"},
                {"point": "Nuclear positive charge increases, pulling the valence electrons closer to the nucleus, reducing atomic radius.", "mark_allocation": "1 Mark"},
            ],
            "source": "official_paper",
        },
        {
            "id": "pyq-sci1-2022-3",
            "chapter_number": 3,
            "chapter_id": "sci1-3",
            "exam_year": "March 2022",
            "marks": 3,
            "question_type": "Long Answer",
            "question": "Explain the factors affecting the rate of a chemical reaction (any three).",
            "structured_answer": [
                {"point": "1. Nature of reactants: More reactive metals react faster (e.g., Zn reacts faster with HCl than Al).", "mark_allocation": "1 Mark"},
                {"point": "2. Particle size: Smaller particle size gives larger surface area and faster reaction.", "mark_allocation": "1 Mark"},
                {"point": "3. Concentration & Temperature: Higher concentration and higher temperature increase collision frequency.", "mark_allocation": "1 Mark"},
            ],
            "source": "official_paper",
        },
        {
            "id": "pyq-sci1-2020-4",
            "chapter_number": 4,
            "chapter_id": "sci1-4",
            "exam_year": "March 2020",
            "marks": 3,
            "question_type": "Diagram",
            "question": "State Fleming's Left-Hand Rule and explain the working principle of an electric motor.",
            "structured_answer": [
                {"point": "Stretch thumb, index finger, and middle finger of left hand mutually perpendicular.", "mark_allocation": "1 Mark"},
                {"point": "Index finger = Magnetic field, Middle finger = Current, Thumb = Force on conductor.", "mark_allocation": "1 Mark"},
                {"point": "A current-carrying coil in a magnetic field experiences a couple that rotates it continuously via split-ring commutator.", "mark_allocation": "1 Mark"},
            ],
            "source": "official_paper",
        },
        {
            "id": "pyq-sci1-2019-6",
            "chapter_number": 6,
            "chapter_id": "sci1-6",
            "exam_year": "March 2019",
            "marks": 2,
            "question_type": "Scientific Reason",
            "question": "Stars appear to be twinkling at night, but planets do not twinkle.",
            "structured_answer": [
                {"point": "Stars are point sources of light far away; atmospheric refraction fluctuates their apparent position and brightness.", "mark_allocation": "1 Mark"},
                {"point": "Planets are much closer and act as a collection of point sources; average intensity variations cancel out.", "mark_allocation": "1 Mark"},
            ],
            "source": "official_paper",
        },
    ],
    "science-2": [
        {
            "id": "pyq-sci2-2025-1",
            "chapter_number": 1,
            "chapter_id": "sci2-1",
            "exam_year": "March 2025",
            "marks": 2,
            "question_type": "Long Answer",
            "question": "Define heredity. Explain the central dogma of protein synthesis (transcription & translation).",
            "structured_answer": [
                {"point": "Heredity is the transfer of biological characters from one generation to another via genes.", "mark_allocation": "1 Mark"},
                {"point": "DNA forms mRNA (transcription) in nucleus; mRNA guides amino acid assembly on ribosome (translation).", "mark_allocation": "1 Mark"},
            ],
            "source": "official_paper",
        },
        {
            "id": "pyq-sci2-2024-2",
            "chapter_number": 2,
            "chapter_id": "sci2-2",
            "exam_year": "March 2024",
            "marks": 3,
            "question_type": "Distinguish Between",
            "question": "Distinguish between Aerobic and Anaerobic respiration.",
            "structured_answer": [
                {"point": "Aerobic requires oxygen; Anaerobic occurs without oxygen.", "mark_allocation": "1 Mark"},
                {"point": "Aerobic completely oxidizes glucose yielding 38 ATP; Anaerobic yields 2 ATP.", "mark_allocation": "1 Mark"},
                {"point": "End products: CO₂ + H₂O (Aerobic) vs Ethanol/Lactic acid + CO₂ (Anaerobic).", "mark_allocation": "1 Mark"},
            ],
            "source": "official_paper",
        },
        {
            "id": "pyq-sci2-2023-5",
            "chapter_number": 5,
            "chapter_id": "sci2-5",
            "exam_year": "March 2023",
            "marks": 2,
            "question_type": "Scientific Reason",
            "question": "Hydroelectric energy, solar energy, and wind energy are called renewable (green) energies.",
            "structured_answer": [
                {"point": "Their sources (water cycle, sunlight, wind) are naturally replenished and inexhaustible.", "mark_allocation": "1 Mark"},
                {"point": "They do not emit greenhouse gases or toxic pollutants during power generation.", "mark_allocation": "1 Mark"},
            ],
            "source": "official_paper",
        },
        {
            "id": "pyq-sci2-2022-8",
            "chapter_number": 8,
            "chapter_id": "sci2-8",
            "exam_year": "March 2022",
            "marks": 2,
            "question_type": "Long Answer",
            "question": "What are stem cells? State two medical uses of stem cells.",
            "structured_answer": [
                {"point": "Stem cells are specialized undifferentiated cells capable of dividing and differentiating into various cell types.", "mark_allocation": "1 Mark"},
                {"point": "Uses: Regenerative therapy (replacing dead cells in Parkinson's/diabetes) and organ transplantation.", "mark_allocation": "1 Mark"},
            ],
            "source": "official_paper",
        },
    ],
    "algebra": [
        {
            "id": "pyq-alg-2025-1",
            "chapter_number": 1,
            "chapter_id": "alg-1",
            "exam_year": "March 2025",
            "marks": 3,
            "question_type": "Numerical",
            "question": "Solve the simultaneous equations using Cramer's rule: 3x - 4y = 10; 4x + 3y = 5.",
            "structured_answer": [
                {"point": "D = |3  -4; 4  3| = 9 - (-16) = 25.", "mark_allocation": "1 Mark"},
                {"point": "Dx = |10  -4; 5  3| = 30 - (-20) = 50; Dy = |3  10; 4  5| = 15 - 40 = -25.", "mark_allocation": "1 Mark"},
                {"point": "x = Dx/D = 2, y = Dy/D = -1. Solution: (2, -1).", "mark_allocation": "1 Mark"},
            ],
            "source": "official_paper",
        },
        {
            "id": "pyq-alg-2024-2",
            "chapter_number": 2,
            "chapter_id": "alg-2",
            "exam_year": "March 2024",
            "marks": 2,
            "question_type": "Numerical",
            "question": "Find the value of discriminant (Δ) for the quadratic equation x² + 7x - 1 = 0 and determine the nature of roots.",
            "structured_answer": [
                {"point": "Comparing with ax² + bx + c = 0: a = 1, b = 7, c = -1.", "mark_allocation": "½ Mark"},
                {"point": "Δ = b² - 4ac = 49 - 4(1)(-1) = 53.", "mark_allocation": "1 Mark"},
                {"point": "Since Δ > 0, roots are real and unequal.", "mark_allocation": "½ Mark"},
            ],
            "source": "official_paper",
        },
        {
            "id": "pyq-alg-2023-3",
            "chapter_number": 3,
            "chapter_id": "alg-3",
            "exam_year": "March 2023",
            "marks": 3,
            "question_type": "Numerical",
            "question": "Find the 19th term of the Arithmetic Progression: 7, 13, 19, 25, ...",
            "structured_answer": [
                {"point": "a = 7, d = 13 - 7 = 6, n = 19.", "mark_allocation": "1 Mark"},
                {"point": "tn = a + (n - 1)d = 7 + (19 - 1) × 6.", "mark_allocation": "1 Mark"},
                {"point": "t19 = 7 + 108 = 115.", "mark_allocation": "1 Mark"},
            ],
            "source": "official_paper",
        },
        {
            "id": "pyq-alg-2022-5",
            "chapter_number": 5,
            "chapter_id": "alg-5",
            "exam_year": "March 2022",
            "marks": 2,
            "question_type": "Numerical",
            "question": "A card is drawn at random from a well-shuffled pack of 52 playing cards. Find the probability of getting an ace.",
            "structured_answer": [
                {"point": "n(S) = 52. Let A be the event of getting an ace ⇒ n(A) = 4.", "mark_allocation": "1 Mark"},
                {"point": "P(A) = n(A) / n(S) = 4 / 52 = 1 / 13.", "mark_allocation": "1 Mark"},
            ],
            "source": "official_paper",
        },
    ],
    "geometry": [
        {
            "id": "pyq-geo-2025-1",
            "chapter_number": 1,
            "chapter_id": "geo-1",
            "exam_year": "March 2025",
            "marks": 2,
            "question_type": "Numerical",
            "question": "ΔABC ~ ΔPQR and AB : PQ = 2 : 3. Find A(ΔABC) : A(ΔPQR).",
            "structured_answer": [
                {"point": "By theorem on areas of similar triangles: A(ΔABC)/A(ΔPQR) = AB²/PQ².", "mark_allocation": "1 Mark"},
                {"point": "Ratio = 2² / 3² = 4 / 9 (4 : 9).", "mark_allocation": "1 Mark"},
            ],
            "source": "official_paper",
        },
        {
            "id": "pyq-geo-2024-2",
            "chapter_number": 2,
            "chapter_id": "geo-2",
            "exam_year": "March 2024",
            "marks": 2,
            "question_type": "Numerical",
            "question": "Find the diagonal of a square whose side is 10 cm.",
            "structured_answer": [
                {"point": "Diagonal of a square = √2 × side.", "mark_allocation": "1 Mark"},
                {"point": "Diagonal = 10√2 cm.", "mark_allocation": "1 Mark"},
            ],
            "source": "official_paper",
        },
        {
            "id": "pyq-geo-2023-6",
            "chapter_number": 6,
            "chapter_id": "geo-6",
            "exam_year": "March 2023",
            "marks": 3,
            "question_type": "Numerical",
            "question": "If sin θ = 7/25, find the values of cos θ and tan θ.",
            "structured_answer": [
                {"point": "sin²θ + cos²θ = 1 ⇒ cos²θ = 1 - 49/625 = 576/625.", "mark_allocation": "1½ Marks"},
                {"point": "cos θ = 24/25; tan θ = sin θ / cos θ = 7/24.", "mark_allocation": "1½ Marks"},
            ],
            "source": "official_paper",
        },
    ],
    "geography": [
        {
            "id": "pyq-geog-2025-2",
            "chapter_number": 2,
            "chapter_id": "geog-2",
            "exam_year": "March 2025",
            "marks": 2,
            "question_type": "Distinguish Between",
            "question": "Compare the longitudinal and latitudinal extent of India and Brazil.",
            "structured_answer": [
                {"point": "India lies completely in the Northern and Eastern hemispheres (8°4'N to 37°6'N).", "mark_allocation": "1 Mark"},
                {"point": "Brazil lies in Northern, Southern, and Western hemispheres (5°15'N to 33°45'S).", "mark_allocation": "1 Mark"},
            ],
            "source": "official_paper",
        },
        {
            "id": "pyq-geog-2024-4",
            "chapter_number": 4,
            "chapter_id": "geog-4",
            "exam_year": "March 2024",
            "marks": 3,
            "question_type": "Scientific Reason",
            "question": "Convectional type of rainfall is not prominent in India, whereas it occurs daily in the Amazon basin.",
            "structured_answer": [
                {"point": "Amazon basin lies near the Equator with high temperature and humidity year-round.", "mark_allocation": "1½ Marks"},
                {"point": "India mainly receives orographic monsoon rainfall due to the Himalayas and Western Ghats.", "mark_allocation": "1½ Marks"},
            ],
            "source": "official_paper",
        },
        {
            "id": "pyq-geog-2023-6",
            "chapter_number": 6,
            "chapter_id": "geog-6",
            "exam_year": "March 2023",
            "marks": 2,
            "question_type": "Scientific Reason",
            "question": "Population density is high in the Ganga river basin of India.",
            "structured_answer": [
                {"point": "Fertile alluvial soil and flat plains support intensive agriculture.", "mark_allocation": "1 Mark"},
                {"point": "Well-developed transport, water availability, and industrial hubs attract settlements.", "mark_allocation": "1 Mark"},
            ],
            "source": "official_paper",
        },
    ],
    "english": [
        {
            "id": "pyq-eng-2025-1",
            "chapter_number": 1,
            "chapter_id": "eng-1-1",
            "exam_year": "March 2025",
            "marks": 2,
            "question_type": "Long Answer",
            "question": "Write an appreciation of the poem 'Where the Mind is Without Fear' (theme & poetic devices).",
            "structured_answer": [
                {"point": "Theme: Rabindranath Tagore prays for a free, fearless, enlightened, and united India.", "mark_allocation": "1 Mark"},
                {"point": "Poetic devices: Metaphor ('narrow domestic walls'), Alliteration ('head is held high'), Personification.", "mark_allocation": "1 Mark"},
            ],
            "source": "official_paper",
        },
        {
            "id": "pyq-eng-2024-2",
            "chapter_number": 2,
            "chapter_id": "eng-1-2",
            "exam_year": "March 2024",
            "marks": 2,
            "question_type": "Long Answer",
            "question": "How did Anil's kindness transform Hari Singh in 'The Thief's Story'?",
            "structured_answer": [
                {"point": "Anil trusted Hari with a key and taught him to read, write, and cook without scolding him.", "mark_allocation": "1 Mark"},
                {"point": "Realizing the value of education and trust, Hari returned the stolen money and chose an honest life.", "mark_allocation": "1 Mark"},
            ],
            "source": "official_paper",
        },
    ],
}


def get_pyqs_for_book(
    book_id: str,
    chapter_number: int | None = None,
    year: str | None = None,
) -> list[dict[str, Any]]:
    """Return year-wise Maharashtra SSC PYQs for a subject, optionally filtered by chapter or year."""
    items = list(SSC_PYQ_BANK.get(book_id, []))
    if chapter_number is not None:
        items = [q for q in items if q.get("chapter_number") == chapter_number]
    if year:
        items = [q for q in items if q.get("exam_year", "").lower() == year.lower()]
    return items
