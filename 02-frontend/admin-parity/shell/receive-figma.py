"""Local-only one-off receiver for read-only Figma exportAsync PNG evidence."""
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path
import base64
import re

ROOT = Path(__file__).resolve().parent / 'figma'
ROOT.mkdir(exist_ok=True)

class Handler(BaseHTTPRequestHandler):
    def do_POST(self):
        name = self.path.removeprefix('/')
        if not re.fullmatch(r'[a-z0-9-]+\.png', name):
            self.send_error(400)
            return
        try:
            payload = base64.b64decode(self.rfile.read(int(self.headers['Content-Length'])), validate=True)
            if not payload.startswith(b'\x89PNG\r\n\x1a\n'):
                raise ValueError('not PNG')
            (ROOT / name).write_bytes(payload)
        except (ValueError, KeyError) as error:
            self.send_error(400, str(error))
            return
        self.send_response(201)
        self.end_headers()
        self.wfile.write(str(len(payload)).encode())

HTTPServer(('127.0.0.1', 4197), Handler).serve_forever()
