# 📖 LexiSpark (Dyslexia-Project)

> **An adaptive, dyslexia-friendly learning platform built specifically for 10th-grade students—turning dense textbooks into calm, interactive, multi-sensory study sessions.**

## 📑 Table of Contents

1. [About the Project](#-about-the-project)
2. [All Features, Modules & Functionalities](#-all-features-modules--functionalities)
   - [1. Dyslexia Reading Toolkit Module (`AdaptiveReader`)](#1-dyslexia-reading-toolkit-module-adaptivereader)
   - [2. Contextual Glossary Pop-Out Module](#2-contextual-glossary-pop-out-module)
   - [3. Interactive Learning & Curriculum Module](#3-interactive-learning--curriculum-module)
   - [4. AI Study Companion (`Sparky`) & Exam-Bridge Module](#4-ai-study-companion-sparky--exam-bridge-module)
   - [5. Calendar & Smart Day Planner Module](#5-calendar--smart-day-planner-module)
   - [6. Student Well-Being & Focus Module (`WellbeingMirror`)](#6-student-well-being--focus-module-wellbeingmirror)
   - [7. User Preferences & Clutter-Free Interface Module](#7-user-preferences--clutter-free-interface-module)
3. [Tech Stack](#-tech-stack)
4. [Project Structure](#-project-structure)
5. [Getting Started](#-getting-started)
   - [Prerequisites](#prerequisites)
   - [Installation](#installation)
6. [Usage](#-usage)
7. [Configuration](#-configuration)
8. [Testing](#-testing)
9. [Future Scope](#-future-scope)
10. [License](#-license)
11. [Contact & Support](#-contact--support)

---

## 🎯 About the Project

**LexiSpark (Dyslexia-Project)** is an adaptive study platform built exclusively for **students with dyslexia**, tailored to the Maharashtra 10th SSC curriculum (including Science & Technology and Algebra). Reading dense, black-on-white textbook pages can cause visual stress, fatigue, and anxiety. This project removes those barriers by adapting the textbook to the student—combining multi-sensory reading tools, interactive visuals, AI doubt-solving, smart planning, and emotional well-being support in one calm, distraction-free space.

### Why This Project Matters

* **Accessibility First:** Built from the ground up with dyslexia-friendly typography, low-contrast eye-strain tints, and single-goal-per-screen layouts.
* **Student Empowerment:** Gives students full control over how they read, listen to, and practice their syllabus independently.
* **Whole-Student Support:** Goes beyond reading tools by helping students plan their day, track their streaks, stay focused, and check in on their mood.

---

## ✨ All Features, Modules & Functionalities

Below is a complete list of every module, feature, and functionality implemented in this project, explained in simple words.

### 1. Dyslexia Reading Toolkit Module (`AdaptiveReader`)

This 6-tool reading kit makes textbook passages easier to see, track, and understand without eye strain.

* **Bionic Reading:** Bolds the first few letters of each word so the student's eyes can jump smoothly from word to word and read faster.
* **Movable Reading Ruler:** Adds a soft highlight bar that follows the line being read, preventing students from losing their place or skipping lines.
* **Syllable Splitting:** Breaks long or tricky words into smaller, bite-sized chunks (syllables) so they are much easier to sound out.
* **Karaoke Text-to-Speech (TTS):** Reads lessons out loud using natural neural voices (`edge_tts`) with a simple single-button play/pause control that stops automatically when closed.
* **Low-Contrast Eye-Strain Tints & Theme Switcher:** Lets students switch between gentle background colors and dark/light themes to stop bright white screens from hurting their eyes.
* **Bite-Size Text Chunking:** Breaks long walls of textbook text into short, manageable cards so students never feel overwhelmed.

### 2. Contextual Glossary Pop-Out Module

Helps students understand unfamiliar words instantly without losing their focus or leaving the lesson.

* **Click-to-Define Words:** Clicking on tricky, generic, or grammatical words (like *vertically*, *attracted*, or prepositions) opens a clean pop-out card right on the screen.
* **Pronunciation Guide:** Shows and helps students hear how the word is pronounced.
* **Topic-Grounded Explanations:** Explains what the word means specifically within the context of the current lesson rather than giving a confusing generic dictionary entry.

### 3. Interactive Learning & Curriculum Module

Turns static Maharashtra 10th SSC textbook chapters (Science & Technology, Algebra) into engaging, hands-on study sessions.

* **Rocket-Guided Learning Path:** Guides students step-by-step through each topic with clear visual progress so they always know what comes next.
* **Dynamic Interactive Models:** Visual, hands-on models that let students see and interact with science and math concepts instead of just reading about them.
* **Concept Maps & Understanding Graph:** Visual maps that show how different ideas in a chapter connect to one another.
* **Curated Topic Videos:** Embedded, topic-matched YouTube videos right inside the lesson for students who learn best by watching.
* **Formulas & Quizzes:** Clean formula cards and low-stress practice quizzes to help students test what they have learned.

### 4. AI Study Companion (`Sparky`) & Exam-Bridge Module

Gives students a friendly, always-available study buddy that stays strictly on-topic.

* **Sparky AI Mascot (Subject-Scoped RAG):** Students can ask doubts anytime, and Sparky answers using only their actual textbook syllabus—so answers stay accurate, simple, and relevant.
* **Exam-Bridge Mock Evaluator:** Lets students practice answering exam-style questions and gives helpful feedback to prepare them for board exams.

### 5. Calendar & Smart Day Planner Module

Helps students organize their study time without feeling stressed or buried under deadlines.

* **Smart Day Planner (`/planner`):** Helps students break their daily study goals into simple, realistic tasks.
* **Monthly Effort Heatmap (`/calendar`):** A visual calendar that lights up based on daily study effort, making progress easy to see at a glance.
* **Streak Calendar:** Tracks consecutive study days to build positive habits and keep students motivated.
* **Collapsible Deadlines:** Keeps upcoming tests and assignments neatly tucked away in a collapsible view so students can check them when needed without feeling anxious.

### 6. Student Well-Being & Focus Module (`WellbeingMirror`)

Supports the student's mental energy, emotional comfort, and concentration during study sessions.

* **Wellbeing Mirror (Mood Check-Ins):** Lets students check in on how they are feeling before or during study sessions so they can pace themselves kindly.
* **Custom Focus Timers:** Built-in study timers that help students work in short, comfortable bursts with regular breaks.
* **Web Audio Soundscapes:** Calming background audio generated right in the browser to block out noise and help students concentrate.
* **Distraction Plans:** Simple tools to help students notice distractions and gently get back on track.
* **Persistent Study Notes:** A dedicated space to jot down quick thoughts or reminders that stay saved automatically across sessions.

### 7. User Preferences & Clutter-Free Interface Module

Ensures the platform feels personal, calm, and effortless every time the student logs in.

* **Auto-Save Preferences:** Remembers the student's favorite reading tools, theme, notes, timers, and mood states across lessons.
* **Single-Goal-Per-Screen Design:** Removes unnecessary buttons and visual clutter so students can focus on one thing at a time.
* **Responsive Layout:** Works smoothly across laptops, desktops, and tablets.

---

## 🛠️ Tech Stack

| Category | Technology |
| :--- | :--- |
| **Frontend** | Next.js, React, TypeScript, Tailwind CSS |
| **Audio & Media** | Web Audio API (Focus Soundscapes), Edge TTS (`edge_tts`), YouTube Embeds |
| **Backend** | Python, FastAPI |
| **AI & RAG** | Google AI Studio (Gemini API), Subject-Scoped RAG Pipeline |
| **Database** | Supabase |
| **Deployment** | Vercel (Frontend), Render (Backend) |
| **Testing** | Playwright (End-to-End), Pytest (Backend API) |

---

## 📂 Project Structure

```
Dyslexia-project/
├── frontend/                   # Next.js & React (TypeScript) application
│   ├── app/                    # App routes (/planner, /calendar, lessons)
│   ├── components/             # AdaptiveReader, WellbeingMirror, Sparky, Models
│   └── styles/                 # Tailwind CSS & low-contrast accessibility themes
├── backend/                    # FastAPI (Python) server
│   ├── routers/                # /api/concepts, /api/glossary, /api/tts, etc.
│   ├── services/               # Gemini RAG, Exam-Bridge evaluator, Edge TTS
│   └── tests/                  # Pytest API test suite
├── e2e/                        # Playwright end-to-end browser tests
├── .env.example                # Example environment variables
├── .gitignore                  # Files ignored by Git
└── README.md                   # Project documentation
```

---

## 🚀 Getting Started

Follow these step-by-step instructions to set up and run the project locally.

### Prerequisites

* **Git** – [Download Git](https://git-scm.com/)
* **Node.js** (v18.0 or higher) – [Download Node.js](https://nodejs.org/)
* **Python** (v3.10 or higher) – [Download Python](https://www.python.org/)

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/your-username/Dyslexia-project.git
   cd Dyslexia-project
   ```

2. **Set up the Backend (FastAPI):**
   ```bash
   cd backend
   python -m venv venv
   source venv/bin/activate   # On Windows: venv\Scripts\activate
   pip install -r requirements.txt
   cp .env.example .env
   uvicorn main:app --reload
   ```

3. **Set up the Frontend (Next.js):**
   ```bash
   cd ../frontend
   npm install
   cp .env.example .env.local
   npm run dev
   ```

4. **Open in your browser:**
   Visit `http://localhost:3000` to start using the platform.

---

## 💻 Usage

1. **Choose a Subject & Lesson:** Pick a 10th SSC topic (Science & Technology or Algebra) and follow the rocket-guided learning path.
2. **Customize Your Reading View:** Open the **Dyslexia Reading Toolkit** to turn on Bionic Reading, the Reading Ruler, Syllable Splitting, low-contrast tints, or Karaoke TTS.
3. **Click Any Tricky Word:** Tap unfamiliar words to open the **Contextual Glossary Pop-Out** for pronunciation and a topic-specific explanation.
4. **Ask Sparky:** Use the **Sparky AI Companion** whenever you have a doubt or want to practice with the Exam-Bridge evaluator.
5. **Plan & Check In:** Visit `/planner` and `/calendar` to organize your day and view your effort heatmap, and use **Wellbeing Mirror** with focus timers and soundscapes to stay calm and centered.

---

## ⚙️ Configuration

Update your environment files with the required keys:

**Frontend (`.env.local`):**
```env
NEXT_PUBLIC_BACKEND_URL=http://localhost:8000
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

**Backend (`.env`):**
```env
GEMINI_API_KEY=your_google_gemini_api_key
SUPABASE_URL=your_supabase_url
SUPABASE_SERVICE_KEY=your_supabase_service_key
```

---

## 🧪 Testing

* **Backend API Tests (Pytest):**
  ```bash
  cd backend
  pytest
  ```
* **End-to-End Browser Tests (Playwright):**
  ```bash
  cd frontend
  npx playwright test
  ```

---

## 🔮 Future Scope

While the current version is focused entirely on providing core assistive, learning, planning, and well-being tools for students, the following enhancements are planned for future iterations:

* **Parental Control:** A dedicated dashboard and control system allowing parents to monitor learning progress, set reading goals, and manage accessibility settings *(not currently implemented)*.
* **Expanded SSC Curriculum:** Full coverage across all remaining 10th-grade subjects and chapters.
* **Multi-Language Support:** Expanding typography, glossaries, and Text-to-Speech capabilities to support regional and international languages.
* **Offline / Low-Bandwidth Study Packs:** Allowing students to download lessons and audio summaries for offline revision.
* **Browser Extension:** A lightweight extension to bring the 6-feature Dyslexia Reading Toolkit to any webpage.

---

## 📄 License

Distributed under the **MIT License**. See the `LICENSE` file for more information.

---

## 📬 Contact & Support

* **Project Maintainer:** [Your Name]
* **Email:** your.email@example.com
* **GitHub:** [@your-username](https://github.com/your-username)
* **Project Link:** [https://github.com/your-username/Dyslexia-project](https://github.com/your-username/Dyslexia-project)

*Built with ❤️ for a more accessible world.*
