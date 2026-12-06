# Lester’s Journey

Personal Astro website. Agentic Engineering Weekly is the primary active column, fed by reviewed Braid exports.

## Local preview

    python3 ../braid/braid.py export 001 --output .data
    npm ci
    npm run build
    npm run preview -- --host 127.0.0.1

For live layout work, run npm run dev. Re-export after editing Braid.
.data and dist are ignored by Git and may contain unpublished preview material.

Routes:

- / — personal homepage and latest weekly issue
- /about/ — personal introduction
- /agentic-engineering/ — weekly column, latest issue and archive
- /llms.txt — concise Agent navigation, generated from the five most recent issues
- /zh-hans/issues/001/ — full issue and citation anchors
- /zh-hans/issues/001.md — exact manuscript
- /zh-hans/issues/001.json — structured issue
- /zh-hans/entries.json — all entries, sources and disclosures
- /zh-hans/entries/001/<id>/ — entry reading page
- /zh-hans/atom.xml — full-content Atom feed

SITE_URL defaults to http://localhost:4321 for local preview. Set a stable public origin at build time before publication. Feed IDs and canonical URLs depend on it.
Only zh-hans is populated in this milestone. Claims are preserved from the source manuscript without new fact checking. No translation or collection schedule is enabled.

## Verification

    npm run check
    npm run build
    npm run format:check
    python3 scripts/verify.py

Run the HTTP verifier while the local preview is listening at 127.0.0.1:4321. It checks all internal links, original Markdown, the full Atom content, 8 entries and 9 source links. It does not validate the availability or factual accuracy of external sources. Astro preview serves XML as text/xml; public/_headers supplies application/atom+xml when deployed to Pages.

The weekly reader uses a collapsed native contents disclosure on small screens and a sidebar on desktop, without client scripts. GitHub, X and RSS links share the global footer. HTML declares Markdown/JSON alternatives and /llms.txt discovery links.

llms.txt includes a UTF-8 BOM so browsers decode its Chinese text correctly even when a static preview server omits the charset. Cloudflare Pages also declares UTF-8 through public/_headers.
