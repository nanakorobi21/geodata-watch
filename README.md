# 地球データウォッチ — GeoData Watch
**地理と健康をつなぐ研究データカタログ** — https://nanakorobi21.github.io/geodata-watch/

A living catalog of public metadata and access points relevant to spatial epidemiology. Global coverage, with focus on Japan, Miyagi and Tohoku. Data ownership and usage terms remain with the original providers. No individual health records, non-public data, or mirrored source datasets.

## Initial history and actual updates
The 2026-10-01 to 2026-11-26 interval was reconstructed from official announcements on 2026-11-26 (27 datasets, 28 dated events, 37 monitoring sources/candidates). This is a retrospective record, not 57 past daily AI runs. On 2026-11-27 a real additional search recorded new findings in a monthly shard, with actual discovery timestamps. On Nov 27 a second retrospective survey extended the epoch to 2026-09-01 and expanded the catalog to 70 datasets (79 dated events), followed by a focused socioeconomic gap-fill (75 datasets, 86 events), including data papers, institutional press releases, verified news leads and official updates. A third retrospective survey on 2026-11-27 extended the epoch to 2026-01-01 (65 additional datasets, 76 dated events; total 140 datasets and 162 events). Earlier seed records and event timestamps were preserved. Actual release dates, research-paper publication dates, announcement dates and discovery dates are distinct. A day with no evidence is not a claim that no new data existed.

## Features
Japanese-first UI; original names, identifiers and licenses are preserved; consistent Japanese annotations for all 140 initial records; directly linkable dataset detail pages with research applications, cautions, access points, evidence, specifications and related datasets; research-topic classification (15 categories), multiple searchable tags, agency/region/access filters, data and source links, potential research applications, CSV and merged JSON export, release/research/announcement timeline with evidence channel and related news filters, cumulative event chart, actual AI activity logs and source registry.

## Data architecture
- docs/data/catalog.json: initial source registry, dataset metadata, dated events and initialization log (preserve seed records; epoch expanded to 2026-01-01 on 2026-11-27).
- docs/data/annotations-ja.json: Japanese annotations keyed by dataset and source IDs for existing entries; newer datasets embed their annotations in the shard.
- docs/data/index.json: monthly shard manifest, compact dataset identities, event/run IDs, actual update timestamp.
- docs/data/months/YYYY-MM.json: monthly observation shards with dataset upserts, unique events, new sources, and actual run logs. Monthly file and index are updated together in a single commit.
- tools/catalog.py: integrity validation, reindexing and merged JSON export.
- AGENT_RUNBOOK.md: daily collection/curation protocol.

New datasets include a ja object: title, coverage, resolution, period, format, tags (array), caution. The embedded object takes precedence over the older annotation overlay. Provide Japanese summaries and research-use statements, mark unknowns clearly, preserve canonical names and metadata.

One record per meaningful product or statistical series. Updates create events rather than clone all metadata. A separate independently usable version may have its own ID. Catalog additions, actual new data, new versions, data updates, corrections, and distribution changes are separately identified. Unknown properties are marked rather than inferred. The evidence_kind and context_links event fields are optional for backward compatibility. Research paper and press announcement events never imply a first data release; a paper-identified repository DOI is an access point, not verification of original files or terms. News is linked as context to primary evidence where applicable.

## Run locally
    python3 tools/catalog.py validate
    python3 -m http.server 8000 --directory docs
Open http://localhost:8000/. Merged JSON: python3 tools/catalog.py export --output /tmp/geodata-watch.json

## Deployment and operation
GitHub Pages source: main /docs. The static UI requires no database and makes no inference calls when viewed. A separate authorized scheduled AI task searches public sources, verifies evidence and changes only docs/data/ with the procedure in AGENT_RUNBOOK.md. GitHub history records each update. The publication build may lag behind the commit. The task depends on ChatGPT scheduling and GitHub access; it is not a GitHub Actions LLM job. Use source evidence and access terms before research; metadata review is not a download or scientific validation.
