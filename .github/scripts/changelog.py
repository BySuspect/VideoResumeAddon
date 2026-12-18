#!/usr/bin/env python3
"""Generate CHANGELOG.md from the git history, or print one version's section.

Versions are taken from `v<version>` git tags (created by the Release workflow) and from
the `version` field of manifest.json:

- Commits up to a tag are listed under that tag's version.
- Commits after the latest tag are listed under the manifest version if it has no tag yet
  (it is about to be released), otherwise under "Unreleased".

Commits are grouped by the first word of their subject: Add… -> Added, Fix… -> Fixed,
Remove…/Delete…/Drop… -> Removed, anything else -> Changed.

Usage:
  changelog.py generate [--output CHANGELOG.md] [--repo-url https://github.com/owner/repo]
  changelog.py section <version> [--input CHANGELOG.md]
"""

import argparse
import json
import re
import subprocess
import sys

HEADER = """# Changelog

All notable changes to this project are listed here.
This file is generated from the git history by `.github/scripts/changelog.py`; don't edit it by hand.
"""

# Commits that never appear in the changelog.
SKIP = [
    re.compile(r"^Update CHANGELOG", re.I),
    re.compile(r"^Merge\b"),
]

# (category, subject prefixes) — the first match wins; the last one is the default.
CATEGORIES = [
    ("Added", ("add", "create", "introduce", "implement")),
    ("Fixed", ("fix",)),
    ("Removed", ("remove", "delete", "drop")),
    ("Changed", ()),
]


def git(*args):
    return subprocess.run(["git", *args], check=True, capture_output=True, text=True).stdout


def version_key(version):
    return tuple(int(p) if p.isdigit() else 0 for p in re.split(r"[.\-+]", version))


def manifest_version(ref="HEAD"):
    return json.loads(git("show", f"{ref}:manifest.json"))["version"]


def version_tags():
    """[(version, tag)] sorted from oldest to newest."""
    tags = [t for t in git("tag", "--list", "v*").split() if re.match(r"^v\d", t)]
    return sorted(((t[1:], t) for t in tags), key=lambda vt: version_key(vt[0]))


def commits(rev_range):
    """[(sha, short_sha, subject, date)] from newest to oldest."""
    out = git("log", "--no-merges", "--format=%H%x1f%h%x1f%s%x1f%cs", rev_range)
    result = []
    for line in out.splitlines():
        sha, short, subject, date = line.split("\x1f")
        if not any(p.search(subject) for p in SKIP):
            result.append((sha, short, subject, date))
    return result


def category(subject):
    word = subject.split(" ", 1)[0].lower()
    for name, prefixes in CATEGORIES:
        if any(word.startswith(p) for p in prefixes):
            return name
    return CATEGORIES[-1][0]


def render_section(title, date, items, repo_url):
    heading = f"## [{title}] - {date}" if date else f"## [{title}]"
    lines = [heading, ""]
    groups = {}
    for sha, short, subject, _ in items:
        groups.setdefault(category(subject), []).append((sha, short, subject))
    for name, _ in CATEGORIES:
        if name not in groups:
            continue
        lines += [f"### {name}", ""]
        for sha, short, subject in groups[name]:
            ref = f"[{short}]({repo_url}/commit/{sha})" if repo_url else short
            lines.append(f"- {subject} ({ref})")
        lines.append("")
    return "\n".join(lines)


def generate(repo_url):
    sections = []
    previous = None
    for version, tag in version_tags():
        items = commits(f"{previous}..{tag}" if previous else tag)
        date = git("log", "-1", "--format=%cs", tag).strip()
        if items:
            sections.append(render_section(version, date, items, repo_url))
        previous = tag

    pending = commits(f"{previous}..HEAD" if previous else "HEAD")
    if pending:
        version = manifest_version()
        tagged = any(v == version for v, _ in version_tags())
        if tagged:
            sections.append(render_section("Unreleased", None, pending, repo_url))
        else:
            sections.append(render_section(version, pending[0][3], pending, repo_url))

    return HEADER + "\n" + "\n".join(reversed(sections)).rstrip() + "\n"


def section(text, version):
    """Body of the `## [version]` section, without its heading."""
    match = re.search(rf"^## \[{re.escape(version)}\][^\n]*\n(.*?)(?=^## |\Z)", text, re.M | re.S)
    return match.group(1).strip() if match else None


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = parser.add_subparsers(dest="command", required=True)

    gen = sub.add_parser("generate", help="write CHANGELOG.md from the git history")
    gen.add_argument("--output", default="CHANGELOG.md")
    gen.add_argument("--repo-url", default="", help="adds commit links, e.g. https://github.com/owner/repo")

    sec = sub.add_parser("section", help="print the changes of one version")
    sec.add_argument("version")
    sec.add_argument("--input", default="CHANGELOG.md")

    args = parser.parse_args()

    if args.command == "generate":
        with open(args.output, "w", encoding="utf-8") as f:
            f.write(generate(args.repo_url.rstrip("/")))
    else:
        with open(args.input, encoding="utf-8") as f:
            body = section(f.read(), args.version)
        print(body or f"Version {args.version}. See CHANGELOG.md for details.")


if __name__ == "__main__":
    sys.exit(main())
