#!/usr/bin/env bash
# Download missing major Indian bank SVG logos from Wikimedia Commons.
# Each entry: <slug>|<Wikimedia_file_name>
# Run with: bash scripts/download-missing-indian-bank-logos.sh

set -u
DEST="/home/z/my-project/public/bank-logos"
mkdir -p "$DEST"

# List of missing major Indian bank logos (slug | Wikimedia file name)
LIST=$(cat <<'EOF'
bank-of-baroda|Bank of Baroda logo.svg
idbi-bank|IDBI Bank logo.svg
uco-bank|UCO Bank logo.svg
hsbc-india|HSBC logo 2018.svg
standard-chartered|Standard Chartered.svg
south-indian-bank|South Indian Bank Logo.svg
city-union-bank|City Union Bank logo.svg
sbm-bank-india|SBM Bank India logo.svg
syndicate-bank|Syndicate Bank logo.svg
indian-bank|Indian Bank logo.svg
bank-of-india|Bank of India logo.svg
central-bank-of-india|Central Bank of India logo.svg
bank-of-india|Bankofindia.svg
dhanlaxmi-bank|Dhanlaxmi Bank logo.svg
lakshmi-vilas-bank|Lakshmi Vilas Bank logo.svg
catholic-syrian-bank|Catholic Syrian Bank logo.svg
uco-bank|UCOBank.svg
indian-overseas-bank|Indian Overseas Bank logo.svg
karnataka-bank|Karnataka Bank logo.svg
kotak-mahindra-bank|Kotak Mahindra Bank logo.svg
indusind-bank|IndusInd Bank logo.svg
EOF
)

echo "$LIST" | while IFS='|' read -r slug filename; do
  [ -z "$slug" ] && continue
  [ -z "$filename" ] && continue
  out="$DEST/$slug.svg"
  if [ -s "$out" ] && [ "$slug" != "karnataka-bank" ]; then
    echo "✓ $slug (already exists)"
    continue
  fi
  url="https://commons.wikimedia.org/wiki/Special:Redirect/file/$(printf %s "$filename" | sed 's/ /_/g')"
  echo "→ $slug ← $filename"
  curl -sSL --fail \
    -A "NajimSalesBot/1.0 (https://najimsales.com; contact: hello@najimsales.com)" \
    "$url" -o "$out"
  rc=$?
  if [ $rc -ne 0 ] || [ ! -s "$out" ]; then
    echo "  FAIL ($rc)"
    rm -f "$out"
    continue
  fi
  head -c 500 "$out" | grep -qiE '<svg|<\?xml' || {
    echo "  NOT SVG — discarding"
    rm -f "$out"
    continue
  }
  echo "  ok ($(wc -c <"$out") bytes)"
done

echo
echo "=== Final Indian bank logo inventory ==="
ls -1 "$DEST" | grep -iE "(axis|hdfc|icici|sbi|state-bank|kotak|indusind|yes|baroda|idbi|federal|punjab|canara|citi|hsbc|standard|rbl|idfc|au|bandhan|uco|maharashtra|karnataka|tmb|dcb|csb|esaf|jio|airtel|karur|south-indian|city-union|sbm|syndicate|indian-bank|bank-of-india|central-bank|dhanlaxmi|lakshmi|catholic)" | sort
