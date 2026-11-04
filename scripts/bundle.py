"""Build a self-contained offline HTML from the static site."""
from pathlib import Path
import base64
import json
import sys

root = Path(__file__).resolve().parents[1] / 'public'
output = Path(sys.argv[1])
html = (root / 'index.html').read_text()
css = (root / 'studio.css').read_text()
script = (root / 'motion.js').read_text()
assets = {}
for name in ('fox', 'rabbit', 'panda'):
    assets[name] = 'data:image/png;base64,' + base64.b64encode(
        (root / 'assets' / f'{name}.png').read_bytes()
    ).decode('ascii')
    html = html.replace(f'assets/{name}.png', assets[name])
script = script.replace("image.src='assets/'+name+'.png'", 'image.src=embeddedAssets[name]')
script = 'const embeddedAssets=' + json.dumps(assets) + ';\n' + script
html = html.replace('<link rel="stylesheet" href="studio.css">', '<style>' + css + '</style>')
html = html.replace('<script src="motion.js"></script>', '<script>' + script + '</script>')
output.parent.mkdir(parents=True, exist_ok=True)
output.write_text(html)
print(output)
