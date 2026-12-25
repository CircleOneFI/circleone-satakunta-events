<?php

use CircleOne\SatakuntaEvents\GitHub_Updater;

const TEST_REPO        = 'CircleOneFI/circleone-satakunta-events';
const TEST_PLUGIN_BASE = 'circleone-satakunta-events/circleone-satakunta-events.php';
const TEST_PACKAGE     = 'https://github.com/CircleOneFI/circleone-satakunta-events/releases/download/v3.1.0/circleone-satakunta-events.zip';

/** A file of tests/fixtures/signature: bytes signed with ssh-keygen -Y sign and a throwaway key. */
function signature_fixture( string $name ): string {
	return (string) file_get_contents( __DIR__ . '/fixtures/signature/' . $name );
}

/** An updater that trusts the throwaway key of the fixtures. */
function updater(): GitHub_Updater {
	return new GitHub_Updater( TEST_PLUGIN_FILE, TEST_REPO, array( signature_fixture( 'release.pub' ) ) );
}

/**
 * A response like the one GitHub gives for releases/latest.
 */
function release_response( array $release = array(), int $code = 200 ): array {
	$tag      = (string) ( $release['tag_name'] ?? 'v3.1.0' );
	$release += array(
		'tag_name'     => $tag,
		'body'         => 'Korjattu <kalenteri>.',
		'published_at' => '2026-12-18T10:00:00Z',
		'assets'       => array(
			array(
				'name'                 => 'circleone-satakunta-events.zip',
				'browser_download_url' => 'https://github.com/' . TEST_REPO . '/releases/download/' . $tag . '/circleone-satakunta-events.zip',
			),
			array(
				'name'                 => 'circleone-satakunta-events.zip.sig',
				'browser_download_url' => 'https://github.com/' . TEST_REPO . '/releases/download/' . $tag . '/circleone-satakunta-events.zip.sig',
			),
		),
	);
	return array(
		'response' => array( 'code' => $code ),
		'body'     => json_encode( $release ),
	);
}

test(
	'updater: offers the latest release with the zip the release workflow built',
	function (): void {
		WP_Stub::$http = array( release_response() );

		$update = updater()->check( false, array(), TEST_PLUGIN_BASE );

		assert_same( '3.1.0', $update['version'] );
		assert_same( 'circleone-signed:' . TEST_PACKAGE, $update['package'], 'only this plugin\'s download filter can fetch it' );
		assert_same( 'circleone-satakunta-events', $update['slug'] );
		assert_same( 'https://github.com/CircleOneFI/circleone-satakunta-events', $update['url'] );
		assert_same( array( 'https://api.github.com/repos/CircleOneFI/circleone-satakunta-events/releases/latest' ), WP_Stub::$requests );
	}
);

/**
 * The plugin as it is installed on a site: its main file's path, with the
 * readme.txt of the zip beside it.
 */
function an_installed_plugin( string $readme ): string {
	$folder = sys_get_temp_dir() . '/circleone-satakunta-events-test-' . getmypid() . '/circleone-satakunta-events';
	if ( ! is_dir( $folder ) ) {
		mkdir( $folder, 0700, true );
		register_shutdown_function(
			static function () use ( $folder ): void {
				unlink( $folder . '/readme.txt' );
				rmdir( $folder );
				rmdir( dirname( $folder ) );
			}
		);
	}
	file_put_contents( $folder . '/readme.txt', $readme );
	return $folder . '/circleone-satakunta-events.php';
}

/** The headers WordPress has read from the main file and hands to the update check. */
const INSTALLED_HEADERS = array(
	'RequiresWP'  => '7.2',
	'RequiresPHP' => '8.4',
);

test(
	'updater: the offer says which WordPress and PHP the plugin needs and which WordPress it is tested with',
	function (): void {
		WP_Stub::$http = array( release_response() );
		$updater       = new GitHub_Updater( an_installed_plugin( "=== Plugin ===\nRequires at least: 7.2\nTested up to: 7.2\nStable tag: 1.0.0\n" ), TEST_REPO );

		$update = $updater->check( false, INSTALLED_HEADERS, TEST_PLUGIN_BASE );

		assert_same( '7.2', $update['requires'] );
		assert_same( '8.4', $update['requires_php'] );
		assert_same( '7.2', $update['tested'] );
	}
);

test(
	'updater: "Tested up to 7.2" covers the patch releases of 7.2 and nothing newer',
	function (): void {
		$plugin = an_installed_plugin( "=== Plugin ===\nTested up to: 7.2\n" );
		$tested = static function ( string $running ) use ( $plugin ): string {
			WP_Stub::$transients = array();
			WP_Stub::$http       = array( release_response() );
			WP_Stub::$wp_version = $running;
			return ( new GitHub_Updater( $plugin, TEST_REPO ) )->check( false, INSTALLED_HEADERS, TEST_PLUGIN_BASE )['tested'];
		};

		// WordPress compares the two numbers as they are, so 7.2 alone would count as untested on 7.2.1.
		assert_same( '7.2.1', $tested( '7.2.1' ) );
		assert_same( '7.2.1', $tested( '7.2.1-RC1' ) );
		assert_same( '7.2', $tested( '7.2' ) );
		assert_same( '7.2', $tested( '7.3' ) );
		assert_same( '7.2', $tested( '7.20' ) );
	}
);

test(
	'updater: an installed plugin without a readme.txt or version headers gets an offer without them',
	function (): void {
		WP_Stub::$http = array( release_response() );

		$update = updater()->check( false, array(), TEST_PLUGIN_BASE );

		assert_same( array( 'slug', 'version', 'url', 'package' ), array_keys( $update ) );
	}
);

test(
	'updater: the "View details" window says which WordPress the plugin is tested with',
	function (): void {
		WP_Stub::$http = array( release_response() );
		$updater       = new GitHub_Updater( an_installed_plugin( "=== Plugin ===\nTested up to: 7.2\n" ), TEST_REPO );

		$info = $updater->details( false, 'plugin_information', (object) array( 'slug' => 'circleone-satakunta-events' ) );

		assert_same( '7.2', $info->tested );
		assert_same( '7.2', $info->requires );
		assert_same( '8.4', $info->requires_php );
	}
);

test(
	'updater: leaves other plugins hosted on GitHub alone',
	function (): void {
		WP_Stub::$http = array( release_response() );

		assert_same( false, updater()->check( false, array(), 'other-plugin/other-plugin.php' ) );
		assert_same( array(), WP_Stub::$requests );
	}
);

test(
	'updater: asks GitHub once and then answers from the cache',
	function (): void {
		WP_Stub::$http = array( release_response() );

		updater()->check( false, array(), TEST_PLUGIN_BASE );
		$second = updater()->check( false, array(), TEST_PLUGIN_BASE );

		assert_same( '3.1.0', $second['version'] );
		assert_same( 1, count( WP_Stub::$requests ) );
	}
);

test(
	'updater: a failed request gives no update and is not repeated on the next check',
	function (): void {
		WP_Stub::$http = array( release_response( array(), 403 ), release_response() );

		assert_same( false, updater()->check( false, array(), TEST_PLUGIN_BASE ) );
		assert_same( false, updater()->check( false, array(), TEST_PLUGIN_BASE ) );
		assert_same( 1, count( WP_Stub::$requests ) );
	}
);

test(
	'updater: "Check again" asks GitHub again',
	function (): void {
		WP_Stub::$http = array( release_response(), release_response( array( 'tag_name' => 'v3.2.0' ) ) );

		updater()->check( false, array(), TEST_PLUGIN_BASE );
		updater()->forget();
		$update = updater()->check( false, array(), TEST_PLUGIN_BASE );

		assert_same( '3.2.0', $update['version'] );
	}
);

test(
	'updater: a connection error gives no update',
	function (): void {
		assert_same( false, updater()->check( false, array(), TEST_PLUGIN_BASE ) );
	}
);

test(
	'updater: a release without the plugin zip is ignored',
	function (): void {
		WP_Stub::$http = array(
			release_response(
				array(
					'assets' => array(
						array(
							'name'                 => 'notes.txt',
							'browser_download_url' => 'https://github.com/CircleOneFI/circleone-satakunta-events/releases/download/v3.1.0/notes.txt',
						),
					),
				)
			),
		);

		assert_same( false, updater()->check( false, array(), TEST_PLUGIN_BASE ) );
	}
);

test(
	'updater: a zip that is not served from github.com is ignored',
	function (): void {
		WP_Stub::$http = array(
			release_response(
				array(
					'assets' => array(
						array(
							'name'                 => 'circleone-satakunta-events.zip',
							'browser_download_url' => 'https://example.test/circleone-satakunta-events.zip',
						),
					),
				)
			),
		);

		assert_same( false, updater()->check( false, array(), TEST_PLUGIN_BASE ) );
	}
);

test(
	'updater: a tag that is not a version number is ignored',
	function (): void {
		WP_Stub::$http = array( release_response( array( 'tag_name' => 'nightly' ) ) );

		assert_same( false, updater()->check( false, array(), TEST_PLUGIN_BASE ) );
	}
);

test(
	'updater: a body that is not JSON is ignored',
	function (): void {
		WP_Stub::$http = array(
			array(
				'response' => array( 'code' => 200 ),
				'body'     => '<html>',
			),
		);

		assert_same( false, updater()->check( false, array(), TEST_PLUGIN_BASE ) );
	}
);

test(
	'details: the "View details" window gets the release and its notes as escaped text',
	function (): void {
		WP_Stub::$http = array( release_response() );

		$info = updater()->details( false, 'plugin_information', (object) array( 'slug' => 'circleone-satakunta-events' ) );

		assert_same( 'CircleOne Satakunta Events -tapahtumat', $info->name );
		assert_same( '3.1.0', $info->version );
		assert_same( 'circleone-signed:' . TEST_PACKAGE, $info->download_link );
		assert_same( '8.4', $info->requires_php );
		assert_same( '<p>Korjattu &lt;kalenteri&gt;.</p>', $info->sections['changelog'] );
		assert_same( '<p>Tapahtumat &lt;lohkoina&gt;.</p>', $info->sections['description'] );
	}
);

test(
	'details: other plugins and other questions are passed through',
	function (): void {
		WP_Stub::$http = array( release_response() );

		assert_same( false, updater()->details( false, 'plugin_information', (object) array( 'slug' => 'akismet' ) ) );
		assert_same( false, updater()->details( false, 'query_plugins', (object) array( 'slug' => 'circleone-satakunta-events' ) ) );
		assert_same( array(), WP_Stub::$requests );
	}
);

test(
	'updater: registers for update checks, the details window and "Check again"',
	function (): void {
		updater()->register();

		$hooks = array_keys( WP_Stub::$hooks );
		assert_same( true, in_array( 'update_plugins_github.com', $hooks, true ) );
		assert_same( true, in_array( 'plugins_api', $hooks, true ) );
		assert_same( true, in_array( 'delete_site_transient_update_plugins', $hooks, true ) );
		assert_same( true, in_array( 'upgrader_pre_download', $hooks, true ) );
	}
);

test(
	'updater: a zip of another repository or another release is not offered',
	function (): void {
		foreach ( array(
			'https://github.com/someone/circleone-satakunta-events/releases/download/v3.1.0/circleone-satakunta-events.zip',
			'https://github.com/CircleOneFI/circleone-satakunta-events/releases/download/v3.0.0/circleone-satakunta-events.zip',
			'https://github.com/CircleOneFI/circleone-satakunta-events/raw/main/circleone-satakunta-events.zip',
		) as $url ) {
			WP_Stub::reset();
			$assets        = json_decode( release_response()['body'], true )['assets'];
			$assets[0]     = array(
				'name'                 => 'circleone-satakunta-events.zip',
				'browser_download_url' => $url,
			);
			WP_Stub::$http = array( release_response( array( 'assets' => $assets ) ) );

			assert_same( false, updater()->check( false, array(), TEST_PLUGIN_BASE ), $url );
		}
	}
);

test(
	'updater: a release without the maintainer\'s signature, or with one from another release, is not offered',
	function (): void {
		$zip = array(
			'name'                 => 'circleone-satakunta-events.zip',
			'browser_download_url' => TEST_PACKAGE,
		);
		foreach ( array(
			array( $zip ),
			array(
				$zip,
				array(
					'name'                 => 'circleone-satakunta-events.zip.sig',
					'browser_download_url' => 'https://github.com/CircleOneFI/circleone-satakunta-events/releases/download/v3.0.0/circleone-satakunta-events.zip.sig',
				),
			),
		) as $assets ) {
			WP_Stub::reset();
			WP_Stub::$http = array( release_response( array( 'assets' => $assets ) ) );

			assert_same( false, updater()->check( false, array(), TEST_PLUGIN_BASE ) );
		}
	}
);

test(
	'signature: one ssh-keygen made with the release key over these bytes for this release is valid',
	function (): void {
		$file = __DIR__ . '/fixtures/signature/package.bin';
		$keys = array( signature_fixture( 'release.pub' ) );

		assert_same( true, GitHub_Updater::verify_signature( $file, signature_fixture( 'release.sig' ), $keys, 'v3.1.0' ) );
		assert_same( false, GitHub_Updater::verify_signature( $file, signature_fixture( 'release.sig' ), $keys, 'v3.2.0' ), 'the zip of v3.1.0 attached to another release' );
		assert_same( false, GitHub_Updater::verify_signature( $file, signature_fixture( 'other-release.sig' ), $keys, 'v3.1.0' ), 'signed for another release' );
		assert_same( false, GitHub_Updater::verify_signature( $file, signature_fixture( 'other-key.sig' ), $keys, 'v3.1.0' ), 'another key' );
		assert_same( false, GitHub_Updater::verify_signature( $file, signature_fixture( 'wrong-namespace.sig' ), $keys, 'v3.1.0' ), 'signed for another plugin' );
		assert_same( false, GitHub_Updater::verify_signature( $file, '', $keys, 'v3.1.0' ), 'no signature' );
		assert_same( false, GitHub_Updater::verify_signature( $file, "-----BEGIN SSH SIGNATURE-----\nU1NIU0lH\n-----END SSH SIGNATURE-----", $keys, 'v3.1.0' ), 'a broken signature' );
		assert_same( false, GitHub_Updater::verify_signature( $file, signature_fixture( 'release.sig' ), array(), 'v3.1.0' ), 'no trusted key' );

		$changed = tempnam( sys_get_temp_dir(), 'satakunta-events' );
		file_put_contents( $changed, file_get_contents( $file ) . 'x' );
		$valid = GitHub_Updater::verify_signature( $changed, signature_fixture( 'release.sig' ), $keys, 'v3.1.0' );
		unlink( $changed );
		assert_same( false, $valid, 'changed bytes' );
	}
);

test(
	'signature: the plugin trusts at least one Ed25519 release key',
	function (): void {
		assert_same( true, count( GitHub_Updater::RELEASE_KEYS ) > 0 );
		foreach ( GitHub_Updater::RELEASE_KEYS as $key ) {
			$blob = base64_decode( explode( ' ', $key )[1] ?? '', true );
			assert_same( true, str_starts_with( $key, 'ssh-ed25519 ' ) && is_string( $blob ) && 51 === strlen( $blob ), $key );
		}
	}
);

/** The temporary files download_url() has left behind. */
function downloads_left(): array {
	return glob( sys_get_temp_dir() . '/satakunta-events-download-*' ) ?: array();
}

/**
 * WordPress downloads the package of an update through upgrader_pre_download
 * first. GitHub serves the fixture zip at $package and $signature next to it.
 */
function update_download( GitHub_Updater $updater, string $package, ?string $signature = null, array $hook_extra = array() ): mixed {
	WP_Stub::$downloads = array( (string) preg_replace( '#^circleone-signed:#', '', $package ) => signature_fixture( 'package.bin' ) );
	WP_Stub::$requests  = array();
	WP_Stub::$http      = array(
		null === $signature
			? array(
				'response' => array( 'code' => 404 ),
				'body'     => 'Not Found',
			)
			: array(
				'response' => array( 'code' => 200 ),
				'body'     => $signature,
			),
	);
	return $updater->verify_download( false, $package, null, $hook_extra );
}

test(
	'signature: an update is installed when its zip carries the maintainer\'s signature for its release',
	function (): void {
		$file = update_download( updater(), 'circleone-signed:' . TEST_PACKAGE, signature_fixture( 'release.sig' ) );

		assert_same( true, is_string( $file ), 'the downloaded file is installed' );
		assert_same( signature_fixture( 'package.bin' ), file_get_contents( $file ) );
		assert_same( array( TEST_PACKAGE . '.sig' ), WP_Stub::$requests );
		unlink( $file );
	}
);

test(
	'signature: an update without a valid signature is refused and its download deleted',
	function (): void {
		$before = downloads_left();
		foreach ( array( 'other-key.sig', 'other-release.sig', 'wrong-namespace.sig', null ) as $sig ) {
			$result = update_download( updater(), 'circleone-signed:' . TEST_PACKAGE, null === $sig ? null : signature_fixture( $sig ) );

			assert_same( true, is_wp_error( $result ) && 'circleone_package_signature' === $result->code, (string) $sig );
			assert_same( $before, downloads_left(), 'the refused zip is deleted' );
		}
	}
);

test(
	'signature: the signed zip of one release is refused under another release',
	function (): void {
		$before = downloads_left();
		$result = update_download( updater(), 'https://github.com/CircleOneFI/circleone-satakunta-events/releases/download/v3.9.0/circleone-satakunta-events.zip', signature_fixture( 'release.sig' ) );

		assert_same( true, is_wp_error( $result ) );
		assert_same( $before, downloads_left(), 'the refused zip is deleted' );
	}
);

test(
	'signature: a package of this plugin from anywhere but its releases is refused without downloading it',
	function (): void {
		foreach ( array(
			'https://example.test/circleone-satakunta-events.zip',
			'https://example.test/?https://github.com/CircleOneFI/circleone-satakunta-events/releases/download/v3.1.0/circleone-satakunta-events.zip',
			'https://github.com/CircleOneFI/circleone-satakunta-events/releases/download/v3.1.0/other.zip',
			'https://github.com/CircleOneFI/circleone-satakunta-events/releases/download/v3.1.0/sub/circleone-satakunta-events.zip',
			'https://github.com/CircleOneFI/circleone-satakunta-events/releases/download/v3.1.0/circleone-satakunta-events.zip.sig',
			'https://github.com/CircleOneFI/circleone-satakunta-events/releases/download/v3.1.0/circleone-satakunta-events-old.zip',
		) as $package ) {
			$result = update_download( updater(), $package, signature_fixture( 'release.sig' ), array( 'plugin' => TEST_PLUGIN_BASE ) );

			assert_same( true, is_wp_error( $result ), $package );
			assert_same( array(), WP_Stub::$requests, 'is not even downloaded' );
		}
		// The address alone marks a package of this repository, whatever WordPress says it updates.
		$result = update_download( updater(), 'https://github.com/CircleOneFI/circleone-satakunta-events/releases/download/v3.1.0/other.zip', signature_fixture( 'release.sig' ) );
		assert_same( true, is_wp_error( $result ) );
	}
);

test(
	'signature: the packages of other plugins are left to WordPress',
	function (): void {
		assert_same( false, update_download( updater(), 'https://downloads.wordpress.org/plugin/akismet.zip', null, array( 'plugin' => 'akismet/akismet.php' ) ) );
		assert_same( false, update_download( updater(), 'https://github.com/CircleOneFI/circleone-login-logo/releases/download/v1.0.0/circleone-login-logo.zip', null, array( 'plugin' => 'circleone-login-logo/circleone-login-logo.php' ) ) );
		assert_same( array(), WP_Stub::$requests );
	}
);

test(
	'signature: without this plugin\'s download filter WordPress cannot fetch the offered package',
	function (): void {
		WP_Stub::$http = array( release_response() );
		$package       = updater()->check( false, array(), TEST_PLUGIN_BASE )['package'];
		// A deactivated plugin, a site of a network where it is not network active, wp --skip-plugins:
		// WordPress then downloads the package itself, and download_url() takes only web addresses.
		// GitHub would serve the zip at either address; download_url() refuses the address itself.
		WP_Stub::$downloads = array(
			TEST_PACKAGE => signature_fixture( 'package.bin' ),
			$package    => signature_fixture( 'package.bin' ),
		);

		assert_same( true, is_wp_error( download_url( $package ) ) );
		assert_same( false, file_exists( $package ), 'nor is it a local file' );
	}
);
