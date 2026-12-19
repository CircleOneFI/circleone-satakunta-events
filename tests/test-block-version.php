<?php
/**
 * WordPress puts a block's version in the address of its stylesheets. The
 * blocks must carry the plugin's version there, so the address changes with
 * every release and a browser does not keep the styles of the old one.
 */

require_once dirname( __DIR__ ) . '/circleone-satakunta-events.php';

/**
 * The version being released, from a source the plugin file does not read.
 */
function released_version(): string {
	preg_match( '/^Stable tag:\s*(\S+)/m', file_get_contents( dirname( __DIR__ ) . '/readme.txt' ), $match );
	return $match[1];
}

test(
	"block version: the plugin's blocks get the plugin version",
	function () {
		$metadata = satakunta_events_block_version(
			array(
				'name'    => 'satakunta-events/calendar',
				'version' => '0.1.0',
			)
		);

		assert_same( released_version(), $metadata['version'] );
	}
);

test(
	'block version: other blocks keep their own version',
	function () {
		$other = array(
			'name'    => 'core/paragraph',
			'version' => '1.2.3',
		);

		assert_same( $other, satakunta_events_block_version( $other ) );
		assert_same( array(), satakunta_events_block_version( array() ) );
	}
);
