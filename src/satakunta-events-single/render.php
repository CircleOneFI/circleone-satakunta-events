<?php

/**
 * Server-side rendering of the Single Event block.
 *
 * Renders the full event page markup in PHP: the block ships no frontend
 * JS. Shares the transient-cached fetch with the SEO title/meta hooks, and
 * mirrors the markup contract of the React EventDetails component (used by
 * the list/calendar popovers) so the same styles serve both.
 *
 * @var array    $attributes Block attributes.
 * @var string   $content    Block default content.
 * @var WP_Block $block      Block instance.
 */

// The block has no language setting of its own: the page language
// (multilingual plugin) or otherwise the site language applies
$language           = satakunta_events_frontend_language();
$selected_locations = isset($attributes['selectedLocations']) ? (array) $attributes['selectedLocations'] : array();
$show_quick_info    = !isset($attributes['showQuickInfo']) || $attributes['showQuickInfo'];
$events_page_url    = satakunta_events_page_url('list', $language);

$event = isset($_GET['e'])
	? satakunta_events_get_event_data(sanitize_text_field($_GET['e']), satakunta_events_get_content_type(), $language)
	: null;

// KUNNAT whitelist: the block's selected municipality ids are compared with
// the item's municipality, which uses the same se:N ids as the list filter
$is_location_allowed = true;
if ($event && $selected_locations) {
	$municipality_id     = isset($event->municipality->id) ? $event->municipality->id : '';
	$is_location_allowed = in_array($municipality_id, $selected_locations, true);
}

$wrapper_attributes = get_block_wrapper_attributes();

if (!$event || !$is_location_allowed) : ?>
	<div <?php echo $wrapper_attributes; ?>>
		<p class="satakunta-events-single__not-found">
			<?php echo esc_html(satakunta_events_ui_text('notFound', $language)); ?><a href="<?php echo esc_url($events_page_url); ?>"><?php echo esc_html(satakunta_events_ui_text('eventsPage', $language)); ?></a><?php echo esc_html(satakunta_events_ui_text('eventsPageSuffix', $language)); ?>.
		</p>
	</div>
	<?php return;
endif;

$thumbnails  = isset($event->thumbnails) ? $event->thumbnails : null;
$image_url   = $thumbnails->lg ?? $thumbnails->md ?? '';
// esc_url() would strip the data: protocol, so validate + esc_attr instead.
// The strict form keeps a value from closing the CSS url() (same rule as
// safePlaceholder() in src/shared/utils/safeUrl.js).
$placeholder = isset($event->placeholder)
	&& is_string($event->placeholder)
	&& 1 === preg_match('#^data:image/(?:png|jpe?g|webp|gif|avif);base64,[A-Za-z0-9+/]+={0,2}$#', $event->placeholder)
	? $event->placeholder
	: '';
$audience    = array_filter((array) ($event->audience ?? array()));
$keywords    = array_filter((array) ($event->keywords ?? array()));
$offers      = (array) ($event->offers ?? array());
$is_free     = !empty($event->isFree);
$price_text  = $is_free
	? satakunta_events_ui_text('free', $language)
	: (($event->price ?? '') ?: ($offers[0]->price ?? ''));
$ticket_url  = isset($event->url) ? $event->url : '';
$description = ($event->description ?? '') ?: ($event->shortDescription ?? '');
$provider    = isset($event->provider) ? $event->provider : null;
$location    = isset($event->location) ? $event->location : null;

$start = satakunta_events_format_datetime($event->startTime ?? '', $language);
$end   = satakunta_events_format_datetime($event->endTime ?? '', $language);

// Omit year from the start date only when showing a same-year date range
$different_dates = $start['date'] !== $end['date'] && '' !== $end['date'];
$same_year       = false;
if (!empty($event->startTime) && !empty($event->endTime)) {
	$same_year = substr($event->startTime, 0, 4) === substr($event->endTime, 0, 4);
}
if ($same_year && $different_dates) {
	$start = satakunta_events_format_datetime($event->startTime, $language, false);
}

// Inline SVG icons (ported from src/shared/components/Icons.js)
$icon_calendar = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/></svg>';
$icon_clock    = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>';
$icon_users    = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>';
$icon_ticket   = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="M13 5v2"/><path d="M13 17v2"/><path d="M13 11v2"/></svg>';
$icon_back     = '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>';
?>
<div <?php echo $wrapper_attributes; ?>>
	<a href="<?php echo esc_url($events_page_url); ?>" class="satakunta-events-single__back-link">
		<?php echo $icon_back; ?>
		<?php echo esc_html(satakunta_events_ui_text('backToEvents', $language)); ?>
	</a>

	<article class="event-details event-details--full">
		<div class="event-details__hero">
			<?php if ($image_url) : ?>
				<div class="blur-image blur-image--ssr event-details__hero-image-wrapper" <?php echo $placeholder ? 'style="background-image:url(' . esc_attr($placeholder) . ')"' : ''; ?>>
					<img
						src="<?php echo esc_url($image_url); ?>"
						<?php echo isset($thumbnails->srcset) ? 'srcset="' . esc_attr($thumbnails->srcset) . '"' : ''; ?>
						sizes="(max-width: 860px) 100vw, 860px"
						alt="<?php echo esc_attr($event->name ?? ''); ?>"
						class="blur-image__img event-details__hero-image"
						loading="lazy"
						decoding="async"
					>
				</div>
			<?php endif; ?>

			<div class="event-details__hero-content">
				<h1 class="event-details__title"><?php echo esc_html($event->name ?? ''); ?></h1>

				<?php if ($show_quick_info) : ?>
				<div class="event-details__quick-info">
					<?php if (!empty($event->startTime)) : ?>
						<div class="event-details__date-time">
							<?php echo $icon_calendar; ?>
							<span><?php echo esc_html($start['date']); ?></span>
							<?php echo $icon_clock; ?>
							<span><?php echo esc_html($start['time']); ?></span>
						</div>
					<?php endif; ?>

					<?php if ($audience) : ?>
						<div class="event-details__audience">
							<?php echo $icon_users; ?>
							<span><?php echo esc_html(mb_strtolower(implode(', ', $audience))); ?></span>
						</div>
					<?php endif; ?>

					<?php if ($price_text) : ?>
						<div class="event-details__price-badge">
							<?php echo $icon_ticket; ?>
							<span><?php echo esc_html($price_text); ?></span>
						</div>
					<?php endif; ?>

					<?php if ($ticket_url) : ?>
						<a href="<?php echo esc_url($ticket_url); ?>" target="_blank" rel="noopener noreferrer" class="event-details__buy-button">
							<?php echo esc_html(satakunta_events_ui_text('buyTickets', $language)); ?>
						</a>
					<?php endif; ?>
				</div>
				<?php endif; ?>
			</div>
		</div>

		<div class="event-details__content-container">
			<?php if ($description) : ?>
				<section class="event-details__description"><?php echo esc_html($description); ?></section>
			<?php endif; ?>

			<div class="event-info event-details__info">
				<?php // An h2: on this page the title comes straight after the h1. In the popover it is an h3 under the event's h2. ?>
				<h2 class="event-info__title"><?php echo esc_html(satakunta_events_ui_text('eventDetails', $language)); ?></h2>
				<dl class="event-info__list">
					<?php if (!empty($event->startTime)) : ?>
						<div class="event-info__row">
							<dt><?php echo esc_html(satakunta_events_ui_text('time', $language)); ?></dt>
							<dd>
								<?php
								echo esc_html($start['date']);
								if ($different_dates) {
									echo esc_html(' - ' . $end['date']);
								}
								$time_range = implode(' - ', array_filter(array($start['time'], $end['time'])));
								if ($time_range) {
									echo esc_html(satakunta_events_ui_text('timeSeparator', $language) . $time_range);
								}
								?>
							</dd>
						</div>
					<?php endif; ?>

					<?php if ($location) : ?>
						<div class="event-info__row">
							<dt><?php echo esc_html(satakunta_events_ui_text('location', $language)); ?></dt>
							<dd>
								<?php
								// location.name is display-ready: the proxy
								// composes and dedupes venue name + address,
								// so nothing is appended here
								echo esc_html($location->name ?? '');
								?>
								<?php if (!empty($event->locationExtraInfo)) : ?>
									<span class="event-info__extra"><?php echo esc_html($event->locationExtraInfo); ?></span>
								<?php endif; ?>
								<?php if (!empty($event->isVirtualEvent)) : ?>
									<span class="event-info__badge"><?php echo esc_html(satakunta_events_ui_text('virtual', $language)); ?></span>
								<?php endif; ?>
							</dd>
						</div>
					<?php endif; ?>

					<?php if ($price_text) : ?>
						<div class="event-info__row">
							<dt><?php echo esc_html(satakunta_events_ui_text('price', $language)); ?></dt>
							<dd><?php echo esc_html($price_text); ?></dd>
						</div>
					<?php endif; ?>

					<?php if ($ticket_url) : ?>
						<div class="event-info__row">
							<dt><?php echo esc_html(satakunta_events_ui_text('buyTickets', $language)); ?></dt>
							<dd class="event-info__links">
								<a href="<?php echo esc_url($ticket_url); ?>" target="_blank" rel="noopener noreferrer"><?php echo esc_html($ticket_url); ?></a>
							</dd>
						</div>
					<?php endif; ?>

					<?php if (!empty($event->virtualEventUrl)) : ?>
						<div class="event-info__row">
							<dt><?php echo esc_html(satakunta_events_ui_text('eventLink', $language)); ?></dt>
							<dd class="event-info__links">
								<a href="<?php echo esc_url($event->virtualEventUrl); ?>" target="_blank" rel="noopener noreferrer"><?php echo esc_html($event->virtualEventUrl); ?></a>
							</dd>
						</div>
					<?php endif; ?>

					<?php if ($keywords) : ?>
						<div class="event-info__row">
							<dt><?php echo esc_html(satakunta_events_ui_text('categories', $language)); ?></dt>
							<dd>
								<ul class="satakunta-tag-list">
									<?php foreach ($keywords as $keyword) : ?>
										<li><span class="satakunta-tag"><?php echo esc_html($keyword); ?></span></li>
									<?php endforeach; ?>
								</ul>
							</dd>
						</div>
					<?php endif; ?>

					<?php if ($audience) : ?>
						<div class="event-info__row">
							<dt><?php echo esc_html(satakunta_events_ui_text('audience', $language)); ?></dt>
							<dd>
								<ul class="satakunta-tag-list">
									<?php foreach ($audience as $group) : ?>
										<li><span class="satakunta-tag"><?php echo esc_html($group); ?></span></li>
									<?php endforeach; ?>
								</ul>
							</dd>
						</div>
					<?php endif; ?>

					<?php if (!empty($provider->name)) : ?>
						<div class="event-info__row">
							<dt><?php echo esc_html(satakunta_events_ui_text('organizer', $language)); ?></dt>
							<dd><?php echo esc_html($provider->name); ?></dd>
						</div>
					<?php endif; ?>

					<?php if (!empty($provider->email) || !empty($provider->phone)) : ?>
						<div class="event-info__row">
							<dt><?php echo esc_html(satakunta_events_ui_text('contact', $language)); ?></dt>
							<dd class="event-info__links">
								<?php if (!empty($provider->email)) : ?>
									<a href="mailto:<?php echo esc_attr($provider->email); ?>"><?php echo esc_html($provider->email); ?></a>
								<?php endif; ?>
								<?php if (!empty($provider->phone)) : ?>
									<a href="tel:<?php echo esc_attr($provider->phone); ?>"><?php echo esc_html($provider->phone); ?></a>
								<?php endif; ?>
							</dd>
						</div>
					<?php endif; ?>
				</dl>
			</div>
		</div>
	</article>
</div>
