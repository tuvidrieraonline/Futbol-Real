"""Exercise the local HTTP entry points without requiring a browser binary."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from urllib.request import urlopen

class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

server = ThreadingHTTPServer(('127.0.0.1', 0), QuietHandler)
worker = Thread(target=server.serve_forever, daemon=True)
worker.start()
try:
    for path, marker in (
        ('/index.html', b'id="play"'),
        ('/src/game.js', b'createGameState'),
        ('/src/graphics/pbr-scene.js', b'createPbrRenderer'),
        ('/node_modules/three/build/three.module.js', b'WebGLRenderer'),
        ('/dist/Futbol-Real.html', b'futbolReal'),
    ):
        with urlopen(f'http://127.0.0.1:{server.server_address[1]}{path}', timeout=5) as response:
            body = response.read()
            if response.status != 200 or marker not in body:
                raise AssertionError(f'Invalid response for {path}')
            print(f'{path}: HTTP {response.status} ({len(body)} bytes)')
finally:
    server.shutdown()
    server.server_close()
