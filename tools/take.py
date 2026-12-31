# Takes the pictures that tools/icon.html and the game send it, one POST each: /name.png or /frame-0001.jpg, and writes them in the folder given.
import http.server, os, re, sys
out = sys.argv[1]; os.makedirs(out, exist_ok=True)
class Handler(http.server.BaseHTTPRequestHandler):
    def reply(self, n): self.send_response(n); self.send_header('Access-Control-Allow-Origin', 'http://127.0.0.1:4190'); self.send_header('Access-Control-Allow-Headers', 'content-type'); self.end_headers()
    def do_OPTIONS(self): self.reply(204)
    def do_POST(self):
        name = os.path.basename(self.path)
        if not re.fullmatch(r'[a-z0-9-]+\.(png|jpg)', name): return self.reply(400)
        with open(os.path.join(out, name), 'wb') as f: f.write(self.rfile.read(int(self.headers['Content-Length'])))
        self.reply(200)
    def log_message(self, *a): pass
http.server.ThreadingHTTPServer(('127.0.0.1', 4191), Handler).serve_forever()
