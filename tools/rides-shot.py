"""Picture a ride: python tools/rides-shot.py <kind> <out.png> [zoom] [hero class]. Run it from the project folder."""
import functools, http.server, os, subprocess, sys, tempfile, threading
kind, out = sys.argv[1], os.path.abspath(sys.argv[2])
zoom = int(sys.argv[3]) if len(sys.argv) > 3 else 3
cls = sys.argv[4] if len(sys.argv) > 4 else 'knight'
class H(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, '.js': 'text/javascript'}
    def log_message(self, *a): pass
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=root))
threading.Thread(target=s.serve_forever, daemon=True).start()
url = f'http://127.0.0.1:{s.server_port}/tools/rides.html?kind={kind}&zoom={zoom}&cls={cls}'
with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as d:
    subprocess.run(['C:/Program Files/Google/Chrome/Application/chrome.exe', '--headless=new', '--user-data-dir=' + d, f'--window-size={76*5*zoom},{72*4*zoom+90}', '--hide-scrollbars', '--virtual-time-budget=4000', '--screenshot=' + out, url], capture_output=True, timeout=60)
print('ok' if os.path.exists(out) else 'failed', out)
