#!/bin/sh
# Runs every test against ../index.html. Needs Node; no packages.
set -e
cd "$(dirname "$0")"
tmp=$(mktemp -d)
python3 -c "import re,sys;s=open('../index.html').read();open(sys.argv[1],'w').write(re.search(r'<script>(.*?)</script>',s,re.S).group(1))" "$tmp/full.js"
node guard.test.js ../index.html
node yard.test.js ../index.html
node smoke.js "$tmp/full.js"
node perfect.js "$tmp/full.js"
rm -rf "$tmp"
echo "all tests passed"
