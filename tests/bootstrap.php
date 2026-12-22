<?php
/**
 * Stand-ins for the WordPress functions the updater and the plugin file call,
 * so the tests run with plain PHP. Each test sets what WordPress "knows" through WP_Stub.
 */

define( 'ABSPATH', __DIR__ . '/' );

/** Where the tests pretend the plugin is installed. */
const TEST_PLUGIN_FILE = '/var/www/wp-content/plugins/circleone-satakunta-events/circleone-satakunta-events.php';

final class WP_Stub {
	/** @var array<string, list<array{0: callable, 1: int}>> */
	public static array $hooks      = array();
	public static array $transients = array();
	/** Responses wp_remote_get() returns, in order. */
	public static array $http = array();
	/** Addresses wp_remote_get() was asked for. */
	public static array $requests = array();
	/** The WordPress the site runs. */
	public static string $wp_version = '7.2';

	/**
	 * Clears everything a test may have set.
	 */
	public static function reset(): void {
		self::$hooks      = array();
		self::$transients = array();
		self::$http       = array();
		self::$requests   = array();
		self::$wp_version = '7.2';
	}
}

class WP_Error {
	public function __construct( public string $code = '' ) {}
}

function is_wp_error( mixed $thing ): bool {
	return $thing instanceof WP_Error;
}

function add_filter( string $hook, callable $callback, int $priority = 10, int $accepted_args = 1 ): bool {
	WP_Stub::$hooks[ $hook ][] = array( $callback, $accepted_args );
	return true;
}

function add_action( string $hook, callable $callback, int $priority = 10, int $accepted_args = 1 ): bool {
	return add_filter( $hook, $callback, $priority, $accepted_args );
}

function esc_html( string $text ): string {
	return htmlspecialchars( $text, ENT_QUOTES );
}

function wpautop( string $text ): string {
	return '<p>' . $text . '</p>';
}

function untrailingslashit( string $value ): string {
	return rtrim( $value, '/\\' );
}

function plugin_basename( string $file ): string {
	return basename( dirname( $file ) ) . '/' . basename( $file );
}

/**
 * Reads header fields from the top of a file, as WordPress does.
 */
function get_file_data( string $file, array $headers ): array {
	$top  = (string) file_get_contents( $file, false, null, 0, 8192 );
	$data = array();
	foreach ( $headers as $key => $header ) {
		$found        = preg_match( '/^[ \t\/*#@]*' . preg_quote( $header, '/' ) . ':(.*)$/mi', $top, $match );
		$data[ $key ] = $found ? trim( $match[1] ) : '';
	}
	return $data;
}

function get_bloginfo( string $show = '' ): string {
	return 'version' === $show ? WP_Stub::$wp_version : '';
}

function get_plugin_data( string $file, bool $markup = true, bool $translate = true ): array {
	return array(
		'Name'        => 'CircleOne Satakunta Events -tapahtumat',
		'Author'      => 'CircleOne',
		'Description' => 'Tapahtumat <lohkoina>.',
		'RequiresWP'  => '7.2',
		'RequiresPHP' => '8.4',
	);
}

function get_site_transient( string $key ): mixed {
	return WP_Stub::$transients[ $key ] ?? false;
}

function set_site_transient( string $key, mixed $value, int $expiration = 0 ): bool {
	WP_Stub::$transients[ $key ] = $value;
	return true;
}

function delete_site_transient( string $key ): bool {
	unset( WP_Stub::$transients[ $key ] );
	return true;
}

function wp_remote_get( string $url, array $args = array() ): array|WP_Error {
	WP_Stub::$requests[] = $url;
	return array_shift( WP_Stub::$http ) ?? new WP_Error( 'http_request_failed' );
}

function wp_remote_retrieve_response_code( array|WP_Error $response ): int|string {
	return is_array( $response ) ? ( $response['response']['code'] ?? '' ) : '';
}

function wp_remote_retrieve_body( array|WP_Error $response ): string {
	return is_array( $response ) ? ( $response['body'] ?? '' ) : '';
}

require dirname( __DIR__ ) . '/includes/class-github-updater.php';
