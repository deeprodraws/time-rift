"""Test server for several browsers at once: python serve.py PORT (serves the project folder).
The stock http.server drops connections when two games load together."""
import sys, os
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
class H(SimpleHTTPRequestHandler):
    protocol_version = 'HTTP/1.1'
    def log_message(self, *a): pass
class S(ThreadingHTTPServer): request_queue_size = 256
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
S(('127.0.0.1', int(sys.argv[1])), H).serve_forever()
