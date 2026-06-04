# 🎞️ The Nostalgia Engine

> An AI-powered nostalgia experience — describe a memory, era, or feeling, and the engine reconstructs it through curated music, visuals, trivia, and storytelling.

![Python](https://img.shields.io/badge/Python-3.10+-blue?style=flat-square&logo=python)
![Groq](https://img.shields.io/badge/Groq-LLaMA-purple?style=flat-square)
![Flask](https://img.shields.io/badge/Flask-Backend-black?style=flat-square&logo=flask)

---

## 📌 Overview

The Nostalgia Engine takes a user's description of a memory, decade, or cultural moment and uses an LLM to reconstruct the full sensory and emotional context of that era — generating curated music recommendations, period-appropriate trivia, descriptive storytelling, and mood-matching visuals. It's part creative tool, part time machine.

---

## 🧠 Architecture

```
User Input
e.g. "90s Bollywood summer, childhood, Doordarshan"
        │
        ▼
  Era + Mood Extraction
  (LLM parses decade, culture, emotion)
        │
        ▼
  Groq API (LLaMA-3)
  Multi-output generation:
  ┌──────────────────────────────────────┐
  │  🎵 Music Picks (era-appropriate)    │
  │  📖 Narrative / Memory Story         │
  │  🎯 Trivia (era facts & pop culture) │
  │  🎨 Visual Mood Description          │
  └──────────────────────────────────────┘
        │
        ▼
  Flask Dashboard
  (Assembled nostalgia experience)
```

---

## 🗂️ Project Structure

```
The-nostalgia-engine/
├── backend/
│   ├── app.py                    # Flask entry point
│   ├── engine.py                 # Core nostalgia generation logic
│   ├── prompt_builder.py         # Multi-output prompt construction
│   └── groq_client.py            # Groq API wrapper
├── frontend/
│   ├── templates/
│   │   └── index.html            # Nostalgia experience UI
│   └── static/
│       ├── style.css             # Retro-inspired dark theme
│       └── app.js
├── .env
├── requirements.txt
└── README.md
```

---

## ⚙️ Setup & Installation

### Prerequisites

- Python 3.10+
- Groq API key ([Get one here](https://console.groq.com/))

### 1. Clone the Repository

```bash
git clone https://github.com/LUNAR-ARC/The-nostalgia-engine.git
cd The-nostalgia-engine
```

### 2. Create Virtual Environment

```bash
python -m venv venv
venv\Scripts\activate
```

### 3. Install Dependencies

```bash
pip install -r requirements.txt
```

**Key dependencies:**

```
flask
groq
python-dotenv
flask-cors
```

### 4. Configure Environment

```env
GROQ_API_KEY=your_groq_api_key_here
```

---

## 🚀 Running The Nostalgia Engine

```bash
python backend/app.py
```

Navigate to `http://localhost:5000`. Describe your memory or era and let the engine reconstruct it.

---

## 🕰️ Example Inputs

| Input | What the Engine Generates |
|---|---|
| `"90s Bollywood, childhood summer, Doordarshan"` | Shah Rukh Khan era music, DD National trivia, summer afternoon narrative |
| `"2000s hip-hop, NYC, mixtape era"` | Jay-Z / Eminem era picks, mixtape culture facts, street-level storytelling |
| `"80s arcade, after school, neon lights"` | Synthwave recommendations, Pac-Man era trivia, pixelated nostalgia narrative |
| `"early 2010s internet, Tumblr, indie music"` | Lana Del Rey / The xx era, Tumblr culture trivia, late night bedroom aesthetic |

---

## 📡 API Reference

### `POST /generate`

**Request:**
```json
{
  "memory": "90s Bollywood summer, childhood, Doordarshan evenings",
  "intensity": "deep"
}
```

**Response:**
```json
{
  "era": "1990s Bollywood",
  "music": [
    {
      "song": "Tujhe Dekha To",
      "artist": "Lata Mangeshkar / Kumar Sanu",
      "reason": "Quintessential 90s Bollywood romance, evokes warm summer nostalgia."
    }
  ],
  "narrative": "The ceiling fan whirred lazily as Doordarshan's signature tune marked the beginning of the evening broadcast...",
  "trivia": [
    "DD National launched its color broadcast in 1982 but became a household staple through the 90s.",
    "DDLJ (1995) ran for over 25 years continuously in Mumbai's Maratha Mandir cinema."
  ],
  "mood_visual": "Warm amber light, a transistor radio on a windowsill, the smell of rain on hot asphalt."
}
```

---

## 🧩 Tech Stack

| Layer | Technology |
|---|---|
| AI Engine | Groq API (LLaMA-3) |
| Backend | Flask |
| Frontend | HTML/CSS/JS (Retro dark theme) |

---

## 📄 License

MIT License. See `LICENSE` for details.
