"""Optional Generative AI adapter. Falls back to deterministic evidence-based RCA."""
import os, json, logging
from pathlib import Path

from dotenv import load_dotenv

logger = logging.getLogger(__name__)

load_dotenv(Path(__file__).resolve().parent.parent / ".env")

def generate_analysis(metrics, evidence):
    api_key = os.getenv("AI_GATEWAY_API_KEY") or os.getenv("OPENAI_API_KEY")
    if not api_key:
        return None
    try:
        from openai import OpenAI
        base_url = os.getenv("AI_GATEWAY_BASE_URL")
        if not base_url and os.getenv("AI_GATEWAY_API_KEY"):
            base_url = "https://ai-gateway.vercel.sh/v1"
        client = OpenAI(api_key=api_key, base_url=base_url) if base_url else OpenAI(api_key=api_key)
        response = client.chat.completions.create(
            model=os.getenv("OPENAI_MODEL", "google/gemini-2.5-flash-lite"),
            temperature=0.2,
            response_format={"type": "json_object"},
            messages=[
                {"role": "system", "content": (
                    "You are an SRE incident analyst. Use only supplied metrics and evidence. "
                    "Do not claim certainty. Return JSON with diagnosis and recommendation. "
                    "Recommendations must be non-destructive and require human approval."
                )},
                {"role": "user", "content": json.dumps({"metrics": metrics, "evidence": evidence})}
            ]
        )
        data = json.loads(response.choices[0].message.content)
        if isinstance(data.get("diagnosis"), str) and isinstance(data.get("recommendation"), str):
            return data
    except Exception as exc:
        logger.warning("AI Gateway/OpenAI analysis failed; using deterministic RCA: %s", exc)
        return None
    return None
