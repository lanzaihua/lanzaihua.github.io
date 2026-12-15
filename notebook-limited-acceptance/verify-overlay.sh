#!/usr/bin/env bash
set -euo pipefail
base="$1"
kit="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
test -z "$(find "$base" -type l -print -quit)"
test ! -e "$base/test"
diff -u <(cut -c67- "$kit/baseline.sha256" | LC_ALL=C sort) <(cd "$base" && find . -type f -printf '%P\n' | LC_ALL=C sort)
(cd "$base" && sha256sum -c "$kit/baseline.sha256")
stage="$(mktemp -d)"
trap 'rm -rf -- "$stage"' EXIT
cp -a "$base/." "$stage/"
mkdir "$stage/test"
python3 "$kit/apply-delta.py" "$base/index.html" "$kit/full.delta.json.gz" "$stage/test/index.html"
(cd "$stage" && sha256sum -c "$kit/baseline.sha256")
test "$(find "$stage/test" -type f -printf '%P\n')" = index.html
test "$(find "$stage" -type f | wc -l)" -eq "$(( $(wc -l < "$kit/baseline.sha256") + 1 ))"
echo "Build-only gate passed: exact test page; original public files and routes preserved."
cp "$base/index.html" "$stage/changed-baseline.html"
printf '\n' >> "$stage/changed-baseline.html"
if python3 "$kit/apply-delta.py" "$stage/changed-baseline.html" "$kit/full.delta.json.gz" "$stage/rejected.html" >/dev/null 2>&1; then
  echo 'Unexpectedly accepted a changed baseline' >&2
  exit 1
fi
test ! -e "$stage/rejected.html"
echo 'Changed baseline rejected without generating a page.'
