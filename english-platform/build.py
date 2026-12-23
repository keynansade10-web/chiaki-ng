"""Join the site into one file that opens in any browser without a server."""
import pathlib, re
here = pathlib.Path(__file__).parent
page = (here / "index.html").read_text()
page = page.replace('<link rel="stylesheet" href="style.css">', "<style>\n" + (here / "style.css").read_text() + "</style>")
page = re.sub(r'<script src="(\w+\.js)"></script>', lambda m: "<script>\n" + (here / m[1]).read_text() + "</script>", page)
(here / "road-to-american-english.html").write_text(page)
