#!/usr/bin/env bash
# Builds the installable plugin zip: a fresh production build and only the
# files the plugin needs. The zip holds one folder, circleone-satakunta-events/.
set -euo pipefail
cd "$(dirname "$0")/.."

slug="circleone-satakunta-events"
stage="$(mktemp -d)"
trap 'rm -rf "$stage"' EXIT

# Always package a fresh production build: a running dev watcher can leave
# development-mode files in build/ that break the frontend when shipped.
npm run build

mkdir "$stage/$slug"
cp "$slug.php" readme.txt LICENSE "$stage/$slug/"
cp -R build includes assets "$stage/$slug/"

# The PHP side holds the dev API URL in source; the package gets the prod URL
# from config.json. (JavaScript gets its URL from webpack at build time.)
node -e '
	const fs = require( "fs" );
	const { dev, prod } = require( "./config.json" );
	const file = process.argv[ 1 ];
	const source = fs.readFileSync( file, "utf8" );
	if ( ! source.includes( dev.apiUrl ) ) {
		console.error( "ERROR: dev API URL not found in " + file );
		process.exit( 1 );
	}
	fs.writeFileSync( file, source.split( dev.apiUrl ).join( prod.apiUrl ) );
' "$stage/$slug/$slug.php"

rm -f "$slug.zip"
( cd "$stage" && zip -r -q -X "$OLDPWD/$slug.zip" "$slug" )

unzip -l "$slug.zip"
