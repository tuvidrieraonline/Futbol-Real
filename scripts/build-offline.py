"""Bundle the current game and its installed Three.js dependency into offline HTML."""
from pathlib import Path
import base64
import subprocess
import tempfile

ROOT = Path(__file__).resolve().parents[1]
html = (ROOT / 'index.html').read_text(encoding='utf-8')
css = (ROOT / 'src/style.css').read_text(encoding='utf-8')
with tempfile.TemporaryDirectory() as folder:
    output_js = Path(folder) / 'game.js'
    subprocess.run([str(ROOT / 'node_modules/.bin/esbuild'), str(ROOT / 'src/game.js'), '--bundle', '--format=iife', '--target=es2020', '--minify', f'--outfile={output_js}'], check=True)
    code = output_js.read_text(encoding='utf-8')
html = html.replace('<link rel="stylesheet" href="src/style.css">', '<style>' + css.replace('</style>', '<\\/style>') + '</style>')
html = html.replace('<script type="importmap">{"imports":{"three":"./node_modules/three/build/three.module.js","three/addons/":"./node_modules/three/examples/jsm/"}}</script>', '')
model = ROOT / 'assets/models/makehuman-hm08.glb'
asset = 'globalThis.__FR_HUMAN_GLB__="data:model/gltf-binary;base64,' + base64.b64encode(model.read_bytes()).decode('ascii') + '";\n' if model.exists() else ''
html = html.replace('<script type="module" src="src/game.js"></script>', '<script>\n' + asset + code.replace('</script>', '<\\/script>') + '\n</script>')
output = ROOT / 'dist' / 'Futbol-Real.html'
output.parent.mkdir(exist_ok=True)
output.write_text(html, encoding='utf-8')
print(output)
