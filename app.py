import os
from functools import lru_cache
from pathlib import Path

from flask import Flask, abort, jsonify, request, send_from_directory
from flask_cors import CORS
from transformers import pipeline

BASE_DIR = Path(__file__).resolve().parent
FRONTEND_DIR = BASE_DIR / "frontend"
MODEL_NAME = os.getenv("MODEL_NAME", "Helsinki-NLP/opus-mt-en-hi")
MAX_INPUT_CHARS = int(os.getenv("MAX_INPUT_CHARS", "2000"))
MAX_OUTPUT_TOKENS = int(os.getenv("MAX_OUTPUT_TOKENS", "256"))

app = Flask(__name__, static_folder=str(FRONTEND_DIR), static_url_path="")

allowed_origins = os.getenv("CORS_ORIGINS", "*")
CORS(app, resources={r"/api/*": {"origins": allowed_origins}})


@lru_cache(maxsize=1)
def get_translator():
    # Lazy load the model on first request to speed up startup.
    return pipeline("translation", model=MODEL_NAME)


@app.get("/api/health")
def health():
    return jsonify(
        {
            "status": "ok",
            "model": MODEL_NAME,
            "max_input_chars": MAX_INPUT_CHARS,
        }
    )


@app.post("/api/translate")
def translate():
    payload = request.get_json(silent=True) or {}
    text = (payload.get("text") or "").strip()
    source_lang = (payload.get("source_lang") or "en").lower()
    target_lang = (payload.get("target_lang") or "hi").lower()

    if not text:
        return jsonify({"error": "text is required"}), 400

    if len(text) > MAX_INPUT_CHARS:
        return (
            jsonify(
                {
                    "error": f"text is too long (max {MAX_INPUT_CHARS} characters)",
                }
            ),
            400,
        )

    if source_lang != "en" or target_lang != "hi":
        return jsonify({"error": "only en -> hi is currently supported"}), 400

    try:
        translator = get_translator()
        output = translator(text, max_length=MAX_OUTPUT_TOKENS)
        translated_text = output[0]["translation_text"]
    except Exception as exc:
        app.logger.exception("translation_error")
        return jsonify({"error": "translation failed", "details": str(exc)}), 500

    return jsonify(
        {
            "translation": translated_text,
            "translated_text": translated_text,
            "source_lang": source_lang,
            "target_lang": target_lang,
            "model": MODEL_NAME,
        }
    )


@app.get("/")
def root_index():
    return send_from_directory(FRONTEND_DIR, "index.html")


@app.get("/<path:path>")
def static_proxy(path: str):
    if path.startswith("api/"):
        abort(404)

    file_path = FRONTEND_DIR / path
    if file_path.exists():
        return send_from_directory(FRONTEND_DIR, path)
    return send_from_directory(FRONTEND_DIR, "index.html")


if __name__ == "__main__":
    host = os.getenv("HOST", "0.0.0.0")
    port = int(os.getenv("PORT", "5000"))
    debug = os.getenv("FLASK_DEBUG", "0") == "1"
    app.run(host=host, port=port, debug=debug)
