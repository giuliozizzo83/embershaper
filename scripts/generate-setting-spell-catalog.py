#!/usr/bin/env python3
"""Generate official setting/sourcebook spell metadata, excluding adventures."""

from __future__ import annotations

import html
import json
import re
import sys
from pathlib import Path


SOURCES = {
    # Acquisitions Incorporated is an official setting/sourcebook, not a module.
    **{slug: "Acquisitions Incorporated" for slug in ["distort-value","fast-friends","gift-of-gab","incite-greed","jims-glowing-coin","jims-magic-missile","motivational-speech"]},
    **{slug: "Explorer's Guide to Wildemount" for slug in ["sapping-sting","gift-of-alacrity","magnify-gravity","fortunes-favor","immovable-object","wristpocket","pulse-wave","gravity-sinkhole","temporal-shunt","gravity-fissure","tether-essence","dark-star","reality-break","ravenous-void","time-ravage"]},
    **{slug: "Fizban's Treasury of Dragons" for slug in ["nathairs-mischief","rimes-binding-ice","ashardalons-stride","raulothims-psychic-lance","summon-draconic-spirit","fizbans-platinum-shield","draconic-transformation"]},
    **{slug: "Strixhaven: A Curriculum of Chaos" for slug in ["borrowed-knowledge","kinetic-jaunt","silvery-barbs","vortex-warp","wither-and-bloom"]},
    **{slug: "Spelljammer: Astral Adventurer's Guide" for slug in ["air-bubble","create-spelljamming-helm"]},
    **{slug: "The Book of Many Things" for slug in ["antagonize","spirit-of-death","spray-of-cards"]},
    **{slug: "Planescape: Adventures in the Multiverse" for slug in ["gate-seal","warp-sense"]},
    "encode-thoughts": "Guildmasters' Guide to Ravnica",
}

SCHOOLS = {"Abjuration":"Abiurazione","Conjuration":"Evocazione","Divination":"Divinazione","Enchantment":"Ammaliamento","Evocation":"Invocazione","Illusion":"Illusione","Necromancy":"Necromanzia","Transmutation":"Trasmutazione"}


def class_map(paths: list[str]) -> dict[str, list[str]]:
    result: dict[str, list[str]] = {}
    for path in paths:
        key = Path(path).stem.removeprefix("spells-")
        for slug in re.findall(r'href="/spell:([^"#]+)"', Path(path).read_text(encoding="utf-8")):
            result.setdefault(slug, []).append(key)
    return result


def spell_rows(page: str) -> dict[str, dict[str, object]]:
    result = {}
    markers = list(re.finditer(r'<div id="wiki-tab-0-([0-9])"', page))
    for i, marker in enumerate(markers):
        level = int(marker.group(1)); end = markers[i+1].start() if i+1 < len(markers) else len(page)
        section = page[marker.end():end]
        for row in re.findall(r'<tr>(.*?)</tr>', section, re.S):
            match = re.search(r'href="/spell:([^"]+)"[^>]*>([^<]+)</a>', row)
            cells = [" ".join(re.sub(r'<[^>]+>', ' ', cell).split()) for cell in re.findall(r'<td>(.*?)</td>', row, re.S)]
            if not match or len(cells) < 5: continue
            slug, name = match.group(1), html.unescape(match.group(2))
            result[slug] = {"name":name,"level":level,"school":SCHOOLS.get(cells[1],cells[1]),"casting":cells[2],"range":cells[3],"duration":cells[4],"concentration":"Concentration" in cells[4],"ritual":" R" in cells[2]}
    return result


def main() -> None:
    page = Path(sys.argv[1]).read_text(encoding="utf-8")
    rows = spell_rows(page); classes = class_map(sys.argv[3:]); output = []
    for slug, source in SOURCES.items():
        if slug not in rows: continue
        item = rows[slug]
        item.update({"classes":sorted(set(classes.get(slug, ["wizard"]))),"text":"Incantesimo ufficiale non SRD: consulta il manuale indicato per il testo completo.","source":source})
        output.append(item)
    output.sort(key=lambda spell:(spell["level"],str(spell["name"]).casefold()))
    Path(sys.argv[2]).write_text("// Generated metadata; proprietary rules text is intentionally not reproduced.\nimport type { Spell } from \"./data\";\n\nexport const officialSettingSpells: Spell[] = "+json.dumps(output,ensure_ascii=False,separators=(",",":"))+";\n",encoding="utf-8")
    print(f"Generated {len(output)} setting spells; missing {sorted(set(SOURCES)-set(rows))}")


if __name__ == "__main__": main()
