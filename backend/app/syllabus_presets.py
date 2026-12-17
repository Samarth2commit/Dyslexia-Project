from datetime import date, timedelta
from typing import Any


MAHARASHTRA_SSC_SYLLABUS: dict[str, Any] = {
    "board_name": "Maharashtra State Board Class 10 SSC",
    "subjects": [
        {
            "id": "ssc-math-1",
            "name": "Mathematics Part 1 (Algebra)",
            "color": "#2F6B4F",
            "units": [
                {
                    "id": "u-m1-1",
                    "title": "Unit 1: Linear Equations & Quadratics",
                    "topics": [
                        {
                            "id": "ssc-linear-equations",
                            "title": "Linear Equations in Two Variables",
                            "summary": "Solving simultaneous equations using elimination, substitution, and Cramer's rule.",
                            "prerequisites": [],
                            "estimated_minutes": 25,
                        },
                        {
                            "id": "ssc-quadratic-equations",
                            "title": "Quadratic Equations",
                            "summary": "Standard form ax^2 + bx + c = 0, factorization, and formula method.",
                            "prerequisites": ["ssc-linear-equations"],
                            "estimated_minutes": 30,
                        },
                    ],
                },
                {
                    "id": "u-m1-2",
                    "title": "Unit 2: Progressions & Probability",
                    "topics": [
                        {
                            "id": "ssc-arithmetic-progression",
                            "title": "Arithmetic Progression (A.P.)",
                            "summary": "Sequences with a constant common difference, nth term, and sum of n terms.",
                            "prerequisites": ["ssc-linear-equations"],
                            "estimated_minutes": 25,
                        },
                        {
                            "id": "ssc-probability",
                            "title": "Probability",
                            "summary": "Random experiments, sample space, and finding the probability of an event.",
                            "prerequisites": [],
                            "estimated_minutes": 20,
                        },
                    ],
                },
            ],
        },
        {
            "id": "ssc-math-2",
            "name": "Mathematics Part 2 (Geometry)",
            "color": "#1D4ED8",
            "units": [
                {
                    "id": "u-m2-1",
                    "title": "Unit 1: Similarity & Pythagoras",
                    "topics": [
                        {
                            "id": "ssc-similarity",
                            "title": "Similarity of Triangles",
                            "summary": "Basic Proportionality Theorem (BPT) and tests of similarity (AA, SAS, SSS).",
                            "prerequisites": [],
                            "estimated_minutes": 25,
                        },
                        {
                            "id": "ssc-pythagoras",
                            "title": "Pythagoras Theorem",
                            "summary": "Right-angled triangle theorem, Pythagorean triplets, and geometric mean.",
                            "prerequisites": ["ssc-similarity"],
                            "estimated_minutes": 25,
                        },
                    ],
                },
                {
                    "id": "u-m2-2",
                    "title": "Unit 2: Circle & Trigonometry",
                    "topics": [
                        {
                            "id": "ssc-circle",
                            "title": "Circle & Tangent Theorems",
                            "summary": "Chords, arcs, inscribed angle theorem, and tangent-secant properties.",
                            "prerequisites": ["ssc-pythagoras"],
                            "estimated_minutes": 30,
                        },
                        {
                            "id": "ssc-trigonometry",
                            "title": "Trigonometry",
                            "summary": "Trigonometric ratios, identities, and heights & distances.",
                            "prerequisites": ["ssc-pythagoras"],
                            "estimated_minutes": 30,
                        },
                    ],
                },
            ],
        },
        {
            "id": "ssc-sci-1",
            "name": "Science & Technology Part 1",
            "color": "#D97757",
            "units": [
                {
                    "id": "u-s1-1",
                    "title": "Unit 1: Force, Gravitation & Light",
                    "topics": [
                        {
                            "id": "ssc-gravitation",
                            "title": "Gravitation",
                            "summary": "Newton's universal law of gravitation, Kepler's laws, and free fall.",
                            "prerequisites": [],
                            "estimated_minutes": 25,
                        },
                        {
                            "id": "ssc-refraction",
                            "title": "Refraction of Light",
                            "summary": "Bending of light across media, laws of refraction, and dispersion.",
                            "prerequisites": [],
                            "estimated_minutes": 25,
                        },
                        {
                            "id": "ssc-lenses",
                            "title": "Lenses & Human Eye",
                            "summary": "Convex and concave lenses, ray diagrams, and vision defects.",
                            "prerequisites": ["ssc-refraction"],
                            "estimated_minutes": 25,
                        },
                    ],
                },
                {
                    "id": "u-s1-2",
                    "title": "Unit 2: Electricity & Chemistry",
                    "topics": [
                        {
                            "id": "ssc-electric-current",
                            "title": "Effects of Electric Current",
                            "summary": "Heating effect, magnetic field due to current, electric motor and generator.",
                            "prerequisites": [],
                            "estimated_minutes": 30,
                        },
                        {
                            "id": "ssc-periodic-classification",
                            "title": "Periodic Classification of Elements",
                            "summary": "Mendeleev and Modern Periodic Table, groups, periods, and trends.",
                            "prerequisites": [],
                            "estimated_minutes": 25,
                        },
                    ],
                },
            ],
        },
        {
            "id": "ssc-sci-2",
            "name": "Science & Technology Part 2",
            "color": "#059669",
            "units": [
                {
                    "id": "u-s2-1",
                    "title": "Unit 1: Heredity & Life Processes",
                    "topics": [
                        {
                            "id": "ssc-heredity",
                            "title": "Heredity and Evolution",
                            "summary": "DNA, transcription, translation, and Darwin's theory of natural selection.",
                            "prerequisites": [],
                            "estimated_minutes": 25,
                        },
                        {
                            "id": "ssc-life-processes",
                            "title": "Life Processes in Living Organisms",
                            "summary": "Cellular respiration (glycolysis, Krebs cycle) and energy production (ATP).",
                            "prerequisites": ["ssc-heredity"],
                            "estimated_minutes": 30,
                        },
                    ],
                },
                {
                    "id": "u-s2-2",
                    "title": "Unit 2: Environment & Biotechnology",
                    "topics": [
                        {
                            "id": "ssc-environmental-mgmt",
                            "title": "Environmental Management",
                            "summary": "Ecosystem balance, biodiversity conservation, and sustainable practices.",
                            "prerequisites": [],
                            "estimated_minutes": 20,
                        },
                    ],
                },
            ],
        },
        {
            "id": "ssc-hist",
            "name": "History & Political Science",
            "color": "#9333EA",
            "units": [
                {
                    "id": "u-h-1",
                    "title": "Unit 1: Historiography & Indian Heritage",
                    "topics": [
                        {
                            "id": "ssc-historiography",
                            "title": "Historiography: Development in the West",
                            "summary": "Modern historiography, scientific method, and key European thinkers.",
                            "prerequisites": [],
                            "estimated_minutes": 20,
                        },
                        {
                            "id": "ssc-working-constitution",
                            "title": "Working of the Constitution",
                            "summary": "Democracy, social justice, and decentralization in India.",
                            "prerequisites": [],
                            "estimated_minutes": 20,
                        },
                    ],
                }
            ],
        },
        {
            "id": "ssc-geo",
            "name": "Geography",
            "color": "#0D9488",
            "units": [
                {
                    "id": "u-g-1",
                    "title": "Unit 1: India & Brazil Comparative Study",
                    "topics": [
                        {
                            "id": "ssc-physiography",
                            "title": "Physiography and Drainage",
                            "summary": "Comparing the Himalayas, Plains, and Amazon/Ganga river basins.",
                            "prerequisites": [],
                            "estimated_minutes": 25,
                        },
                        {
                            "id": "ssc-climate",
                            "title": "Climate of India and Brazil",
                            "summary": "Monsoon winds, rainfall distribution, and temperature patterns.",
                            "prerequisites": ["ssc-physiography"],
                            "estimated_minutes": 20,
                        },
                    ],
                }
            ],
        },
        {
            "id": "ssc-eng",
            "name": "English (Kumarbharati)",
            "color": "#B45309",
            "units": [
                {
                    "id": "u-e-1",
                    "title": "Unit 1: Reading, Grammar & Writing Skills",
                    "topics": [
                        {
                            "id": "ssc-appreciation-poem",
                            "title": "Appreciation of a Poem",
                            "summary": "Structuring title, poet, rhyme scheme, figure of speech, and central idea.",
                            "prerequisites": [],
                            "estimated_minutes": 20,
                        },
                        {
                            "id": "ssc-writing-skills",
                            "title": "Formal Letter & Speech Writing",
                            "summary": "Clear step-by-step format for SSC board writing sections.",
                            "prerequisites": [],
                            "estimated_minutes": 20,
                        },
                    ],
                }
            ],
        },
        {
            "id": "ssc-mar",
            "name": "Marathi (Aksharbharati)",
            "color": "#BE123C",
            "units": [
                {
                    "id": "u-mar-1",
                    "title": "Unit 1: गद्य, पद्य व व्याकरण (Prose, Poetry & Grammar)",
                    "topics": [
                        {
                            "id": "ssc-marathi-vyakaran",
                            "title": "Marathi Vyakaran (समास व वाक्यप्रकार)",
                            "summary": "Understanding Samas, Prayog, and sentence types with simple examples.",
                            "prerequisites": [],
                            "estimated_minutes": 20,
                        },
                        {
                            "id": "ssc-marathi-rasagrahan",
                            "title": "काव्यसौंदर्य व रसग्रहण (Poem Appreciation)",
                            "summary": "Writing structured poem appreciation answers in simple Marathi.",
                            "prerequisites": [],
                            "estimated_minutes": 20,
                        },
                    ],
                }
            ],
        },
    ],
}


def flatten_syllabus_topics(syllabus: dict[str, Any]) -> list[dict[str, Any]]:
    items: list[dict[str, Any]] = []
    for subj in syllabus.get("subjects", []):
        for unit in subj.get("units", []):
            for topic in unit.get("topics", []):
                items.append(
                    {
                        "topic_id": topic["id"],
                        "topic_title": topic["title"],
                        "subject": subj["name"],
                        "unit": unit["title"],
                        "summary": topic.get("summary", ""),
                        "prerequisites": topic.get("prerequisites", []),
                        "duration_minutes": topic.get("estimated_minutes", 25),
                    }
                )
    return items


def build_initial_calendar_plan(
    syllabus: dict[str, Any],
    exam_dates: list[dict[str, str]] | None = None,
    start_date: date | None = None,
) -> list[dict[str, Any]]:
    today = start_date or date.today()
    flat = flatten_syllabus_topics(syllabus)
    plans: list[dict[str, Any]] = []

    exam_date_map: dict[str, str] = {}
    for ex in exam_dates or []:
        d = ex.get("date", "")
        if d:
            exam_date_map[d] = ex.get("subject", "Board Exam")

    # Mark first 2 topics as completed yesterday/2 days ago so user sees natural progress
    for idx, item in enumerate(flat[:14]):
        offset = idx - 2
        plan_day = today + timedelta(days=offset)
        iso = plan_day.isoformat()
        plans.append(
            {
                "id": f"plan-{idx+1}",
                "plan_date": iso,
                "topic_id": item["topic_id"],
                "topic_title": item["topic_title"],
                "subject": item["subject"],
                "duration_minutes": item["duration_minutes"],
                "mode": "standard",
                "completed": offset < 0,
                "is_exam_day": iso in exam_date_map,
                "flashcards": [],
            }
        )

    # Also ensure explicit exam dates appear on calendar
    for d_str, subj_name in exam_date_map.items():
        if not any(p["plan_date"] == d_str and p["is_exam_day"] for p in plans):
            plans.append(
                {
                    "id": f"exam-{d_str}",
                    "plan_date": d_str,
                    "topic_id": f"exam-{subj_name.lower().replace(' ', '-')}",
                    "topic_title": f"Exam: {subj_name}",
                    "subject": subj_name,
                    "duration_minutes": 180,
                    "mode": "standard",
                    "completed": False,
                    "is_exam_day": True,
                    "flashcards": [],
                }
            )

    return plans
