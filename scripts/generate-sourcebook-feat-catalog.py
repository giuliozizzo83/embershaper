#!/usr/bin/env python3
"""Generate official supplement feat metadata without reproducing book text."""

from __future__ import annotations

import json
import re
import sys
from html.parser import HTMLParser
from pathlib import Path


SOURCES = {
    "Xanathar´s Guide to Everything": "Xanathar's Guide to Everything",
    "Tasha´s Cauldron of Everything": "Tasha's Cauldron of Everything",
    "Fizban´s Treasury of Dragons": "Fizban's Treasury of Dragons",
    "Glory of the Giants": "Bigby Presents: Glory of the Giants",
}


class Parser(HTMLParser):
    def __init__(self) -> None:
        super().__init__(); self.table = self.body = self.row_open = self.cell = False
        self.rows: list[list[str]] = []; self.row: list[str] = []; self.buffer: list[str] = []
    def handle_starttag(self, tag, attrs):
        data = dict(attrs)
        if tag == "table" and data.get("id") == "liste": self.table = True
        elif self.table and tag == "tbody": self.body = True
        elif self.body and tag == "tr": self.row_open = True; self.row = []
        elif self.row_open and tag == "td": self.cell = True; self.buffer = []
    def handle_endtag(self, tag):
        if tag == "td" and self.cell: self.row.append(" ".join("".join(self.buffer).split())); self.cell = False
        elif tag == "tr" and self.row_open: self.rows.append(self.row); self.row_open = False
        elif tag == "tbody": self.body = False
        elif tag == "table": self.table = False
    def handle_data(self, data):
        if self.cell: self.buffer.append(data)


def main() -> None:
    parser = Parser(); parser.feed(Path(sys.argv[1]).read_text(encoding="utf-8"))
    feats = []
    for row in parser.rows:
        if len(row) < 5 or row[4] not in SOURCES: continue
        feats.append({
            "name": row[1], "prerequisite": "" if row[2] == "-" else row[2],
            "text": "Talento ufficiale non SRD: applica le scelte indicate e consulta il manuale per il testo completo.",
            "source": SOURCES[row[4]],
        })
    feats.sort(key=lambda feat: feat["name"].casefold())
    payload = json.dumps(feats, ensure_ascii=False, separators=(",", ":"))
    Path(sys.argv[2]).write_text(
        "// Generated metadata; proprietary rules text is intentionally not reproduced.\n"
        "import type { Feat } from \"./data\";\n\n"
        f"export const officialSourcebookFeats: Feat[] = {payload};\n",
        encoding="utf-8",
    )
    print(f"Generated {len(feats)} supplement feats")


if __name__ == "__main__": main()
