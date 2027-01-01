#!/usr/bin/env python3
"""Validate local Markdown links and fenced-code balance without third-party packages."""

from __future__ import annotations

import re
import sys
from pathlib import Path
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parents[1]
EXCLUDED = {".git", ".venv", "node_modules"}
FENCE_RE = re.compile(r"(?m)^\s*```[^\n]*$")
FENCED_BLOCK_RE = re.compile(r"(?ms)^\s*```[^\n]*\n.*?^\s*```\s*$")
LINK_RE = re.compile(r"!?(?:\[[^\]]*\])\((?:<([^>]+)>|([^\s)]+))(?:\s+[\"'][^\"']*[\"'])?\)")

def markdown_files() -> list[Path]:
    return [
        path for path in ROOT.rglob("*.md")
        if not any(part in EXCLUDED for part in path.relative_to(ROOT).parts)
    ]

def validate_file(path: Path) -> list[str]:
    errors: list[str] = []
    text = path.read_text(encoding="utf-8")
    relative = path.relative_to(ROOT)

    if len(FENCE_RE.findall(text)) % 2:
        errors.append(f"{relative}: unmatched fenced-code delimiter")

    searchable = FENCED_BLOCK_RE.sub("", text)
    for match in LINK_RE.finditer(searchable):
        target = match.group(1) or match.group(2) or ""
        parsed = urlsplit(target)

        if parsed.scheme or parsed.netloc or not parsed.path:
            continue

        decoded_path = unquote(parsed.path)
        candidate = (path.parent / decoded_path).resolve()
        try:
            candidate.relative_to(ROOT)
        except ValueError:
            errors.append(f"{relative}: link escapes repository: {target}")
            continue

        if not candidate.exists():
            errors.append(f"{relative}: missing local link target: {target}")

    return errors

def main() -> int:
    files = markdown_files()
    errors = [error for path in files for error in validate_file(path)]

    if errors:
        print("Documentation validation failed:")
        for error in errors:
            print(f"- {error}")
        return 1

    print(f"Documentation validation passed: {len(files)} Markdown files checked.")
    return 0

if __name__ == "__main__":
    sys.exit(main())
