/**
 * Edit component for Events Calendar block
 */

import { __ } from '@wordpress/i18n';
import { useBlockProps, InspectorControls } from '@wordpress/block-editor';
import {
	PanelBody,
	RangeControl,
	ToggleControl,
	SelectControl,
	CheckboxControl,
	Dropdown,
	Button,
	Spinner,
} from '@wordpress/components';
import { chevronDown } from '@wordpress/icons';
import './editor.scss';

import { useLocations, useEvents } from '../shared/hooks';
import { EventCard, EventRow } from '../satakunta-events-list/components';
import { GridIcon, ListIcon } from '../shared/components/Icons';
import HeadingLevelControl from '../shared/components/HeadingLevelControl';

import { LANGUAGES } from '../shared/languages';
import { getEditorLanguage } from '../shared/api';
import { getLocationsToggleLabel } from '../shared/utils';

// Editor preview only: event title links must not navigate away from the editor
const ignoreEventClick = () => {};

const DISPLAY_MODES = [
	{ label: 'Ruudukko', value: 'classic_grid' },
	{ label: 'Lista', value: 'list' },
];

/**
 * Edit function
 *
 * @param {Object}   props               - Block props
 * @param {Object}   props.attributes    - Block attributes
 * @param {Function} props.setAttributes - Attribute setter
 * @param {string}   props.clientId      - Block client ID
 * @return {Element} Block edit element
 */
export default function Edit( { attributes, setAttributes, clientId } ) {
	const {
		contentType,
		eventsPerPage,
		displayMode,
		showImages,
		showDescription,
		showLocation,
		showKeywords,
		showAudience,
		selectedLocations,
		openInPopup,
		showEventPageLink,
		showQuickInfo,
		headingLevel,
	} = attributes;

	// The preview follows the language of the page being edited, as the
	// frontend follows the page language
	const language = getEditorLanguage();

	// Fetch locations from API
	const { locations } = useLocations();

	// Fetch events for preview (limit to 4 for editor)
	// Use suspense: false for editor to handle loading/error states manually
	const { events, isLoading, error } = useEvents( {
		// 'both' is resolved by the frontend toggle; the preview shows the
		// default tab (events)
		contentType: contentType === 'both' ? 'events' : contentType,
		eventsPerPage: Math.min( eventsPerPage, 8 ),
		locations: selectedLocations,
		language,
		suspense: false,
	} );

	const blockProps = useBlockProps( {
		className:
			'satakunta-events-calendar satakunta-events-calendar--editor',
	} );

	// Generate block ID for accessibility
	const blockId = `calendar-editor-${ clientId.slice( 0, 8 ) }`;

	/**
	 * Toggle location selection
	 * @param {string} locationId - Location ID to toggle
	 */
	const toggleLocation = ( locationId ) => {
		const newLocations = selectedLocations.includes( locationId )
			? selectedLocations.filter( ( id ) => id !== locationId )
			: [ ...selectedLocations, locationId ];
		setAttributes( { selectedLocations: newLocations } );
	};

	/**
	 * Clear all selected locations
	 */
	const clearAllLocations = () => {
		setAttributes( { selectedLocations: [] } );
	};

	/**
	 * Select all locations
	 */
	const selectAllLocations = () => {
		setAttributes( {
			selectedLocations: locations.map( ( loc ) => loc.id ),
		} );
	};

	return (
		<div { ...blockProps }>
			<InspectorControls>
				<PanelBody
					title={ __(
						'Sisällön suodatus',
						'circleone-satakunta-events'
					) }
					initialOpen={ true }
				>
					<SelectControl
						label={ __(
							'Sisältötyyppi',
							'circleone-satakunta-events'
						) }
						value={ contentType }
						options={ [
							{
								label: __(
									'Tapahtumat',
									'circleone-satakunta-events'
								),
								value: 'events',
							},
							{
								label: __(
									'Harrastukset',
									'circleone-satakunta-events'
								),
								value: 'activities',
							},
							{
								label: __(
									'Molemmat',
									'circleone-satakunta-events'
								),
								value: 'both',
							},
						] }
						onChange={ ( value ) =>
							setAttributes( { contentType: value } )
						}
					/>

					<div className="satakunta-events-locations">
						<p className="components-base-control__label">
							{ __( 'KUNNAT', 'circleone-satakunta-events' ) }
						</p>
						<Dropdown
							className="satakunta-events-locations__dropdown"
							contentClassName="satakunta-events-locations__dropdown-content"
							popoverProps={ {
								placement: 'bottom-start',
								resize: true,
								shift: true,
							} }
							renderToggle={ ( { isOpen, onToggle } ) => (
								<Button
									className="satakunta-events-locations__toggle"
									onClick={ onToggle }
									aria-expanded={ isOpen }
								>
									<span className="satakunta-events-locations__toggle-text">
										{ getLocationsToggleLabel(
											selectedLocations.length,
											locations.length
										) }
									</span>
									<span className="satakunta-events-locations__toggle-icon">
										{ chevronDown }
									</span>
								</Button>
							) }
							renderContent={ () => (
								<div className="satakunta-events-locations__panel">
									<div className="satakunta-events-locations__actions">
										<Button
											variant="link"
											onClick={ selectAllLocations }
											size="small"
										>
											{ __(
												'Valitse kaikki',
												'circleone-satakunta-events'
											) }
										</Button>
										<Button
											variant="link"
											onClick={ clearAllLocations }
											size="small"
											disabled={
												selectedLocations.length === 0
											}
										>
											{ __(
												'Tyhjennä',
												'circleone-satakunta-events'
											) }
										</Button>
									</div>
									<div className="satakunta-events-locations__list">
										{ locations.map( ( location ) => (
											<CheckboxControl
												key={ location.id }
												__nextHasNoMarginBottom
												label={ location.name }
												checked={ selectedLocations.includes(
													location.id
												) }
												onChange={ () =>
													toggleLocation(
														location.id
													)
												}
											/>
										) ) }
									</div>
								</div>
							) }
						/>
					</div>

					<RangeControl
						label={ __(
							'Tapahtumia per sivu',
							'circleone-satakunta-events'
						) }
						value={ eventsPerPage }
						onChange={ ( value ) =>
							setAttributes( { eventsPerPage: value } )
						}
						min={ 4 }
						max={ 48 }
						step={ 4 }
					/>
				</PanelBody>

				<PanelBody
					title={ __(
						'Näyttöasetukset',
						'circleone-satakunta-events'
					) }
					initialOpen={ true }
				>
					<SelectControl
						label={ __(
							'Oletusnäkymä',
							'circleone-satakunta-events'
						) }
						value={ displayMode }
						options={ DISPLAY_MODES }
						onChange={ ( value ) =>
							setAttributes( { displayMode: value } )
						}
					/>

					<HeadingLevelControl
						value={ headingLevel }
						onChange={ ( value ) =>
							setAttributes( { headingLevel: value } )
						}
					/>

					<ToggleControl
						label={ __(
							'Näytä tapahtumakuva',
							'circleone-satakunta-events'
						) }
						checked={ showImages }
						onChange={ ( value ) =>
							setAttributes( { showImages: value } )
						}
					/>

					<ToggleControl
						label={ __(
							'Näytä kuvaus',
							'circleone-satakunta-events'
						) }
						checked={ showDescription }
						onChange={ ( value ) =>
							setAttributes( { showDescription: value } )
						}
					/>

					<ToggleControl
						label={ __(
							'Näytä sijainti',
							'circleone-satakunta-events'
						) }
						checked={ showLocation }
						onChange={ ( value ) =>
							setAttributes( { showLocation: value } )
						}
					/>

					<ToggleControl
						label={ __(
							'Näytä kategoriat',
							'circleone-satakunta-events'
						) }
						checked={ showKeywords }
						onChange={ ( value ) =>
							setAttributes( { showKeywords: value } )
						}
					/>

					<ToggleControl
						label={ __(
							'Näytä kohderyhmät',
							'circleone-satakunta-events'
						) }
						checked={ showAudience }
						onChange={ ( value ) =>
							setAttributes( { showAudience: value } )
						}
					/>

					<ToggleControl
						label={ __(
							'Avaa ponnahdusikkunassa',
							'circleone-satakunta-events'
						) }
						checked={ openInPopup }
						onChange={ ( value ) =>
							setAttributes( { openInPopup: value } )
						}
					/>
					{ openInPopup && (
						<ToggleControl
							label={ __(
								'Näytä tapahtumasivu-linkki ponnahdusikkunassa',
								'circleone-satakunta-events'
							) }
							checked={ showEventPageLink }
							onChange={ ( value ) =>
								setAttributes( { showEventPageLink: value } )
							}
						/>
					) }
					{ openInPopup && (
						<ToggleControl
							label={ __(
								'Näytä pikatiedot ponnahdusikkunassa',
								'circleone-satakunta-events'
							) }
							checked={ showQuickInfo }
							onChange={ ( value ) =>
								setAttributes( { showQuickInfo: value } )
							}
						/>
					) }
				</PanelBody>
			</InspectorControls>

			<div className="satakunta-events-calendar__editor-preview">
				{ contentType === 'both' && (
					<div className="satakunta-events-calendar__editor-type-hint">
						{ __(
							'Kävijä voi vaihtaa Tapahtumat- ja Harrastukset-näkymien välillä. Esikatselu näyttää tapahtumat.',
							'circleone-satakunta-events'
						) }
					</div>
				) }
				{ /* Filters placeholder */ }
				<div className="satakunta-events-calendar__editor-filters">
					<div className="satakunta-events-calendar__editor-filter">
						<span>
							{ __( 'Kategoria', 'circleone-satakunta-events' ) }
						</span>
						<div className="satakunta-events-calendar__editor-select">
							{ __( 'Kaikki', 'circleone-satakunta-events' ) }
						</div>
					</div>
					<div className="satakunta-events-calendar__editor-filter">
						<span>
							{ __( 'Kohderyhmä', 'circleone-satakunta-events' ) }
						</span>
						<div className="satakunta-events-calendar__editor-select">
							{ __( 'Kaikki', 'circleone-satakunta-events' ) }
						</div>
					</div>
					<div className="satakunta-events-calendar__editor-filter">
						<span>
							{ __( 'Aikaväli', 'circleone-satakunta-events' ) }
						</span>
						<div className="satakunta-events-calendar__editor-select">
							{ __(
								'Valitse aikaväli',
								'circleone-satakunta-events'
							) }
						</div>
					</div>
					<div className="satakunta-events-calendar__editor-filter">
						<span>
							{ __(
								'Hae tekstillä',
								'circleone-satakunta-events'
							) }
						</span>
						<div className="satakunta-events-calendar__editor-input">
							{ __(
								'Etsi tapahtumia…',
								'circleone-satakunta-events'
							) }
						</div>
					</div>
				</div>

				{ /* Actions placeholder */ }
				<div className="satakunta-events-calendar__editor-actions">
					<div className="satakunta-events-calendar__editor-buttons">
						<span className="satakunta-events-calendar__editor-btn satakunta-events-calendar__editor-btn--primary">
							{ __( 'Hae', 'circleone-satakunta-events' ) }
						</span>
						<span className="satakunta-events-calendar__editor-btn">
							{ __(
								'Tyhjennä hakuehdot',
								'circleone-satakunta-events'
							) }
						</span>
					</div>
					<div className="satakunta-events-calendar__editor-toggle">
						<span
							className={
								displayMode === 'classic_grid' ? 'active' : ''
							}
						>
							<GridIcon />
						</span>
						<span
							className={ displayMode === 'list' ? 'active' : '' }
						>
							<ListIcon />
						</span>
					</div>
				</div>

				{ /* Loading state */ }
				{ isLoading && events.length === 0 && (
					<div className="satakunta-events-calendar__editor-loading">
						<Spinner />
						<span>
							{ __(
								'Ladataan tapahtumia…',
								'circleone-satakunta-events'
							) }
						</span>
					</div>
				) }

				{ /* Error state */ }
				{ error && (
					<div className="satakunta-events-calendar__editor-error">
						{ __(
							'Virhe ladattaessa tapahtumia',
							'circleone-satakunta-events'
						) }
					</div>
				) }

				{ /* Events grid/list */ }
				{ ! isLoading && ! error && events.length > 0 && (
					<div
						className={ `satakunta-events-list__container ${
							displayMode === 'list'
								? 'satakunta-events-list__container--list'
								: 'satakunta-events-list__container--classic-grid'
						}` }
					>
						{ events.map( ( event, index ) =>
							displayMode === 'list' ? (
								<EventRow
									key={ event.id }
									event={ event }
									showImages={ showImages }
									showDescription={ showDescription }
									showLocation={ showLocation }
									showKeywords={ showKeywords }
									showAudience={ showAudience }
									blockId={ blockId }
									index={ index }
									contentType={ contentType }
									headingLevel={ headingLevel }
									onEventClick={ ignoreEventClick }
								/>
							) : (
								<EventCard
									key={ event.id }
									event={ event }
									showImages={ showImages }
									showDescription={ showDescription }
									showLocation={ showLocation }
									showKeywords={ showKeywords }
									showAudience={ showAudience }
									blockId={ blockId }
									index={ index }
									contentType={ contentType }
									headingLevel={ headingLevel }
									onEventClick={ ignoreEventClick }
								/>
							)
						) }
					</div>
				) }

				{ /* Empty state */ }
				{ ! isLoading && ! error && events.length === 0 && (
					<div className="satakunta-events-calendar__editor-empty">
						{ __(
							'Ei tapahtumia valituilla suodattimilla',
							'circleone-satakunta-events'
						) }
					</div>
				) }

				{ /* Pagination placeholder */ }
				<div className="satakunta-events-calendar__editor-pagination">
					<span className="satakunta-events-calendar__editor-page-btn">
						←
					</span>
					<span className="satakunta-events-calendar__editor-page-btn">
						1
					</span>
					<span className="satakunta-events-calendar__editor-page-btn active">
						2
					</span>
					<span className="satakunta-events-calendar__editor-page-btn">
						3
					</span>
					<span className="satakunta-events-calendar__editor-page-btn">
						4
					</span>
					<span className="satakunta-events-calendar__editor-ellipsis">
						...
					</span>
					<span className="satakunta-events-calendar__editor-page-btn">
						152
					</span>
					<span className="satakunta-events-calendar__editor-page-btn">
						→
					</span>
				</div>

				<div className="satakunta-events-calendar__editor-badge">
					{ LANGUAGES.find( ( l ) => l.value === language )?.label ||
						language }
				</div>
			</div>
		</div>
	);
}
