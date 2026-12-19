import json
from pathlib import Path

from cardtracker.adapters.inbound.http.app import create_app

schema_path = Path(__file__).resolve().parents[1] / "openapi.json"
schema_path.write_text(
    json.dumps(create_app().openapi(), indent=2, sort_keys=True) + "\n",
    encoding="utf-8",
)
