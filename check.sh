#!/usr/bin/env bash
# Checks every skill: header, size, links to other files, leftovers that must not ship, and the watcher's tests.
set -u
cd "$(dirname "$0")" || exit 1
bad=0
fail() { echo "FAIL $*"; bad=1; }

for f in skills/*/SKILL.md; do
  name=$(basename "$(dirname "$f")")
  [ "$(sed -n 1p "$f")" = "---" ] || fail "$f: no header"
  grep -qx "name: $name" "$f" || fail "$f: name does not match its folder"
  desc=$(sed -n 's/^description: //p' "$f" | head -1)
  [ -n "$desc" ] && [ ${#desc} -le 600 ] || fail "$f: description is empty or over 600 characters (${#desc})"
  # Other agents read the header with a strict YAML parser, which stops at ": " and " #" in unquoted text.
  case "$desc" in *": "*|*" #"*) fail "$f: description contains ': ' or ' #'" ;; esac
  max=250; [ "$name" = frontend ] && max=345
  [ "$(wc -l < "$f")" -le "$max" ] || fail "$f: over $max lines"
  grep -q "\*\*$name\*\*" README.md || fail "README.md does not list $name"
done

# Every file that is mentioned exists in the skill that is named, and every reference file is mentioned in its SKILL.md.
while IFS=: read -r f line ref; do
  dir=$(dirname "$f"); [ "$(basename "$dir")" = references ] && dir=$(dirname "$dir")
  [ -e "$dir/$ref" ] && continue
  # Not in this skill: the lines around it must name the skill that has it.
  near=$(sed -n "$((line > 2 ? line - 2 : 1)),$((line + 1))p" "$f")
  ok=0
  for s in skills/*/; do s=$(basename "$s"); [ -e "skills/$s/$ref" ] && grep -q "$s" <<<"$near" && ok=1; done
  [ "$ok" = 1 ] || fail "$f:$line mentions $ref, which is not there"
done < <(grep -noE '(\.\./[a-z-]+/)?references/[a-z-]+\.md' -r skills --include=*.md)
for r in skills/*/references/*.md; do
  s=$(dirname "$(dirname "$r")")/SKILL.md
  grep -q "$(basename "$r")" "$s" || fail "$r is not mentioned in $s"
done

awk 'length > 135 && !/^\|/ && !/^description:/ && !/^ *(const|if|for|out)/ {print FILENAME ":" FNR ": " length " characters"; n = 1} END {exit n}' \
  skills/*/SKILL.md skills/*/references/*.md || fail "lines too long"
grep -rnP '\x{2014}' README.md docs skills && fail "em dash found"
grep -rnE '(sk-[A-Za-z0-9]{16}|gh[pousr]_[A-Za-z0-9]{20}|AKIA[A-Z0-9]{16}|BEGIN [A-Z ]*PRIVATE KEY|eyJ[A-Za-z0-9_-]{20})' . \
  --exclude-dir=.git --exclude-dir=notes && fail "looks like a key"

if command -v node >/dev/null; then
  node --test tests/ >/dev/null 2>&1 || fail "tests of the watcher (run: node --test tests/)"
else
  echo "SKIPPED the watcher's tests: Node is not installed"
fi

[ "$bad" = 0 ] && echo "All skills pass."
exit "$bad"
