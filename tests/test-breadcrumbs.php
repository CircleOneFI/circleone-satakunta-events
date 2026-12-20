<?php
/**
 * The event page is one WordPress page that shows a different event by its
 * address, so the breadcrumbs block knows only the page. The plugin completes
 * the trail: home / events list / name of the event.
 */

require_once dirname( __DIR__ ) . '/circleone-satakunta-events.php';

const TEST_HOME = array(
	'label' => 'Etusivu',
	'url'   => 'https://example.test/',
);
const TEST_LIST = array(
	'label'      => 'Tapahtumat',
	'url'        => 'https://example.test/tapahtumat/',
	'allow_html' => true,
);
const TEST_PAGE = array(
	'label'      => 'Tapahtuma',
	'allow_html' => true,
);

/**
 * The labels of a trail, with an asterisk on the linked ones.
 */
function trail_labels( array $items ): string {
	return implode(
		' / ',
		array_map( fn( $item ) => $item['label'] . ( empty( $item['url'] ) ? '' : '*' ), $items )
	);
}

test(
	'breadcrumbs: the trail ends with the events list and the name of the event',
	function () {
		$trail = satakunta_events_breadcrumb_trail( array( TEST_HOME, TEST_PAGE ), 'Joulukahvila', TEST_LIST );

		assert_same( 'Etusivu* / Tapahtumat* / Joulukahvila', trail_labels( $trail ) );
	}
);

test(
	'breadcrumbs: the name of the event is plain text, so it is escaped when printed',
	function () {
		$trail = satakunta_events_breadcrumb_trail( array( TEST_HOME, TEST_PAGE ), 'Rock <b>&</b> roll', TEST_LIST );

		assert_same( array( 'label' => 'Rock <b>&</b> roll' ), $trail[2] );
	}
);

test(
	'breadcrumbs: the events list is not added twice when the event page is its child',
	function () {
		$parent = array(
			'label'      => 'Tapahtumat',
			'url'        => 'https://example.test/tapahtumat',
			'allow_html' => true,
		);
		$trail  = satakunta_events_breadcrumb_trail( array( TEST_HOME, $parent, TEST_PAGE ), 'Joulukahvila', TEST_LIST );

		assert_same( 'Etusivu* / Tapahtumat* / Joulukahvila', trail_labels( $trail ) );
	}
);

test(
	'breadcrumbs: without an events list page only the name changes',
	function () {
		$trail = satakunta_events_breadcrumb_trail( array( TEST_HOME, TEST_PAGE ), 'Joulukahvila', null );

		assert_same( 'Etusivu* / Joulukahvila', trail_labels( $trail ) );
	}
);

test(
	'breadcrumbs: a trail that already ends with the name of the event stays as it is',
	function () {
		$done = array( TEST_HOME, TEST_LIST, array( 'label' => 'Joulukahvila' ) );

		assert_same( $done, satakunta_events_breadcrumb_trail( $done, 'Joulukahvila', TEST_LIST ) );
	}
);

test(
	'breadcrumbs: when the block hides the current page, the trail ends with the events list',
	function () {
		$trail = satakunta_events_breadcrumb_trail( array( TEST_HOME ), 'Joulukahvila', TEST_LIST );

		assert_same( 'Etusivu* / Tapahtumat*', trail_labels( $trail ) );
	}
);
