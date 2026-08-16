import json
import os
from typing import Optional

import requests


GEMINI_ENDPOINT = (
    "https://generativelanguage.googleapis.com/v1beta/models/"
    "gemini-2.5-flash-lite:generateContent"
)

SYSTEM_PROMPT = """
You are OsteoSafe, an exercise-safety decision-support assistant.

Your task is NOT to diagnose a person and NOT to provide individualized medical treatment.
Evaluate only the movement described or the public exercise video provided.

The user wants a conservative osteoporosis-oriented safety classification:
- "safe": generally compatible with low-impact, supported, spine-sparing exercise guidance.
- "modify": potentially useful but needs changes such as reduced range/load, support, slower progression, or professional confirmation.
- "avoid": contains a movement pattern that general osteoporosis/spine-sparing guidance commonly advises against, especially loaded spinal flexion, loaded twisting, or inappropriate high impact.

Important:
1. Do not claim certainty about an individual's fracture risk.
2. Do not invent a diagnosis.
3. If the movement is ambiguous, choose "modify".
4. Give a short reason.
5. Give a short guideline explanation.
6. The source field should describe the type of general guidance used, not pretend to be a citation.
7. Return ONLY valid JSON.

JSON shape:
{
  "verdict": "safe" | "modify" | "avoid",
  "reason": "one or two concise sentences",
  "guideline": "one or two concise sentences",
  "term": "short movement feature that influenced the decision or null",
  "source": "general osteoporosis exercise guidance"
}
"""


def _extract_json(text: str) -> dict:
    text = text.strip()

    # Gemini should return JSON, but this protects against markdown fences.
    if text.startswith("```"):
        text = text.strip("`")
        if text.startswith("json"):
            text = text[4:].strip()

    start = text.find("{")
    end = text.rfind("}")
    if start == -1 or end == -1:
        raise ValueError("Gemini did not return JSON.")

    return json.loads(text[start : end + 1])


def classify_with_gemini(
    text: str = "",
    youtube_url: Optional[str] = None,
) -> dict:
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise RuntimeError("GEMINI_API_KEY is not configured.")

    prompt = SYSTEM_PROMPT

    if text:
        prompt += "\n\nExercise description / transcript:\n" + text[:30000]

    parts = [{"text": prompt}]

    if youtube_url:
        # Gemini supports public YouTube URLs as video input.
        parts.append(
            {
                "file_data": {
                    "file_uri": youtube_url,
                }
            }
        )

    payload = {
        "contents": [
            {
                "role": "user",
                "parts": parts,
            }
        ],
        "generationConfig": {
            "temperature": 0.1,
            "responseMimeType": "application/json",
        },
    }

    response = requests.post(
        GEMINI_ENDPOINT,
        headers={
            "x-goog-api-key": api_key,
            "Content-Type": "application/json",
        },
        json=payload,
        timeout=90,
    )

    if response.status_code >= 400:
        try:
            detail = response.json()
        except Exception:
            detail = response.text
        raise RuntimeError(f"Gemini API error {response.status_code}: {detail}")

    data = response.json()

    try:
        text_output = data["candidates"][0]["content"]["parts"][0]["text"]
    except (KeyError, IndexError) as exc:
        raise RuntimeError("Gemini returned no usable answer.") from exc

    result = _extract_json(text_output)

    if result.get("verdict") not in {"safe", "modify", "avoid"}:
        result["verdict"] = "modify"

    result.setdefault("reason", "The movement needs a closer safety review.")
    result.setdefault(
        "guideline",
        "When the movement is not clearly covered by general guidance, use a conservative approach and confirm with a clinician.",
    )
    result.setdefault("term", None)
    result.setdefault("source", "General osteoporosis exercise guidance")

    return result
