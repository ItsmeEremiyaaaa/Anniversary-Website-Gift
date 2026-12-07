from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from functools import partial
from pathlib import Path
import sys
import webbrowser

root = Path(__file__).resolve().parent / "site"
handler = partial(SimpleHTTPRequestHandler, directory=str(root))
port = int(sys.argv[1]) if len(sys.argv) > 1 else 4173
try:
    server = ThreadingHTTPServer(("127.0.0.1", port), handler)
except OSError as error:
    raise SystemExit(f"Could not start localhost on port {port}: {error}") from None

with server:
    url = f"http://127.0.0.1:{server.server_port}/"
    print(f"Open {url} in Chrome. Keep this window open while playing.", flush=True)
    if len(sys.argv) == 1:
        webbrowser.open(url)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
