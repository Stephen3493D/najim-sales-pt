#!/usr/bin/env bash
# Download all bank logos from Wikimedia Commons to /public/bank-logos/
# Format of input: <slug>|<Wikimedia_file_name>
# We download each file under the slug name, EXCEPT for multiple files with
# the same slug (e.g. State Bank of India has 3 variants), in which case we
# keep the first downloaded file for that slug.

set -u
DEST="/home/z/my-project/public/bank-logos"
mkdir -p "$DEST"

declare -A SEEN=()

while IFS='|' read -r slug filename; do
  [ -z "$slug" ] && continue
  [ -z "$filename" ] && continue

  # If we already have a logo for this slug, skip — first one wins
  if [ -n "${SEEN[$slug]:-}" ]; then
    continue
  fi

  out="$DEST/$slug.svg"
  url="https://commons.wikimedia.org/wiki/Special:Redirect/file/$filename"
  echo "→ $slug ← $filename"
  # Wikimedia Special:Redirect/file returns the raw file via a 302 redirect
  # to upload.wikimedia.org. Use -L to follow redirects.
  # Add a realistic User-Agent or Wikimedia will refuse the request.
  curl -sSL --fail \
    -A "NajimSalesBot/1.0 (https://najimsales.com; contact: hello@najimsales.com)" \
    "$url" -o "$out"
  rc=$?
  if [ $rc -ne 0 ] || [ ! -s "$out" ]; then
    echo "  FAIL ($rc)"
    rm -f "$out"
    continue
  fi
  # Verify it's actually SVG (first 500 bytes should contain '<svg' or '<?xml')
  head -c 500 "$out" | grep -qiE '<svg|<\?xml' || {
    echo "  NOT SVG — discarding"
    rm -f "$out"
    continue
  }
  SEEN[$slug]=1
  echo "  ok ($(wc -c <"$out") bytes)"
done < /tmp/url-list.txt

echo
echo "Downloaded ${#SEEN[@]} unique bank logos."
ls -1 "$DEST" | wc -l
