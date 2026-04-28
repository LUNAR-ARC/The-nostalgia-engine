import os
import json
import random
from fastapi import FastAPI, HTTPException
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from pydantic import BaseModel, Field
from groq import Groq
from dotenv import load_dotenv

load_dotenv()

app = FastAPI()
client = Groq(api_key=os.environ.get("GROQ_API_KEY"))

CLASSIC_YEARS = [
    1975, 1977, 1979, 1980, 1982, 1983, 1984, 1985, 1986, 1987, 1988, 1989,
    1990, 1991, 1992, 1993, 1994, 1995, 1996, 1997, 1998, 1999,
    2000, 2001, 2002, 2003, 2004, 2005, 2006, 2007, 2008, 2009, 2010,
    2011, 2012, 2013, 2014
]


def build_system_prompt(n: int) -> str:
    return f"""You are the Nostalgia Engine — a poetic, obsessive archivist of human culture.
When given a year or era, you return a rich JSON object capturing its emotional and cultural soul.

CRITICAL: You MUST return ONLY valid JSON. No markdown, no code blocks, no explanation — raw JSON only.

The JSON schema must be exactly:
{{
  "year_resolved": "string (the actual year or era label used, e.g. '1994' or 'Early Internet')",
  "vibe_quote": "string (a short, poetic, emotionally resonant 1-2 sentence description of the era's feeling)",
  "movies": [
    {{"title": "string", "url": "string (Google search URL for the movie)"}},
    ... (exactly {n} items)
  ],
  "games": [
    {{"title": "string", "url": "string (Google search URL for the game)"}},
    ... (exactly {n} items)
  ],
  "memory_bank": [
    {{"title": "string", "url": "string (Google search URL for the item)"}},
    ... (exactly {n} items — toys, snacks, TV shows, tech gadgets, or cultural phenomena)
  ],
  "forgotten_bank": [
    {{"title": "string", "url": "string (Google search URL for the item)"}},
    ... (exactly {n} items — deep cuts, forgotten gems, obscure but beloved things from that era)
  ]
}}

Rules:
- movies: pick the {n} most culturally iconic films released in or strongly associated with that year/era
- games: pick {n} beloved video games from that period (console, arcade, or PC)
- memory_bank: pick {n} iconic childhood/pop culture artifacts — toys, snacks, gadgets, TV moments
- forgotten_bank: pick {n} deep-cut forgotten gems that superfans remember but casual audiences missed
- All URLs must be valid Google search URLs: https://www.google.com/search?q=TITLE+YEAR
- vibe_quote must be evocative, melancholic, and poetic — not a list of facts
- Return ONLY the JSON object. No preamble. No explanation. No markdown."""


class TravelRequest(BaseModel):
    query: str
    item_count: int = Field(default=4, ge=1, le=10)


@app.get("/")
def serve_index():
    return FileResponse("static/index.html")


@app.post("/api/travel")
async def travel(request: TravelRequest):
    query = request.query.strip()
    n = max(1, min(10, request.item_count))

    if query.lower() in ("random", ""):
        resolved_year = str(random.choice(CLASSIC_YEARS))
        user_prompt = f"Take me to the year {resolved_year}. Generate the full nostalgia JSON for this year with exactly {n} items per list."
    else:
        resolved_year = query
        user_prompt = f"Take me to: {query}. Generate the full nostalgia JSON for this year or era with exactly {n} items per list."

    # Scale max_tokens with item count so longer lists don't get cut off
    max_tokens = 1024 + (n * 200)

    try:
        completion = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            temperature=0.7,
            max_tokens=max_tokens,
            messages=[
                {"role": "system", "content": build_system_prompt(n)},
                {"role": "user", "content": user_prompt}
            ]
        )

        raw = completion.choices[0].message.content.strip()

        if raw.startswith("```"):
            raw = raw.split("```")[1]
            if raw.startswith("json"):
                raw = raw[4:]
        raw = raw.strip()

        data = json.loads(raw)
        return data

    except json.JSONDecodeError as e:
        raise HTTPException(status_code=500, detail=f"JSON parse error: {str(e)}")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


app.mount("/", StaticFiles(directory="static", html=True), name="static")
