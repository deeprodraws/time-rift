"""Serves this copy of the game: python tools/serve.py 8377
Like http.server, but it can queue the hundreds of files the game asks for at
once, and it tells the browser to check for newer files."""
import os, sys
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

class Server(ThreadingHTTPServer):
    request_queue_size = 512

class Handler(SimpleHTTPRequestHandler):
    protocol_version = 'HTTP/1.1'
    def end_headers(self):
        self.send_header('Cache-Control', 'no-cache')
        super().end_headers()
    def log_message(self, *a):
        pass

os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
Server(('127.0.0.1', int(sys.argv[1]) if len(sys.argv) > 1 else 8377), Handler).serve_forever()
