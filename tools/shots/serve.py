# python serve.py PORT : the game's folder on this computer only. Unlike http.server it does not drop files when several tests load at once.
import sys, os
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
class S(ThreadingHTTPServer): request_queue_size = 256
class H(SimpleHTTPRequestHandler):
    protocol_version = 'HTTP/1.1'
    def log_message(self, *a): pass
    def end_headers(self): self.send_header('Cache-Control', 'no-cache'); super().end_headers()
S(('127.0.0.1', int(sys.argv[1])), H).serve_forever()
