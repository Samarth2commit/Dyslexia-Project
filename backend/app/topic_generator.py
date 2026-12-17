import copy
import json
import logging
import re
from urllib.parse import quote, quote_plus

import httpx

from app.config import settings

logger = logging.getLogger("dyslexia_backend.topic_generator")

_DYNAMIC_TOPIC_CACHE: dict[str, dict] = {}
_DIAGRAM_URL_CACHE: dict[str, str] = {}
_ALLOWED_MIMES = {"image/png", "image/jpeg", "image/svg+xml"}


async def find_online_diagram(topic: str) -> str:
    """
    Query the free Wikimedia Commons API for a relevant diagram image
    (image/png, image/jpeg, or image/svg+xml). Returns URL or "" if none found.
    """
    key = topic.strip().lower()
    if not key:
        return ""
    if key in _DIAGRAM_URL_CACHE:
        return _DIAGRAM_URL_CACHE[key]

    headers = {"User-Agent": "DyslexiaAdaptiveLearning/0.2 (hackathon; educational)"}
    queries = [f"{topic.strip()} diagram", topic.strip()]

    try:
        async with httpx.AsyncClient(timeout=4.0, headers=headers) as client:
            for q in queries:
                resp = await client.get(
                    "https://commons.wikimedia.org/w/api.php",
                    params={
                        "action": "query",
                        "generator": "search",
                        "gsrnamespace": 6,
                        "gsrsearch": q,
                        "gsrlimit": 5,
                        "prop": "imageinfo",
                        "iiprop": "url|mime",
                        "format": "json",
                    },
                )
                if resp.status_code != 200:
                    continue
                pages = (resp.json().get("query") or {}).get("pages") or {}
                for page in pages.values():
                    info_list = page.get("imageinfo") or []
                    if not info_list:
                        continue
                    info = info_list[0]
                    mime = (info.get("mime") or "").lower()
                    url = info.get("url") or ""
                    if mime in _ALLOWED_MIMES and url:
                        _DIAGRAM_URL_CACHE[key] = url
                        return url
    except Exception as exc:
        logger.warning("Wikimedia Commons lookup failed for '%s': %s", topic, exc)

    _DIAGRAM_URL_CACHE[key] = ""
    return ""


def _slugify_topic(topic: str) -> str:
    slug = re.sub(r"[^a-z0-9]+", "-", topic.strip().lower()).strip("-")
    return slug or "custom-topic"


def _sanitize_label(label: str) -> str:
    # Keep only safe characters for Mermaid node labels (no unescaped quotes or brackets)
    cleaned = re.sub(r"[^A-Za-z0-9 \-_.:/+]", " ", label)
    cleaned = " ".join(cleaned.split())
    return (cleaned[:36] or "Step").strip()


def _sanitize_mermaid(code: str, fallback_title: str) -> str:
    if not code or not isinstance(code, str):
        return _default_mermaid(fallback_title)

    lines = [ln.rstrip() for ln in code.strip().splitlines() if ln.strip()]
    if not lines:
        return _default_mermaid(fallback_title)

    first = lines[0].strip()
    if not (first.startswith("flowchart LR") or first.startswith("flowchart TD")):
        lines.insert(0, "flowchart LR")

    sanitized_lines = [lines[0]]
    for ln in lines[1:]:
        # Sanitize text inside [...] node brackets
        fixed = re.sub(
            r"\[([^\]]+)\]",
            lambda m: f"[{_sanitize_label(m.group(1))}]",
            ln,
        )
        sanitized_lines.append(fixed)

    if len(sanitized_lines) < 2:
        return _default_mermaid(fallback_title)
    return "\n".join(sanitized_lines)


def _default_mermaid(pretty_topic: str) -> str:
    safe_topic = _sanitize_label(pretty_topic)
    return (
        "flowchart LR\n"
        f"  A[{safe_topic} Input] --> B[Break Into Parts]\n"
        "  B --> C[Core Step Check]\n"
        "  C --> D[Final Result]"
    )


async def _fetch_online_visual_reference(topic: str) -> dict:
    pretty = topic.strip().title()
    slug = quote(topic.strip().replace(" ", "_"))
    fallback = {
        "title": pretty,
        "source": "Visual Concept Guide",
        "url": f"https://en.wikipedia.org/wiki/Special:Search?search={quote_plus(topic)}",
        "preview_image_url": f"https://placehold.co/640x320/eef2ff/1e293b?text={quote_plus(pretty)}",
        "is_fallback": True,
    }

    try:
        async with httpx.AsyncClient(timeout=2.5) as client:
            resp = await client.get(
                f"https://en.wikipedia.org/api/rest_v1/page/summary/{slug}",
                headers={"User-Agent": "DyslexiaAdaptiveLearning/0.2"},
            )
            if resp.status_code == 200:
                data = resp.json()
                thumb = (data.get("thumbnail") or {}).get("source", "")
                page_url = (
                    (data.get("content_urls") or {})
                    .get("desktop", {})
                    .get("page", fallback["url"])
                )
                return {
                    "title": data.get("title", pretty),
                    "source": "Wikipedia",
                    "url": page_url,
                    "preview_image_url": thumb or fallback["preview_image_url"],
                    "is_fallback": False,
                }
    except Exception:
        pass

    return fallback


def _deterministic_topic_concept(topic: str, recommended_format: str) -> dict:
    pretty = topic.strip().title()
    slug = _slugify_topic(topic)
    q_encoded = quote_plus(topic.strip())
    mermaid = _default_mermaid(pretty)

    animation_steps = [
        {
            "step": 1,
            "node_id": "A",
            "title": f"Start with {pretty}",
            "caption": f"Identify the starting input or question for {pretty}.",
            "analogy": "Like opening a map to see where you are starting from.",
        },
        {
            "step": 2,
            "node_id": "B",
            "title": "Break Into Small Parts",
            "caption": f"Split {pretty} into smaller, easy-to-follow pieces.",
            "analogy": "Like sorting puzzle pieces by edge and color first.",
        },
        {
            "step": 3,
            "node_id": "C",
            "title": "Apply the Core Rule",
            "caption": f"Follow the main rule of {pretty} one step at a time.",
            "analogy": "Checking one signpost at each intersection.",
        },
        {
            "step": 4,
            "node_id": "D",
            "title": "Reach the Result",
            "caption": f"Confirm the final output of {pretty} clearly.",
            "analogy": "Arriving at the exact destination on your map.",
        },
    ]

    visual_slides = [
        {
            "step": 1,
            "title": f"What {pretty} Does",
            "caption": f"{pretty} solves a problem by following clear, repeatable steps.",
            "analogy": "Think of a simple recipe with 3–4 clear steps.",
            "image_url": f"https://placehold.co/640x320/eef2ff/1e293b?text={quote_plus(pretty + ' Step 1')}",
        },
        {
            "step": 2,
            "title": "Step-by-Step Flow",
            "caption": "Each stage narrows down or transforms the information calmly.",
            "analogy": "Like narrowing down a word in a dictionary by opening the middle.",
            "image_url": f"https://placehold.co/640x320/e0e7ff/1e293b?text={quote_plus(pretty + ' Step 2')}",
        },
        {
            "step": 3,
            "title": "Clear Outcome",
            "caption": f"At the end, {pretty} gives a reliable answer you can verify.",
            "analogy": "Checking off the final step on a checklist.",
            "image_url": f"https://placehold.co/640x320/dbeafe/1e293b?text={quote_plus(pretty + ' Step 3')}",
        },
    ]

    return {
        "id": f"dynamic-{slug}",
        "title": pretty,
        "summary": f"A calm, step-by-step visual and audio walkthrough of {pretty}.",
        "visual_diagram_url": f"https://placehold.co/720x320/eef2ff/1e293b?text={quote_plus(pretty + ' Flow')}",
        "audio_summary_url": "",
        "prerequisite_ids": [],
        "recommended_format": recommended_format,
        "mermaid_code": mermaid,
        "animation_steps": animation_steps,
        "chunks": [
            {
                "id": f"{slug}-1",
                "text": f"{pretty} works by breaking a bigger task into smaller, predictable steps.",
                "audio_cue": f"Think of {pretty} as a calm checklist.",
            },
            {
                "id": f"{slug}-2",
                "text": "Following the visual flow from left to right shows how each step connects to the final answer.",
                "audio_cue": "Watch each highlighted box in order.",
            },
        ],
        "visual_slides": visual_slides,
        "related_videos": [
            {
                "title": f"{pretty} Explained Simply",
                "channel": "YouTube Visual Search",
                "url": f"https://www.youtube.com/results?search_query={q_encoded}+explained+visually",
                "embed_url": "",
                "duration": "Search",
            }
        ],
    }


async def call_llm_json(prompt: str, temperature: float = 0.35) -> dict | None:
    """Shared helper to call configured Google GenAI LLM_MODEL and parse JSON safely."""
    if not settings.has_llm_config:
        return None
    try:
        from google import genai
        from google.genai import types

        client = genai.Client(api_key=settings.llm_api_key)
        if "gemma" in settings.llm_model.lower():
            response = await client.aio.models.generate_content(
                model=settings.llm_model,
                contents=prompt,
                config=types.GenerateContentConfig(temperature=temperature),
            )
        else:
            try:
                response = await client.aio.models.generate_content(
                    model=settings.llm_model,
                    contents=prompt,
                    config=types.GenerateContentConfig(
                        response_mime_type="application/json",
                        temperature=temperature,
                    ),
                )
            except Exception:
                response = await client.aio.models.generate_content(
                    model=settings.llm_model,
                    contents=prompt,
                    config=types.GenerateContentConfig(temperature=temperature),
                )
        raw_text = (response.text or "").strip()
        if raw_text.startswith("```"):
            raw_text = re.sub(r"^```(?:json)?\s*", "", raw_text)
            raw_text = re.sub(r"\s*```$", "", raw_text)
        # Extract first JSON object if surrounding prose exists
        start_idx = raw_text.find("{")
        end_idx = raw_text.rfind("}")
        if start_idx != -1 and end_idx != -1 and end_idx > start_idx:
            raw_text = raw_text[start_idx : end_idx + 1]
        return json.loads(raw_text)
    except Exception as exc:
        logger.warning("LLM JSON call failed (%s)", exc)
        return None


async def _llm_topic_concept(topic: str, recommended_format: str) -> dict | None:
    if not settings.has_llm_config:
        return None

    pretty = topic.strip().title()
    slug = _slugify_topic(topic)
    q_encoded = quote_plus(topic.strip())

    prompt = (
        "You are designing a calm, dyslexia-friendly learning lesson for a student.\n"
        f"Topic: {pretty}\n\n"
        "Choose the appropriate number of steps/chunks (between 2 and 6) based on the topic's actual complexity—do NOT force a fixed 4-step template if 3 or 5 steps fit better.\n"
        "Wrap 2-5 difficult or key terms inside chunks using [[term_name]] (e.g. [[chlorophyll]], [[gradient]]).\n\n"
        "Return ONLY valid JSON with these exact keys:\n"
        "- title: short clear title\n"
        "- subject: concise subject name (e.g., Science, Mathematics, AI & Tech, History)\n"
        "- unit: short unit/chapter name\n"
        "- summary: 1-2 short, plain-language sentences\n"
        "- chunks: list of 2-6 objects with {id, text, audio_cue} (short, calm sentences; include [[key_term]] markers)\n"
        "- glossary_terms: list of objects for each [[key_term]] used: {word, display_label, simple_meaning, pronunciation_hint}\n"
        "- mermaid_code: valid Mermaid 'flowchart LR' matching the steps (nodes A, B, C...). "
        "Keep node labels inside [...] strictly alphanumeric + spaces (max 4 words, NO quotes, NO parentheses, NO special symbols).\n"
        "- animation_steps: list of objects matching the steps (2 to 6 steps): "
        "{step (1..N), node_id ('A'|'B'|'C'|...), title, caption, analogy}\n"
        "- visual_slides: list of 2-5 objects: {step (1..N), title, caption, analogy}\n"
        "- video_search_title: short YouTube video title suggestion for this topic\n"
    )

    try:
        parsed = await call_llm_json(prompt, temperature=0.35)
        if not parsed:
            return None

        mermaid = _sanitize_mermaid(parsed.get("mermaid_code", ""), pretty)
        slides = []
        for idx, s in enumerate(parsed.get("visual_slides", [])[:6], start=1):
            slides.append(
                {
                    "step": int(s.get("step", idx)),
                    "title": str(s.get("title", f"Step {idx}")),
                    "caption": str(s.get("caption", "")),
                    "analogy": str(s.get("analogy", "")),
                    "image_url": f"https://placehold.co/640x320/eef2ff/1e293b?text={quote_plus(pretty + f' Step {idx}')}",
                }
            )

        steps = []
        default_nodes = ["A", "B", "C", "D", "E", "F"]
        for idx, st in enumerate(parsed.get("animation_steps", [])[:6], start=1):
            steps.append(
                {
                    "step": int(st.get("step", idx)),
                    "node_id": str(st.get("node_id", default_nodes[min(idx - 1, 5)])),
                    "title": str(st.get("title", f"Step {idx}")),
                    "caption": str(st.get("caption", "")),
                    "analogy": str(st.get("analogy", "")),
                }
            )

        if not steps or not parsed.get("chunks"):
            return None

        normalized_chunks = []
        for idx, ch in enumerate(parsed.get("chunks", [])[:6], start=1):
            normalized_chunks.append(
                {
                    "id": str(ch.get("id") or f"{slug}-{idx}"),
                    "text": str(ch.get("text", "")),
                    "audio_cue": str(ch.get("audio_cue", "")),
                }
            )

        video_title = str(
            parsed.get("video_search_title") or f"{pretty} Visual Walkthrough"
        )
        return {
            "id": f"dynamic-{slug}",
            "title": str(parsed.get("title", pretty)),
            "subject": str(parsed.get("subject", "Adaptive Topic")),
            "unit": str(parsed.get("unit", "Custom Exploration")),
            "summary": str(parsed.get("summary", f"Step-by-step guide to {pretty}.")),
            "visual_diagram_url": f"https://placehold.co/720x320/eef2ff/1e293b?text={quote_plus(pretty + ' Diagram')}",
            "audio_summary_url": "",
            "prerequisite_ids": [],
            "recommended_format": recommended_format,
            "mermaid_code": mermaid,
            "animation_steps": steps,
            "chunks": normalized_chunks,
            "visual_slides": slides,
            "glossary_terms": parsed.get("glossary_terms", []),
            "related_videos": [
                {
                    "title": video_title,
                    "channel": "YouTube Visual Search",
                    "url": f"https://www.youtube.com/results?search_query={q_encoded}+visual+explanation",
                    "embed_url": "",
                    "duration": "Search",
                }
            ],
        }
    except Exception as exc:
        logger.warning(
            "LLM dynamic topic generation failed (%s); using deterministic fallback.",
            exc,
        )
        return None


async def build_concept_from_notes(
    title: str,
    notes_text: str,
    recommended_format: str = "visual_first",
) -> dict:
    """Parse student notes or PDF text into dyslexia-friendly chunks + [[glossary]] terms."""
    clean_title = title.strip() or "My Study Notes"
    slug = _slugify_topic(clean_title)
    excerpt = " ".join(notes_text.split())[:6000]
    q_encoded = quote_plus(clean_title)

    prompt = (
        "You are transforming a student's raw study notes / PDF text into a calm, dyslexia-friendly adaptive lesson.\n"
        f"Title: {clean_title}\n"
        f"Notes Text:\n{excerpt}\n\n"
        "Break the content into 2-6 short, clear, dyslexia-friendly chunks. "
        "Automatically wrap difficult vocabulary terms inside chunks with [[term_name]] so they become interactive pop-out glossary cards.\n"
        "Return ONLY valid JSON with keys:\n"
        "- title: clear title\n"
        "- subject: inferred subject\n"
        "- unit: inferred unit/topic\n"
        "- summary: 1-2 short plain sentences\n"
        "- chunks: list of 2-6 objects {id, text, audio_cue}\n"
        "- glossary_terms: list of objects {word, display_label, simple_meaning, pronunciation_hint}\n"
        "- mermaid_code: valid Mermaid 'flowchart LR' summarizing the notes (alphanumeric labels inside [...] only)\n"
        "- animation_steps: list of 2-5 objects {step, node_id, title, caption, analogy}\n"
        "- visual_slides: list of 2-4 objects {step, title, caption, analogy}\n"
    )

    parsed = await call_llm_json(prompt, temperature=0.3)
    if parsed and parsed.get("chunks"):
        mermaid = _sanitize_mermaid(parsed.get("mermaid_code", ""), clean_title)
        chunks = [
            {
                "id": str(c.get("id") or f"{slug}-n-{i}"),
                "text": str(c.get("text", "")),
                "audio_cue": str(c.get("audio_cue", "")),
            }
            for i, c in enumerate(parsed.get("chunks", [])[:6], start=1)
        ]
        slides = [
            {
                "step": int(s.get("step", i)),
                "title": str(s.get("title", f"Part {i}")),
                "caption": str(s.get("caption", "")),
                "analogy": str(s.get("analogy", "")),
                "image_url": f"https://placehold.co/640x320/eef2ff/1e293b?text={quote_plus(clean_title + f' Part {i}')}",
            }
            for i, s in enumerate(parsed.get("visual_slides", [])[:5], start=1)
        ]
        steps = [
            {
                "step": int(st.get("step", i)),
                "node_id": str(st.get("node_id", chr(64 + i))),
                "title": str(st.get("title", f"Step {i}")),
                "caption": str(st.get("caption", "")),
                "analogy": str(st.get("analogy", "")),
            }
            for i, st in enumerate(parsed.get("animation_steps", [])[:6], start=1)
        ]
        concept = {
            "id": f"notes-{slug}",
            "title": str(parsed.get("title", clean_title)),
            "subject": str(parsed.get("subject", "Uploaded Notes")),
            "unit": str(parsed.get("unit", "Personal Study Guide")),
            "summary": str(parsed.get("summary", f"Dyslexia-friendly breakdown of {clean_title}.")),
            "visual_diagram_url": f"https://placehold.co/720x320/eef2ff/1e293b?text={quote_plus(clean_title)}",
            "audio_summary_url": "",
            "prerequisite_ids": [],
            "recommended_format": recommended_format,
            "mermaid_code": mermaid,
            "animation_steps": steps,
            "chunks": chunks,
            "visual_slides": slides,
            "glossary_terms": parsed.get("glossary_terms", []),
            "related_videos": [
                {
                    "title": f"{clean_title} Visual Guide",
                    "channel": "YouTube Visual Search",
                    "url": f"https://www.youtube.com/results?search_query={q_encoded}+explained",
                    "embed_url": "",
                    "duration": "Search",
                }
            ],
        }
    else:
        # Deterministic sentence chunker fallback
        sentences = [s.strip() for s in re.split(r"(?<=[.!?])\s+", excerpt) if len(s.strip()) > 10]
        if not sentences:
            sentences = [excerpt or f"Study notes for {clean_title}."]
        grouped = [
            " ".join(sentences[i : i + 2]) for i in range(0, min(len(sentences), 8), 2)
        ]
        chunks = [
            {
                "id": f"{slug}-n-{i+1}",
                "text": grp,
                "audio_cue": "Read one calm sentence at a time.",
            }
            for i, grp in enumerate(grouped)
        ]
        concept = _deterministic_topic_concept(clean_title, recommended_format)
        concept["id"] = f"notes-{slug}"
        concept["subject"] = "Uploaded Notes"
        concept["unit"] = "Personal Study Guide"
        concept["chunks"] = chunks

    online_img = await find_online_diagram(clean_title)
    if online_img:
        concept["visual_diagram_url"] = online_img
        concept["visual_source"] = "online_image"
        concept["mermaid_code"] = ""
    else:
        concept["visual_source"] = "mermaid_fallback"
    concept["online_visual_reference"] = await _fetch_online_visual_reference(clean_title)
    return concept


async def build_dynamic_topic_concept(
    topic_query: str,
    recommended_format: str = "visual_first",
) -> dict:
    slug = _slugify_topic(topic_query)
    if slug in _DYNAMIC_TOPIC_CACHE:
        cached = copy.deepcopy(_DYNAMIC_TOPIC_CACHE[slug])
        cached["recommended_format"] = recommended_format
        return cached

    concept = await _llm_topic_concept(topic_query, recommended_format)
    if concept is None:
        concept = _deterministic_topic_concept(topic_query, recommended_format)

    online_img = await find_online_diagram(topic_query)
    if online_img:
        concept["visual_diagram_url"] = online_img
        concept["visual_source"] = "online_image"
        concept["mermaid_code"] = ""
    else:
        concept["visual_source"] = "mermaid_fallback"

    concept["online_visual_reference"] = await _fetch_online_visual_reference(
        topic_query
    )
    _DYNAMIC_TOPIC_CACHE[slug] = copy.deepcopy(concept)
    return concept
