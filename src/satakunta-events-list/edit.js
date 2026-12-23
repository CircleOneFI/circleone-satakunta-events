/**
 * Edit component for Events List block
 */

import { __ } from '@wordpress/i18n';
import { useBlockProps, InspectorControls } from '@wordpress/block-editor';
import {
	PanelBody,
	TextControl,
	RangeControl,
	ButtonGroup,
	Button,
	ToggleControl,
	SelectControl,
	CheckboxControl,
	Dropdown,
	Spinner,
} from '@wordpress/components';
import { list, table, chevronDown } from '@wordpress/icons';
import './editor.scss';

import {
	useLocations,
	useKeywords,
	useAudiences,
	useEvents,
} from '../shared/hooks';
import { EventCard } from './components';
import HeadingLevelControl from '../shared/components/HeadingLevelControl';
import { getEditorLanguage } from '../shared/api';
import { getLocationsToggleLabel } from '../shared/utils';

// Editor preview only: event title links must not navigate away from the editor
const ignoreEventClick = () => {};

const CONTAINER_CLASS = {
	list: 'satakunta-events-list__container--list',
	classic_grid: 'satakunta-events-list__container--classic-grid',
};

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
		skip,
		selectedLocations,
		keyword,
		audience,
		textSearch,
		displayMode,
		showImages,
		showDescription,
		showLocation,
		showKeywords,
		showAudience,
		showPagination,
		mobileSlider,
		openInPopup,
		showEventPageLink,
		showQuickInfo,
		bbox,
		headingLevel,
	} = attributes;

	// The preview follows the language of the page being edited, as the
	// frontend follows the page language
	const language = getEditorLanguage();

	// Fetch filter options from API
	const { locations } = useLocations();
	const { keywords } = useKeywords( contentType );
	const { audiences } = useAudiences( contentType );

	// Fetch events for preview (limit to 8 for editor)
	// Use suspense: false for editor to handle loading/error states manually
	const { events, isLoading, error } = useEvents( {
		contentType,
		eventsPerPage: Math.min( eventsPerPage, 8 ),
		skip,
		locations: selectedLocations,
		keyword,
		audience,
		textSearch,
		language,
		bbox,
		excludeOngoing: true,
		suspense: false,
	} );

	const blockProps = useBlockProps( {
		className: `satakunta-events-list satakunta-events-list--editor satakunta-events-list--${ displayMode }`,
	} );

	// Generate block ID for accessibility
	const blockId = `list-editor-${ clientId.slice( 0, 8 ) }`;

	/**
	 * Toggle location selection
	 *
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
				{ /* Content Filtering Panel */ }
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
						] }
						onChange={ ( value ) =>
							// Event and hobby category/audience vocabularies
							// don't overlap, so chosen filters can't survive
							// the switch
							setAttributes( {
								contentType: value,
								keyword: '',
								audience: '',
							} )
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

					<SelectControl
						label={ __(
							'Kategoria',
							'circleone-satakunta-events'
						) }
						value={ keyword }
						options={ [
							{
								label: __(
									'Kaikki (ei suodatusta)',
									'circleone-satakunta-events'
								),
								value: '',
							},
							...keywords.map( ( item ) => ( {
								label: item.name,
								value: item.id,
							} ) ),
						] }
						onChange={ ( value ) =>
							setAttributes( { keyword: value } )
						}
					/>

					<SelectControl
						label={ __(
							'Kohderyhmä',
							'circleone-satakunta-events'
						) }
						value={ audience }
						options={ [
							{
								label: __(
									'Kaikki (ei suodatusta)',
									'circleone-satakunta-events'
								),
								value: '',
							},
							...audiences.map( ( item ) => ( {
								label: item.name,
								value: item.id,
							} ) ),
						] }
						onChange={ ( value ) =>
							setAttributes( { audience: value } )
						}
					/>

					<TextControl
						label={ __(
							'Tekstihaku',
							'circleone-satakunta-events'
						) }
						value={ textSearch }
						onChange={ ( value ) =>
							setAttributes( { textSearch: value } )
						}
					/>

					<RangeControl
						label={ __(
							'Tapahtumia',
							'circleone-satakunta-events'
						) }
						value={ eventsPerPage }
						onChange={ ( value ) =>
							setAttributes( { eventsPerPage: value } )
						}
						min={ 1 }
						max={ 50 }
						step={ 1 }
					/>

					<RangeControl
						label={ __(
							'Ohita ensimmäiset',
							'circleone-satakunta-events'
						) }
						value={ skip }
						onChange={ ( value ) =>
							setAttributes( { skip: value } )
						}
						min={ 0 }
						max={ 50 }
						step={ 1 }
					/>

					<TextControl
						label={ __(
							'Aluerajaus (bbox)',
							'circleone-satakunta-events'
						) }
						value={ bbox }
						onChange={ ( value ) => {
							if ( /^[-\d.,]*$/.test( value ) ) {
								setAttributes( { bbox: value } );
							}
						} }
						help={ __(
							'Esim. 22.496,62.069,22.534,62.088 (minLon,minLat,maxLon,maxLat). Kun aluerajaus on käytössä, kuntavalinta ei vaikuta hakuun.',
							'circleone-satakunta-events'
						) }
						placeholder="22.496,62.069,22.534,62.088"
					/>
				</PanelBody>

				{ /* Content Display Panel */ }
				<PanelBody
					title={ __(
						'Näyttöasetukset',
						'circleone-satakunta-events'
					) }
					initialOpen={ true }
				>
					<div className="satakunta-events-display-mode">
						<p className="components-base-control__label">
							{ __( 'Näkymä', 'circleone-satakunta-events' ) }
						</p>
						<ButtonGroup>
							<Button
								icon={ table }
								isPressed={ displayMode === 'classic_grid' }
								onClick={ () =>
									setAttributes( {
										displayMode: 'classic_grid',
									} )
								}
								aria-label={ __(
									'Klassinen ruudukko',
									'circleone-satakunta-events'
								) }
								title={ __(
									'Klassinen ruudukko',
									'circleone-satakunta-events'
								) }
							/>
							<Button
								icon={ list }
								isPressed={ displayMode === 'list' }
								onClick={ () =>
									setAttributes( { displayMode: 'list' } )
								}
								aria-label={ __(
									'Listanäkymä',
									'circleone-satakunta-events'
								) }
								title={ __(
									'Listanäkymä',
									'circleone-satakunta-events'
								) }
							/>
						</ButtonGroup>
					</div>

					<HeadingLevelControl
						value={ headingLevel }
						onChange={ ( value ) =>
							setAttributes( { headingLevel: value } )
						}
					/>

					{ ( displayMode === 'list' ||
						displayMode === 'classic_grid' ) && (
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
					) }

					<ToggleControl
						label={ __(
							'Näytä lyhyt kuvaus',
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
							'Näytä sivutus',
							'circleone-satakunta-events'
						) }
						checked={ showPagination }
						onChange={ ( value ) =>
							setAttributes( { showPagination: value } )
						}
					/>

					{ displayMode !== 'list' && (
						<ToggleControl
							label={ __(
								'Näytä puhelimessa karusellina',
								'circleone-satakunta-events'
							) }
							checked={ mobileSlider }
							onChange={ ( value ) =>
								setAttributes( { mobileSlider: value } )
							}
						/>
					) }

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

			{ /* Editor Preview */ }
			<div className="satakunta-events-list__editor-preview">
				{ /* Loading state */ }
				{ isLoading && events.length === 0 && (
					<div className="satakunta-events-list__editor-loading">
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
					<div className="satakunta-events-list__editor-error">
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
							CONTAINER_CLASS[ displayMode ] ||
							CONTAINER_CLASS.classic_grid
						}` }
					>
						{ events.map( ( event, index ) => {
							// classic_grid and list both use EventCard
							return (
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
							);
						} ) }
					</div>
				) }

				{ /* Empty state */ }
				{ ! isLoading && ! error && events.length === 0 && (
					<div className="satakunta-events-list__editor-empty">
						{ __(
							'Ei tapahtumia valituilla suodattimilla',
							'circleone-satakunta-events'
						) }
					</div>
				) }
			</div>
		</div>
	);
}
