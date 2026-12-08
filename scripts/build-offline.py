"""Bundle the dependency-free ES modules into an offline, single-file game."""
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
html = (ROOT / 'index.html').read_text(encoding='utf-8')
css = (ROOT / 'src/style.css').read_text(encoding='utf-8')
modules = []
for name in ('physics', 'season', 'competitions', 'economy', 'life', 'player-creator', 'core', 'ai', 'match', 'football', 'world', 'characters', 'render', 'architecture/event-bus', 'architecture/config', 'architecture/game-state', 'architecture/scene-manager', 'persistence', 'save-management', 'input', 'ui', 'audio', 'menu', 'settings', 'game'):
    source = (ROOT / 'src' / f'{name}.js').read_text(encoding='utf-8')
    exports = re.findall(r'^export (?:function|const)\s+(\w+)', source, re.MULTILINE)
    for names in re.findall(r'^export \{([^}]+)\};$', source, re.MULTILINE):
        exports.extend((parts[1] + ': ' + parts[0]) if len(parts := name.strip().split(' as ')) == 2 else parts[0] for name in names.split(','))
    source = re.sub(r'^export \{[^}]+\};\n', '', source, flags=re.MULTILINE)
    source = re.sub(
        r"^import \{([^}]+)\} from '(?:\./|\.\./)(?:architecture/)?([\w-]+)\.js';\s*$",
        lambda match: f"const {{{match.group(1)}}} = {match.group(2).replace('-', '_')}Module;\n",
        source, flags=re.MULTILINE,
    )
    source = re.sub(r'^export\s+', '', source, flags=re.MULTILINE)
    if re.search(r'^import |^export ', source, flags=re.MULTILINE):
        raise ValueError(f'Unexpected module syntax in {name}.js')
    modules.append(
        f"const {name.split('/')[-1].replace('-', '_')}Module = (() => {{\n{source}\nreturn {{{', '.join(exports)}}};\n}})();"
    )

html = html.replace('<link rel="stylesheet" href="src/style.css">',
                    '<style>' + css.replace('</style>', '<\\/style>') + '</style>')
html = html.replace('<script type="module" src="src/game.js"></script>',
                    '<script>\n' + '\n'.join(modules).replace('</script>', '<\\/script>') + '\n</script>')
output = ROOT / 'dist' / 'Futbol-Real.html'
output.parent.mkdir(exist_ok=True)
output.write_text(html, encoding='utf-8')
print(output)
