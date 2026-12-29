# Curriculum Data Schema (HSK 1–9)

Every level lives at `data/curriculum/hsk{level}.json` and follows the same JSON shape so new levels can be added purely by authoring JSON and running `scripts/generate_audio.py`.

## Top-Level Object

| Field | Type | Description |
| :--- | :--- | :--- |
| `level` | `number` | HSK level (`1`–`9`) |
| `title` | `string` | Display title, e.g. `"HSK 1 — Foundations"` |
| `units` | `Unit[]` | Ordered list of topic units |

## Unit Object

| Field | Type | Description |
| :--- | :--- | :--- |
| `id` | `string` | Unique ID, e.g. `"hsk1-u1"` |
| `title` | `string` | Short topic name |
| `description` | `string` | One-line learning goal |
| `vocab` | `VocabItem[]` | Words/phrases for Listen & Shadow and Quick Check |
| `patterns` | `PatternItem[]` | Sentence templates for Pattern Builder |
| `dialogue` | `DialogueLine[]` | 4–6 line real-life exchange for Mini-Dialogue |

## Tone Values

| Value | Tone | Color |
| :--- | :--- | :--- |
| `1` | High flat (`ā`) | Coral Red |
| `2` | Rising (`á`) | Emerald Green |
| `3` | Dipping (`ǎ`) | Sky Blue |
| `4` | Falling (`à`) | Violet / Indigo |
| `0` / `5` | Neutral (`a`) | Muted Gray |
