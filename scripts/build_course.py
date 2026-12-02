"""Merge content/dayN.json into data/course.js (window.COURSE) and validate it."""
import json, pathlib, sys
root = pathlib.Path(__file__).resolve().parent.parent
days, errors = [], []
for f in sorted((root / "content").glob("day*.json"), key=lambda p: int(p.stem[3:])):
    d = json.loads(f.read_text(encoding="utf-8"))
    n = d["day"]
    count = len(list((root / f"assets/slides/day{n}").glob("*.webp")))
    if len(d["slides"]) != count:
        errors.append(f"day{n}: {len(d['slides'])} slide entries vs {count} images")
    for q in d["quiz"] + [t for t in d["lab"]["tasks"] if t["type"] != "open"]:
        ans = q["answer"] if isinstance(q["answer"], list) else [q["answer"]]
        if any(a >= len(q["options"]) for a in ans):
            errors.append(f"day{n}: answer out of range in {q.get('q') or q.get('prompt')}")
    for u in d.get("updates", []):
        if any(not 1 <= s <= len(d["slides"]) for s in u["slides"]):
            errors.append(f"day{n}: update '{u['title']}' points at a missing slide")
    days.append(d)
if errors:
    sys.exit("\n".join(errors))
out = "window.COURSE = " + json.dumps({"reviewedOn": "December 2, 2026", "days": days}, ensure_ascii=False, separators=(",", ":")) + ";\n"
(root / "data/course.js").write_text(out, encoding="utf-8")
print(f"wrote data/course.js: {len(days)} days, {sum(len(d['slides']) for d in days)} slides")
