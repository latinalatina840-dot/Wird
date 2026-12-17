"""Build the unmodified reference text from Al Quran Cloud (Tanzil simple edition)."""
import json
from pathlib import Path
import urllib.request
URL = "https://api.alquran.cloud/v1/quran/quran-simple"
request = urllib.request.Request(URL, headers={"User-Agent": "Wird-Quran/2.0"})
with urllib.request.urlopen(request, timeout=120) as response:
    payload = json.load(response)
assert payload["code"] == 200
pages = {str(i): [] for i in range(1, 605)}
seen = set()
for surah in payload["data"]["surahs"]:
    for ayah in surah["ayahs"]:
        key = f'{surah["number"]}:{ayah["numberInSurah"]}'
        assert key not in seen and ayah["text"].strip()
        seen.add(key)
        pages[str(ayah["page"])].append({"key": key, "text": ayah["text"]})
assert len(seen) == 6236 and all(pages.values())
assert pages["1"][0]["key"] == "1:1" and pages["604"][-1]["key"] == "114:6"
Path("assets").mkdir(exist_ok=True)
Path("assets/recitation.json").write_text(json.dumps({
    "source": "https://alquran.cloud/api",
    "text_source": "https://tanzil.net/",
    "edition": "quran-simple",
    "pages": pages,
}, ensure_ascii=False), encoding="utf-8")
