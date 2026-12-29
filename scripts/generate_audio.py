#!/usr/bin/env python3
"""Batch-generate Mainland Mandarin (zh-CN) MP3 audio clips via edge-tts.

Usage:
    python3 scripts/generate_audio.py            # generates HSK 1 (skips existing)
    python3 scripts/generate_audio.py --level 1  # explicit level
    python3 scripts/generate_audio.py --force    # overwrite existing MP3s
"""

from __future__ import annotations

import argparse
import asyncio
import json
from pathlib import Path
import sys

try:
    import edge_tts
except ImportError:
    print(
        "Missing dependency: edge-tts\n"
        "Install it first with: python3 -m pip install edge-tts",
        file=sys.stderr,
    )
    sys.exit(1)

ROOT = Path(__file__).resolve().parent.parent
VOICES = {
    "female": "zh-CN-XiaoxiaoNeural",
    "male": "zh-CN-YunxiNeural",
}


def collect_jobs(data: dict) -> list[tuple[str, str, Path]]:
    """Return list of (text, voice_name, output_path)."""
    jobs: list[tuple[str, str, Path]] = []
    for unit in data.get("units", []):
        for item in unit.get("vocab", []):
            jobs.append((item["hanzi"], VOICES["female"], ROOT / "public" / item["audio"].lstrip("/")))
            example = item.get("example")
            if example and example.get("audio"):
                jobs.append((example["hanzi"], VOICES["female"], ROOT / "public" / example["audio"].lstrip("/")))
        for line in unit.get("dialogue", []):
            voice_key = line.get("voice", "female")
            voice_name = VOICES.get(voice_key, VOICES["female"])
            jobs.append((line["hanzi"], voice_name, ROOT / "public" / line["audio"].lstrip("/")))
    return jobs


async def synthesize_all(level: int, force: bool, concurrency: int = 4) -> None:
    curriculum_path = ROOT / "data" / "curriculum" / f"hsk{level}.json"
    if not curriculum_path.exists():
        print(f"Curriculum file not found: {curriculum_path}", file=sys.stderr)
        sys.exit(1)

    with curriculum_path.open("r", encoding="utf-8") as f:
        data = json.load(f)

    jobs = collect_jobs(data)
    semaphore = asyncio.Semaphore(concurrency)
    generated = 0
    skipped = 0

    async def run_one(text: str, voice: str, out_path: Path) -> None:
        nonlocal generated, skipped
        out_path.parent.mkdir(parents=True, exist_ok=True)
        if out_path.exists() and out_path.stat().st_size > 0 and not force:
            skipped += 1
            return
        async with semaphore:
            communicate = edge_tts.Communicate(text=text, voice=voice, rate="-5%")
            await communicate.save(str(out_path))
            generated += 1
            print(f"  ✓ {out_path.relative_to(ROOT)}  ({voice}: {text})")

    print(f"Processing HSK {level}: {len(jobs)} audio clip(s)...")
    await asyncio.gather(*(run_one(text, voice, out_path) for text, voice, out_path in jobs))
    print(f"Done! Generated: {generated}, Skipped (already existed): {skipped}")


def main() -> None:
    parser = argparse.ArgumentParser(description="Generate Mainland Mandarin MP3s via edge-tts")
    parser.add_argument(
        "--level",
        type=str,
        default="1",
        help="HSK level number (1-9) or 'all' (default: 1)",
    )
    parser.add_argument("--force", action="store_true", help="Regenerate existing MP3 files")
    args = parser.parse_args()
    if args.level.lower() == "all":
        curriculum_dir = ROOT / "data" / "curriculum"
        levels = sorted(
            int(p.stem.replace("hsk", ""))
            for p in curriculum_dir.glob("hsk*.json")
            if p.stem.replace("hsk", "").isdigit()
        )
        for lvl in levels:
            asyncio.run(synthesize_all(level=lvl, force=args.force))
    else:
        asyncio.run(synthesize_all(level=int(args.level), force=args.force))


if __name__ == "__main__":
    main()
