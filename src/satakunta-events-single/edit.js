/**
 * Edit component for Single Event block
 */

import { __ } from '@wordpress/i18n';
import { useBlockProps, InspectorControls } from '@wordpress/block-editor';
import {
	PanelBody,
	CheckboxControl,
	Dropdown,
	Button,
	ToggleControl,
} from '@wordpress/components';
import { chevronDown } from '@wordpress/icons';
import './editor.scss';

import { getLocationsToggleLabel } from '../shared/utils';
import { useLocations } from '../shared/hooks';

import {
	CalendarIcon,
	ClockIcon,
	UsersIcon,
	TicketIcon,
} from '../shared/components/Icons';

/**
 * Edit function
 *
 * @param {Object}   props               - Block props
 * @param {Object}   props.attributes    - Block attributes
 * @param {Function} props.setAttributes - Attribute setter
 * @return {Element} Block edit element
 */
export default function Edit( { attributes, setAttributes } ) {
	const { selectedLocations, showQuickInfo } = attributes;

	const { locations } = useLocations();

	const toggleLocation = ( locationId ) => {
		const newLocations = selectedLocations.includes( locationId )
			? selectedLocations.filter( ( id ) => id !== locationId )
			: [ ...selectedLocations, locationId ];
		setAttributes( { selectedLocations: newLocations } );
	};

	const clearAllLocations = () => setAttributes( { selectedLocations: [] } );

	const selectAllLocations = () =>
		setAttributes( {
			selectedLocations: locations.map( ( loc ) => loc.id ),
		} );

	const blockProps = useBlockProps( {
		className: 'satakunta-events-single satakunta-events-single--editor',
	} );

	return (
		<div { ...blockProps }>
			<InspectorControls>
				<PanelBody
					title={ __( 'Asetukset', 'circleone-satakunta-events' ) }
					initialOpen={ true }
				>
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

					<ToggleControl
						label={ __(
							'Näytä pikatiedot otsikon alla',
							'circleone-satakunta-events'
						) }
						checked={ showQuickInfo }
						onChange={ ( value ) =>
							setAttributes( { showQuickInfo: value } )
						}
					/>
				</PanelBody>
			</InspectorControls>

			<article className="event-details event-details--preview">
				{ /* Hero Section */ }
				<div className="event-details__hero">
					<div className="event-details__hero-image-placeholder" />

					<div className="event-details__hero-content">
						<h1 className="event-details__title">
							Tapahtuman nimi
						</h1>

						{ showQuickInfo && (
							<div className="event-details__quick-info">
								<div className="event-details__date-time">
									<CalendarIcon />
									<span>28.12.2025</span>
									<ClockIcon />
									<span>13.00</span>
								</div>

								<div className="event-details__audience">
									<UsersIcon />
									<span>
										seniorit, matkailijat, lapset/perheet
									</span>
								</div>

								<div className="event-details__price-badge">
									<TicketIcon />
									<span>-</span>
								</div>
							</div>
						) }
					</div>
				</div>

				<div className="event-details__content-container">
					{ /* Description */ }
					<section className="event-details__description">
						<p>
							Jukolan talo, eteläisessä Hämeessä, seisoo erään
							mäen pohjoisella rinteellä, liki Toukolan kylää. Sen
							läheisin ympäristö on kivinen tanner, mutta alempana
							alkaa pellot, joissa, ennenkuin talo oli häviöön
							mennyt, aaltoili teräinen vilja. Peltojen alla on
							niittu, apilaäyräinen, halkileikkaama monipolvisen
							ojan.
						</p>
						<p>
							Muutoin on talolla avaria metsiä, soita ja erämaita,
							jotka, tämän tilustan ensimmäisen perustajan
							oivallisen toiminnan kautta, olivat langenneet sille
							osaksi jo ison jaon käydessä entisinä aikoina.
						</p>
					</section>
				</div>
			</article>
		</div>
	);
}
