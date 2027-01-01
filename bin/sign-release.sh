#!/usr/bin/env bash
# Signs the draft release the release workflow made for a tag, and publishes it.
#
#   bin/sign-release.sh v3.7.0
#
# Sites install an update only when its zip carries a signature of a key in
# GitHub_Updater::RELEASE_KEYS for that release, so this runs on the
# maintainer's computer with the key git signs commits with. It builds the zip
# here from the tag, in a temporary folder, with the same build the workflow
# runs (npm ci and the tag's scripts/build-plugin-zip.sh), and signs that zip,
# never bytes from GitHub. The draft's zip must hold the same files with the
# same bytes, the compiled build/ included: the signature then also says that
# the maintainer's build of the tag equals the workflow's. The local zip and
# its signature replace the draft's zip; the other files of the draft (the
# software bills of materials) stay.
#
# After publishing it removes all but the three newest releases: sites take
# only the latest one, and the tags of the removed ones stay.
set -euo pipefail
cd "$(dirname "$0")/.."

tag="${1:?usage: bin/sign-release.sh vX.Y.Z}"
repo="CircleOneFI/circleone-satakunta-events"
slug="circleone-satakunta-events"
namespace="circleone-satakunta-events-release"
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT

if [ "$(gh release view "$tag" --repo "$repo" --json isDraft --jq .isDraft)" != "true" ]; then
	echo "$tag is not a draft release. A published release cannot be changed: release a new version." >&2
	exit 1
fi

commit="$(git rev-parse "$tag^{commit}")"
remote="$(git ls-remote origin "refs/tags/$tag^{}" "refs/tags/$tag" | tail -1 | cut -f1)"
if [ "$commit" != "$remote" ] || ! git merge-base --is-ancestor "$commit" main; then
	echo "$tag here ($commit) is not the pushed $tag ($remote) on main." >&2
	exit 1
fi

# Build the zip from the tag alone: the repository's own node_modules and
# build/ are not used. npm ci installs the packages of the tag's lockfile.
# Dependency code runs in this build: give it no signing agent, no tokens and
# not the real home directory (npm keeps its cache), and run no install scripts.
mkdir "$work/home"
build_env=( env -i "PATH=$PATH" "HOME=$work/home" "npm_config_cache=$HOME/.npm" "LANG=${LANG:-C}" )
mkdir "$work/src"
git archive "$tag" | tar -x -C "$work/src"
(
	cd "$work/src"
	"${build_env[@]}" npm ci --ignore-scripts --no-audit --no-fund
	"${build_env[@]}" ./scripts/build-plugin-zip.sh
)

gh release download "$tag" --repo "$repo" --pattern "$slug.zip" --dir "$work/release"
mkdir "$work/released" "$work/local"
unzip -q "$work/release/$slug.zip" -d "$work/released"
unzip -q "$work/src/$slug.zip" -d "$work/local"

# Every file, build/ included, by name and by bytes.
if ! diff -r "$work/released" "$work/local" >/dev/null; then
	echo "The zip of the draft release differs from $tag built here. Not signed:" >&2
	diff -rq "$work/released" "$work/local" >&2 || true
	exit 1
fi

key="$(git config --get user.signingkey)"
case "$key" in
	ssh-*) printf '%s\n' "$key" > "$work/key.pub" ;;
	*) cp "${key/#\~/$HOME}" "$work/key.pub" ;;
esac
signer="$(git config --get gpg.ssh.program || echo ssh-keygen)"
# No extension: ssh-keygen appends .sig, some signers replace the extension.
cp "$work/src/$slug.zip" "$work/payload"
"$signer" -Y sign -n "$namespace-$tag" -f "$work/key.pub" "$work/payload"
mkdir "$work/upload"
cp "$work/src/$slug.zip" "$work/upload/$slug.zip"
mv "$work/payload.sig" "$work/upload/$slug.zip.sig"

# Check the signature as the plugin does, with the keys the tag trusts.
git show "$tag:includes/class-github-updater.php" > "$work/updater.php"
# shellcheck disable=SC2016 # PHP code: $argv is PHP's, not the shell's.
if ! php -r 'define( "ABSPATH", "/" ); require $argv[1]; exit( \CircleOne\SatakuntaEvents\GitHub_Updater::verify_signature( $argv[2], (string) file_get_contents( $argv[3] ), \CircleOne\SatakuntaEvents\GitHub_Updater::RELEASE_KEYS, $argv[4] ) ? 0 : 1 );' "$work/updater.php" "$work/upload/$slug.zip" "$work/upload/$slug.zip.sig" "$tag"; then
	echo "The plugin would refuse this signature: is your key in GitHub_Updater::RELEASE_KEYS?" >&2
	exit 1
fi

gh release upload "$tag" "$work/upload/$slug.zip" "$work/upload/$slug.zip.sig" --repo "$repo" --clobber
gh release edit "$tag" --repo "$repo" --draft=false --latest
echo "Published $tag with its signature."

# Only the newest releases stay downloadable: sites take the latest one alone.
# The tags of the removed releases stay, so any version can be built again.
# The release is published by now, so a failure here is reported, not fatal.
keep=3
if old_tags="$(gh release list --repo "$repo" --exclude-drafts --limit 100 --json tagName,publishedAt --jq "sort_by(.publishedAt) | reverse | .[$keep:][].tagName")"; then
	while IFS= read -r old_tag; do
		[ -n "$old_tag" ] || continue
		if gh release delete "$old_tag" --repo "$repo" --yes </dev/null; then
			echo "Removed the old release $old_tag: its tag stays."
		else
			echo "Could not remove the old release $old_tag." >&2
		fi
	done <<< "$old_tags"
else
	echo "Could not list the releases to remove the old ones." >&2
fi
