"""Serves the game on this computer and saves the sound notes typed in tools/review.html.
Usage: python tools/review_server.py [port]      Notes go to tools/sfx_notes.json."""
import functools, http.server, json, os, sys, threading, time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
NOTES = os.path.join(ROOT, 'tools', 'sfx_notes.json')
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8356
HOSTS = {f'localhost:{PORT}', f'127.0.0.1:{PORT}'}
lock = threading.Lock()


class Handler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-cache')
        super().end_headers()

    def do_POST(self):
        origin = (self.headers.get('Origin') or '').replace('http://', '')
        size = int(self.headers.get('Content-Length') or 0)
        if self.path != '/save-note' or origin not in HOSTS or self.headers.get('Host') not in HOSTS or not 0 < size < 20000:
            self.close_connection = True
            return self.send_error(403)
        try:
            d = json.loads(self.rfile.read(size))
            name, verdict, note = str(d['name'])[:60], str(d.get('verdict', ''))[:20], str(d.get('note', ''))[:5000]
        except (ValueError, KeyError, TypeError):
            return self.send_error(400)
        with lock:
            notes = {}
            if os.path.exists(NOTES):
                with open(NOTES, encoding='utf8') as f:
                    notes = json.load(f)
            if verdict or note.strip():
                notes[name] = {'verdict': verdict, 'note': note, 'at': time.strftime('%Y-%m-%d %H:%M')}
            else:
                notes.pop(name, None)
            with open(NOTES + '.new', 'w', encoding='utf8', newline='\n') as f:
                json.dump(notes, f, indent=1, ensure_ascii=False)
            os.replace(NOTES + '.new', NOTES)
        self.send_response(204)
        self.end_headers()

    def log_request(self, code='-', size='-'):
        if str(code)[0] in '45':
            super().log_request(code, size)


class Server(http.server.ThreadingHTTPServer):
    request_queue_size = 128


Server(('127.0.0.1', PORT), functools.partial(Handler, directory=ROOT)).serve_forever()
