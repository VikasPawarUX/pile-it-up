# Local server for the game: like `python3 -m http.server`, but with a queue long enough for a page that asks for many
# files at once (the plain one drops some, which leaves a blank page), and without caching.
import functools, http.server, os, sys
class Server(http.server.ThreadingHTTPServer):
    request_queue_size = 128
class Handler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store'); super().end_headers()
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
Server(('127.0.0.1', int(sys.argv[1]) if len(sys.argv) > 1 else 4190), functools.partial(Handler, directory=root)).serve_forever()
