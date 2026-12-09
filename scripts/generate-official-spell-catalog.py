#!/usr/bin/env python3
"""Generate the Italian SRD 5.1 spell catalog used by Arcana Sheet.

The input is the official Italian SRD converted with `pdftotext -raw`.
This script is intentionally deterministic so the generated TypeScript can be
audited and regenerated without hand-editing hundreds of spell records.
"""

from __future__ import annotations

import json
import re
import sys
from pathlib import Path


CLASS_NAMES = {
    "bardo": "bard",
    "chierico": "cleric",
    "druido": "druid",
    "mago": "wizard",
    "paladino": "paladin",
    "ranger": "ranger",
    "stregone": "sorcerer",
    "warlock": "warlock",
}

SCHOOL_NAMES = {
    "Abiurazione": "Abiurazione",
    "Ammaliamento": "Ammaliamento",
    "Divinazione": "Divinazione",
    "Evocazione": "Evocazione",
    "Illusione": "Illusione",
    "Invocazione": "Invocazione",
    "Necromanzia": "Necromanzia",
    "Trasmutazione": "Trasmutazione",
}


def clean_lines(text: str) -> list[str]:
    result: list[str] = []
    for raw in text.splitlines():
        line = " ".join(raw.replace("\x0c", "").split())
        if not line or line.startswith("Rivendita vietata."):
            continue
        result.append(line)
    return result


def parse_lists(lines: list[str]) -> dict[str, dict[str, object]]:
    start = lines.index("Liste degli incantesimi") + 1
    end = lines.index("Descrizioni degli incantesimi")
    catalog: dict[str, dict[str, object]] = {}
    current_class = ""
    current_level: int | None = None
    class_heading = re.compile(r"^Incantesimi da (bardo|chierico|druido|mago|paladino|ranger|stregone|warlock)$", re.I)
    level_heading = re.compile(r"^(Trucchetti \(livello 0\)|([1-9])° livello)$")

    for line in lines[start:end]:
        class_match = class_heading.match(line)
        if class_match:
            current_class = CLASS_NAMES[class_match.group(1).lower()]
            current_level = None
            continue
        level_match = level_heading.match(line)
        if level_match:
            current_level = 0 if line.startswith("Trucchetti") else int(level_match.group(2))
            continue
        if not current_class or current_level is None:
            continue
        item = catalog.setdefault(line, {"level": current_level, "classes": []})
        if item["level"] != current_level:
            raise ValueError(f"Livello incoerente per {line}")
        item["classes"].append(current_class)
    return catalog


def parse_descriptions(lines: list[str], catalog: dict[str, dict[str, object]]) -> None:
    start = lines.index("Descrizioni degli incantesimi") + 1
    names = set(catalog)
    positions = [(i, line) for i, line in enumerate(lines[start:], start) if line in names]
    for index, (pos, name) in enumerate(positions):
        block_end = positions[index + 1][0] if index + 1 < len(positions) else len(lines)
        block = lines[pos + 1:block_end]
        school_line = next((line for line in block[:5] if any(line.startswith(s) or line.endswith(s) for s in SCHOOL_NAMES)), "")
        school = next((value for key, value in SCHOOL_NAMES.items() if school_line.startswith(key) or school_line.endswith(key)), "Magia")
        casting = next((line.split(":", 1)[1].strip() for line in block if line.startswith("Tempo di lancio:")), "1 azione")
        range_value = next((line.split(":", 1)[1].strip() for line in block if line.startswith("Gittata:")), "—")
        duration = next((line.split(":", 1)[1].strip() for line in block if line.startswith("Durata:")), "Istantanea")
        ritual = "rituale" in school_line.lower()
        concentration = "concentrazione" in duration.lower()

        description_start = 0
        for i, line in enumerate(block):
            if line.startswith("Durata:"):
                description_start = i + 1
                break
        description_lines: list[str] = []
        for line in block[description_start:]:
            if line.startswith("Ai livelli superiori."):
                break
            description_lines.append(line)
            if len(" ".join(description_lines)) >= 430:
                break
        description = " ".join(description_lines)
        description = re.sub(r"\s+", " ", description).strip()
        if len(description) > 460:
            description = description[:457].rsplit(" ", 1)[0] + "…"
        catalog[name].update({
            "school": school,
            "casting": casting,
            "range": range_value,
            "duration": duration,
            "ritual": ritual,
            "concentration": concentration,
            "text": description or "Incantesimo descritto nel System Reference Document 5.1.",
        })


def emit(catalog: dict[str, dict[str, object]], destination: Path) -> None:
    ordered = sorted(catalog.items(), key=lambda item: (int(item[1]["level"]), item[0].casefold()))
    payload = json.dumps(
        [dict(name=name, source="SRD 5.1", **data) for name, data in ordered],
        ensure_ascii=False,
        separators=(",", ":"),
    )
    destination.write_text(
        "// Generated from the official Italian SRD 5.1 (CC BY 4.0).\n"
        "import type { Spell } from \"./data\";\n\n"
        f"export const officialSrdSpells: Spell[] = {payload};\n",
        encoding="utf-8",
    )


def main() -> None:
    if len(sys.argv) != 3:
        raise SystemExit("usage: generate-official-spell-catalog.py INPUT.txt OUTPUT.ts")
    lines = clean_lines(Path(sys.argv[1]).read_text(encoding="utf-8"))
    catalog = parse_lists(lines)
    parse_descriptions(lines, catalog)
    emit(catalog, Path(sys.argv[2]))
    print(f"Generated {len(catalog)} SRD spells")


if __name__ == "__main__":
    main()
