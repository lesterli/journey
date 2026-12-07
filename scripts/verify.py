"""Verify the 001 reader through HTTP, as a client without JavaScript."""
import json
import re
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin, urlsplit
from urllib.request import urlopen
from xml.etree import ElementTree as ET


BASE = "http://127.0.0.1:4321"


class Page(HTMLParser):
    def __init__(self, text):
        super().__init__()
        self.ids = set()
        self.links = []
        self.text = []
        self.scripts = 0
        self.feed(text)

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if "id" in attrs:
            self.ids.add(attrs["id"])
        if tag in ("a", "link") and attrs.get("href"):
            self.links.append(attrs["href"])
        if tag == "script" and attrs.get("type") != "application/ld+json":
            self.scripts += 1

    def handle_data(self, data):
        self.text.append(data)


def fetch(path):
    with urlopen(urljoin(BASE, path), timeout=10) as response:
        assert response.status == 200, path
        return response.read(), response.headers.get_content_type()


def main():
    raw, content_type = fetch("/zh-hans/issues/001.md")
    assert content_type in ("text/markdown", "text/plain"), content_type
    bundle = json.loads(Path("published/issues/001.json").read_text())
    source = bundle["markdown"].encode()
    assert raw == source, "Markdown differs from the published bundle"
    issue = json.loads(fetch("/zh-hans/issues/001.json")[0])
    index = json.loads(fetch("/zh-hans/entries.json")[0])
    entries = [entry for entry in index["entries"] if entry["issue_id"] == "001"]
    assert len(entries) == len(issue["entries"]) == 8
    assert len(issue["sources"]) == 9
    assert issue["markdown"].encode() == source
    opencode = next(e for e in entries if e["id"] == "opencode-automations-hooks")
    assert len(opencode["sources"]) == 2
    assert opencode["open_source"] is True
    assert opencode["sponsorship"] == "undisclosed"
    assert "v2.4.3" in opencode["markdown"] and "v2.4.4" in opencode["markdown"]
    atom_raw, content_type = fetch("/zh-hans/atom.xml")
    assert content_type in ("application/atom+xml", "application/xml", "text/xml"), content_type
    atom = ET.fromstring(atom_raw)
    ns = {"a": "http://www.w3.org/2005/Atom"}
    atom_entry = next(
        entry for entry in atom.findall("a:entry", ns)
        if entry.find("a:id", ns).text.endswith(issue["url"])
    )
    assert atom_entry.find("a:published", ns).text == issue["published"]
    feed_html = atom_entry.find("a:content", ns).text
    for entry in issue["entries"]:
        assert entry["title"] in "".join(Page(feed_html).text)
    pages = {route: Page(fetch(route)[0].decode()) for route in
             ["/", "/agentic-engineering/", "/about/", issue["url"]] + [entry["url"] for entry in issue["entries"]]}
    assert "Lester" in "".join(pages["/"].text)
    assert "/agentic-engineering/" in pages["/"].links
    assert "/about/" in pages["/"].links
    assert "/zh-hans/atom.xml" in pages["/agentic-engineering/"].links
    with urlopen(urljoin(BASE, "/llms.txt"), timeout=10) as response:
        navigation = response.read()
        assert response.headers.get_content_type() == "text/plain"
        charset = response.headers.get_content_charset()
    # Plain-text browsers fall back to a legacy encoding without a charset or BOM.
    encoding = "utf-8-sig" if navigation.startswith(b"\xef\xbb\xbf") else charset or "windows-1252"
    navigation = navigation.decode(encoding, errors="replace")
    assert "智能体工程周刊" in navigation, "llms.txt is garbled in a plain-text browser"
    for target in ("/zh-hans/entries.json", "/zh-hans/atom.xml"):
        assert target in navigation, target
    for target in re.findall(r"\]\((/[^)]+)\)", navigation):
        fetch(target)
    for route, page in pages.items():
        assert "/llms.txt" in page.links, "Agent navigation is not discoverable"
        assert not page.scripts, "Reading unexpectedly requires scripts"
        for href in page.links:
            target = urlsplit(urljoin(urljoin(BASE, route), href))
            if target.netloc != urlsplit(BASE).netloc:
                continue
            body, _ = fetch(target.path)
            if target.fragment:
                assert target.fragment in Page(body.decode()).ids, href
    for entry in issue["entries"]:
        page = pages[entry["url"]]
        visible = "".join(page.text)
        assert entry["title"].removeprefix("1. ").removeprefix("2. ").removeprefix("3. ") in visible
        assert entry["id"] in pages[issue["url"]].ids
        for source in entry["sources"]:
            assert source["url"] in page.links
    for file in Path("dist").rglob("*"):
        if file.is_file():
            assert b"PRIVATE_EDITORIAL_NOTE_DO_NOT_EXPORT" not in file.read_bytes()
            assert b"internal_notes" not in file.read_bytes()
    print("PASS — original Markdown, 8 entries, 9 sources, 2 OpenCode releases,")
    print("Atom full text, llms.txt navigation, every internal link/anchor, HTML with no executable scripts, private-field isolation.")


if __name__ == "__main__":
    main()
