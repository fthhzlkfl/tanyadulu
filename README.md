# TanyaDulu 🍜

*"Ask first."* Know what's in your food before you order.

Check Malaysian, Singaporean and international dishes against your allergies, diet and health goals. You get a Green / Amber / Red card, the hidden ingredients to watch for, and a big-text question in Bahasa Melayu to show the vendor. See [SPEC.md](SPEC.md) for every design decision.

## Run locally

```bash
npm install
npm run dev            # http://localhost:5173
```

The 108 curated dishes work without any backend. **"Check with AI" needs the Python backend running too.** After the one-time setup below, start both together with:

```bash
npm run dev:full
```

One-time setup for the AI backend (and to run it on its own):

```bash
py -3 -m venv .venv
.venv\Scripts\python -m pip install -r requirements.txt uvicorn
set GEMINI_API_KEY=your-key
.venv\Scripts\python -m uvicorn api.index:app --port 8000
```

Vite forwards `/api` requests to port 8000.

## Tests

```bash
npm test               # 82 tests: verdict rules, search, profiles and full user flows
npm run check-data     # validates all 108 dishes (fields, tags, sources)
```

## Deploy to Vercel (free)

1. Get a free Gemini API key at **aistudio.google.com** → *Get API key*.
2. Push this folder to a new GitHub repository.
3. On **vercel.com**, choose *Add New → Project*, import the repo, and keep the detected **Vite** settings.
4. Under *Settings → Environment Variables*, add `GEMINI_API_KEY`, then redeploy.
5. Check `https://<your-app>.vercel.app/api/health`. It should show `"ai": true`.

## Add and verify sources (before submitting)

```bash
set GEMINI_API_KEY=your-key
.venv\Scripts\python scripts\add_sources.py
```

For each dish, the script prints Gemini's SUPPORTED / NOT SUPPORTED check of our ingredient claims, plus the links. Open the links, fix any wrong claims in `src/data/dishes.json`, and set `"verified": true`. `npm run check-data` shows how many dishes are verified.

## Structure

```
src/lib/verdict.js      the only place colours are decided (getVerdict)
src/lib/taxonomy.js     allergens, diets, health goals → ingredient tags, Malay phrases
src/data/dishes.json    108 curated dishes in 14 cuisines
src/components/         Onboarding, Home (search/voice/AI), Result, VendorScreen, Settings
api/index.py            FastAPI: POST /api/check-dish (Gemini, JSON mode; no web sources on the free tier)
scripts/                check-data.js, add_sources.py
```
