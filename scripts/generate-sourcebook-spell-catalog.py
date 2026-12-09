#!/usr/bin/env python3
"""Generate metadata for official non-SRD spells from consolidated indexes.

Only rule supplements are accepted here. Adventure-only, UA and third-party
entries are deliberately excluded.
"""

from __future__ import annotations

import html
import json
import re
import sys
from html.parser import HTMLParser
from pathlib import Path


ALLOWED_SOURCES = {
    "Xanathar´s Guide to Everything": "Xanathar's Guide to Everything",
    "Tasha´s Cauldron of Everything": "Tasha's Cauldron of Everything",
}
CORE_SOURCES = {"Player´s Handbook", "Player´s Handbook (SRD)", "Player´s Handbook (BR+)"}

SCHOOLS = {
    "abjuration": "Abiurazione", "conjuration": "Evocazione",
    "divination": "Divinazione", "enchantment": "Ammaliamento",
    "evocation": "Invocazione", "illusion": "Illusione",
    "necromancy": "Necromanzia", "transmutation": "Trasmutazione",
}


class TableParser(HTMLParser):
    def __init__(self) -> None:
        super().__init__()
        self.in_table = self.in_body = self.in_row = self.in_cell = False
        self.rows: list[list[str]] = []
        self.row: list[str] = []
        self.buffer: list[str] = []
        self.slug = ""
        self.row_slug = ""

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        data = dict(attrs)
        if tag == "table" and data.get("id") == "liste": self.in_table = True
        elif self.in_table and tag == "tbody": self.in_body = True
        elif self.in_body and tag == "tr": self.in_row = True; self.row = []; self.row_slug = ""
        elif self.in_row and tag == "td": self.in_cell = True; self.buffer = []
        elif self.in_cell and tag == "a":
            href = data.get("href") or ""
            match = re.search(r"vo=([^&]+)", href)
            if match: self.row_slug = match.group(1)

    def handle_endtag(self, tag: str) -> None:
        if tag == "td" and self.in_cell:
            self.row.append(" ".join("".join(self.buffer).split())); self.in_cell = False
        elif tag == "tr" and self.in_row:
            if self.row: self.rows.append([self.row_slug, *self.row])
            self.in_row = False
        elif tag == "tbody": self.in_body = False
        elif tag == "table": self.in_table = False

    def handle_data(self, data: str) -> None:
        if self.in_cell: self.buffer.append(data)


def class_spell_slugs(paths: list[str]) -> dict[str, list[str]]:
    mapping: dict[str, list[str]] = {}
    for path in paths:
        key = Path(path).stem.removeprefix("spells-")
        page = Path(path).read_text(encoding="utf-8")
        for slug in re.findall(r'href="/spell:([^"#]+)"', page):
            mapping.setdefault(slug, []).append(key)
    return mapping


def main() -> None:
    if len(sys.argv) < 4:
        raise SystemExit("usage: generate-sourcebook-spell-catalog.py AIDEDD.html OUTPUT.ts CLASS_PAGES...")
    parser = TableParser(); parser.feed(Path(sys.argv[1]).read_text(encoding="utf-8"))
    class_map = class_spell_slugs(sys.argv[3:])
    spells = []
    for row in parser.rows:
        if len(row) < 12:
            continue
        slug, _, name, level, school, casting, range_value, _, concentration, ritual, description, source = row[:12]
        classes = sorted(set(class_map.get(slug, [])))
        output_source = ALLOWED_SOURCES.get(source)
        if source in CORE_SOURCES and "artificer" in classes:
            classes = ["artificer"]
            output_source = "Player's Handbook"
        elif not output_source:
            continue
        if not classes:
            continue
        spells.append({
            "name": html.unescape(name), "level": int(level), "school": SCHOOLS.get(school.lower(), school.title()),
            "casting": casting, "range": range_value, "duration": "Vedi manuale",
            "concentration": bool(concentration), "ritual": bool(ritual), "classes": classes,
            "text": "Incantesimo ufficiale non SRD: consulta il manuale indicato per il testo completo.",
            "source": output_source,
        })
    spells.sort(key=lambda spell: (spell["level"], spell["name"].casefold()))
    payload = json.dumps(spells, ensure_ascii=False, separators=(",", ":"))
    Path(sys.argv[2]).write_text(
        "// Generated from consolidated indexes; descriptive text is intentionally not reproduced.\n"
        "import type { Spell } from \"./data\";\n\n"
        f"export const officialSourcebookSpells: Spell[] = {payload};\n",
        encoding="utf-8",
    )
    print(f"Generated {len(spells)} supplement spells")


if __name__ == "__main__": main()
