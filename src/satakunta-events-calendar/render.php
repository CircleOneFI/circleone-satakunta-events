<?php

/**
 * Server-side rendering of the Events Calendar block.
 *
 * @see https://github.com/WordPress/gutenberg/blob/trunk/docs/reference-guides/block-api/block-metadata.md#render
 *
 * @var array    $attributes Block attributes.
 * @var string   $content    Block default content.
 * @var WP_Block $block      Block instance.
 */

// The page language decides; the saved attribute is only kept for valid markup
$attributes['language'] = satakunta_events_frontend_language();

// Hydration data-attributes, driven by the block.json attribute schema
$data_attr_string   = satakunta_events_data_attributes($attributes, $block);
$wrapper_attributes = get_block_wrapper_attributes();
?>
<div <?php echo $wrapper_attributes . $data_attr_string; ?>>
	<div class="satakunta-events-calendar__loading">
		<div class="satakunta-events-calendar__loading-skeleton">
			<?php for ($i = 0; $i < 4; $i++) : ?>
				<div class="satakunta-events-calendar__loading-card">
					<div class="satakunta-events-calendar__loading-image"></div>
					<div class="satakunta-events-calendar__loading-content">
						<div class="satakunta-events-calendar__loading-title"></div>
						<div class="satakunta-events-calendar__loading-meta"></div>
					</div>
				</div>
			<?php endfor; ?>
		</div>
	</div>
</div>
