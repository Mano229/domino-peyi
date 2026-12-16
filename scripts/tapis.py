"""Pré-rend chaque tapis de la boutique (fond CSS de TABLES dans game/src/legacy/02_data.js) en image,
pour que la vue assise 3D affiche exactement le même motif.  À relancer après l'ajout d'un tapis :

  node scripts/tables-json.cjs > /tmp/tables.json
  python3 scripts/tapis.py /tmp/tables.json

Sortie : game/public/tapis/<id>.jpg (720×260 px CSS, rendu ×2)."""
import asyncio, json, sys
from pathlib import Path
from playwright.async_api import async_playwright

OUT = Path(__file__).resolve().parent.parent / "game" / "public" / "tapis"


async def main(src: str) -> None:
    tables = json.load(open(src))
    OUT.mkdir(parents=True, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page(viewport={"width": 720, "height": 260}, device_scale_factor=2)
        for t in tables:
            await pg.set_content(f'<body style="margin:0"><div id="f" style="width:720px;height:260px;background:{t["bg"]}"></div>')
            await pg.wait_for_timeout(150)
            await pg.locator("#f").screenshot(path=str(OUT / f"{t['id']}.jpg"), type="jpeg", quality=86)
        await b.close()


asyncio.run(main(sys.argv[1] if len(sys.argv) > 1 else "/tmp/tables.json"))
