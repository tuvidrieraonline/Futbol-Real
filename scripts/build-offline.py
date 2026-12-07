"""Bundle the dependency-free ES modules into an offline, single-file game."""
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
html = (ROOT / 'index.html').read_text(encoding='utf-8')
css = (ROOT / 'src/style.css').read_text(encoding='utf-8')
modules = []
for name in ('season', 'core', 'match', 'game'):
    source = (ROOT / 'src' / f'{name}.js').read_text(encoding='utf-8')
    exports = re.findall(r'^export (?:function|const)\s+(\w+)', source, re.MULTILINE)
    source = re.sub(
        r"^import \{([^}]+)\} from './(\w+)\.js';\s*$",
        lambda match: f"const {{{match.group(1)}}} = {match.group(2)}Module;\n",
        source, flags=re.MULTILINE,
    )
    source = re.sub(r'^export\s+', '', source, flags=re.MULTILINE)
    if re.search(r'^import |^export ', source, flags=re.MULTILINE):
        raise ValueError(f'Unexpected module syntax in {name}.js')
    modules.append(
        f"const {name}Module = (() => {{\n{source}\nreturn {{{', '.join(exports)}}};\n}})();"
    )

html = html.replace('<link rel="stylesheet" href="src/style.css">',
                    '<style>' + css.replace('</style>', '<\\/style>') + '</style>')
html = html.replace('<script type="module" src="src/game.js"></script>',
                    '<script>\n' + '\n'.join(modules).replace('</script>', '<\\/script>') + '\n</script>')
output = ROOT / 'dist' / 'Futbol-Real.html'
output.parent.mkdir(exist_ok=True)
output.write_text(html, encoding='utf-8')
print(output)
