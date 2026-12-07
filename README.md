# Lester’s Journey

Personal Astro website. Agentic Engineering Weekly is the primary active column, fed by reviewed Braid exports.

## Local preview

    nvm use
    npm ci
    npm run build
    npm run preview -- --host 127.0.0.1

The default build and development server read reviewed exports in published/issues.
A Journey checkout can build the site on its own.

## Publish an issue from Braid

Once the issue is approved for public release, run this command from Journey.
Replace 001 with the issue number.

    python3 ../braid/braid.py export 001 --output published/issues

Commit the generated JSON in Journey and review it in the PR. Edit the manuscript
and issue manifest in Braid, then regenerate the exported file.

To preview an unpublished issue locally, use the Git-ignored directory.

    python3 ../braid/braid.py export 002 --output .data
    JOURNEY_ISSUES_DIR=.data npm run dev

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

GitHub Actions runs the type check, format check and static build on PRs to main. Run the HTTP verifier while the default local preview is listening at 127.0.0.1:4321. It checks all internal links, original Markdown, the full Atom content, 8 entries and 9 source links. It does not validate the availability or factual accuracy of external sources. Astro preview serves XML as text/xml; public/_headers supplies application/atom+xml when deployed to Workers Static Assets.

The weekly reader uses a collapsed native contents disclosure on small screens and a sidebar on desktop, without client scripts. GitHub, X and RSS links share the global footer. HTML declares Markdown/JSON alternatives and /llms.txt discovery links.

llms.txt includes a UTF-8 BOM so browsers decode its Chinese text correctly even when a static preview server omits the charset. Workers Static Assets also declares UTF-8 through public/_headers.

## Cloudflare static deployment

Use Node from `.nvmrc` (`nvm install` once, then `nvm use`). The project pins `cf`
in devDependencies and the lockfile; npm scripts use that copy even if the global
CLI differs. A targeted override updates Miniflare's `ws` dependency to 8.23.0
to address its reported denial-of-service advisory. `cloudflare.config.ts` names the Worker `journey`, keeps directory
URLs with trailing slashes, and serves Astro's `404.html` for unknown routes.
There is no Worker entrypoint or server-side Astro adapter.

Build and validate locally, without signing in or uploading:

    npm run deploy:check

This runs Astro's type check and static build, then `cf deploy ./dist --dry-run`.
It uses the reviewed exports in published/issues and allows localhost URLs for local checking.
To validate publication URLs, set `SITE_URL` to the intended public HTTPS origin
before running the same command. The dry run writes ignored `.cloudflare` files.

For a future authorized release:

1. Export the reviewed issue from Braid directly into published/issues and commit the result.
2. Set `SITE_URL` to the final public origin (scheme and hostname, no path), then
   run `npm run deploy:check` and the HTTP verifier against a local preview.
3. Sign in once with `cf auth login`, then run `npm run deploy` with the same
   `SITE_URL`. In CI use `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`.

`npm run deploy` requires an explicit public HTTPS `SITE_URL` and rebuilds before
uploading. No domain is assigned in the config yet; configure the intended domain
before the first public release. Keep credentials out of Git.

Astro builds via `npm run build`; `cf` only packages/uploads the resulting `dist`.
Do not run `cf init`, `cf build`, or bare `cf deploy` for this site: they invoke
framework integration, which currently does not support the project's Astro version.

References: [static directory deployment](https://developers.cloudflare.com/cf/projects/#deploy-a-static-assets-directory),
[Astro compatibility](https://developers.cloudflare.com/cf/get-started/first-worker/#start-from-an-existing-project).
