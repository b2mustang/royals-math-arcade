"""Run the gallery and local playtests with Python 3.9 or newer."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote, urlsplit

HERE = Path(__file__).resolve().parent
DIST = HERE.parents[1] / "dist"
REVIEW = "/docs/art-brief/preview.html"
FILES = {HERE / name for name in ("preview.html", "simpligen.json", "art-manifest.json", "leo.html", "leo-simpligen.json")}
FILES.update(HERE / "batch-2" / name for name in (
    "preview.html", "simpligen.json", "art-manifest-batch-2.json", "orders.html", "orders-simpligen.json"
))


class Review(SimpleHTTPRequestHandler):
    extensions_map = {**SimpleHTTPRequestHandler.extensions_map, ".mjs": "text/javascript"}

    def translate_path(self, path):
        name = unquote(urlsplit(path).path).lstrip("/")
        file = (DIST.parent / name).resolve()
        if file in FILES or (file.is_relative_to(DIST) and file.is_file()):
            return str(file)
        return str(HERE / "__missing__")

    def do_GET(self):
        if urlsplit(self.path).path in ("/", "/dist/"):
            self.send_response(302)
            self.send_header("Location", REVIEW if self.path == "/" else "/dist/index.html")
            self.end_headers()
        else:
            super().do_GET()

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


if __name__ == "__main__":
    with ThreadingHTTPServer(("127.0.0.1", 8174), Review) as server:
        print(f"Open http://127.0.0.1:8174{REVIEW}")
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
