# AI Translator Setup

Full-stack English-to-Hindi translator using:
- Frontend: HTML/CSS/JS (`frontend/`)
- Backend: Flask API (`app.py`)
- Model: `Helsinki-NLP/opus-mt-en-hi`

## Project Structure

```text
aitranslator.setup/
|-- frontend/
|   |-- index.html
|   |-- styles.css
|   `-- app.js
|-- app.py
|-- requirements.txt
|-- .env.example
|-- render.yaml
`-- README.md
```

## API Endpoints

- `GET /api/health` -> health and config info
- `POST /api/translate` -> translation endpoint

### Translate Request

```json
{
  "text": "How are you?",
  "source_lang": "en",
  "target_lang": "hi"
}
```

### Translate Response

```json
{
  "translation": "आप कैसे हैं?",
  "translated_text": "आप कैसे हैं?",
  "source_lang": "en",
  "target_lang": "hi",
  "model": "Helsinki-NLP/opus-mt-en-hi"
}
```

## Local Setup

1. Create and activate virtual environment.

```bash
python -m venv .venv
# Windows PowerShell
.\.venv\Scripts\Activate.ps1
```

2. Install dependencies.

```bash
pip install -r requirements.txt
```

3. Optional: create `.env` from `.env.example`.

```bash
copy .env.example .env
```

4. Start server.

```bash
python app.py
```

5. Open app in browser:
- `http://localhost:5000`

## Environment Variables

- `MODEL_NAME` default: `Helsinki-NLP/opus-mt-en-hi`
- `MAX_INPUT_CHARS` default: `2000`
- `MAX_OUTPUT_TOKENS` default: `256`
- `CORS_ORIGINS` default: `*`
- `HOST` default: `0.0.0.0`
- `PORT` default: `5000`
- `FLASK_DEBUG` default: `0`

## Deploy (Render)

This repo includes `render.yaml`:
- Build: `pip install -r requirements.txt`
- Start: `gunicorn app:app`

If frontend is served separately, set this before loading `frontend/app.js`:

```html
<script>
  window.TRANSLATOR_API_BASE = "https://your-api-domain.onrender.com";
</script>
```

## Notes

- Current backend supports only `en -> hi`.
- Model is lazy-loaded on first translation request.
- If model download is slow on first request, use `/api/health` to verify service is up first.
