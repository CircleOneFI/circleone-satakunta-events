export const LANGUAGES = [
	{ label: 'Suomi', value: 'fi' },
	{ label: 'Svenska', value: 'sv' },
	{ label: 'English', value: 'en' },
	{ label: 'Deutsch', value: 'de' },
	{ label: 'Українська', value: 'uk' },
];

export const LOCALES = {
	fi: 'fi-FI',
	sv: 'sv-FI',
	en: 'en-GB',
	de: 'de-DE',
	uk: 'uk-UA',
};

const STRINGS = {
	eventDetails: {
		fi: 'Tapahtuman tiedot',
		sv: 'Information om evenemanget',
		en: 'Event details',
		de: 'Veranstaltungsdetails',
		uk: 'Деталі події',
	},
	time: { fi: 'Aika', sv: 'Tid', en: 'Time', de: 'Zeit', uk: 'Час' },
	timeSeparator: { fi: ', klo ', sv: ', kl. ', en: ', ', de: ', ', uk: ', ' },
	location: {
		fi: 'Sijainti',
		sv: 'Plats',
		en: 'Location',
		de: 'Ort',
		uk: 'Місце',
	},
	virtual: {
		fi: 'Virtuaalinen',
		sv: 'Virtuell',
		en: 'Virtual',
		de: 'Virtuell',
		uk: 'Онлайн',
	},
	price: { fi: 'Hinta', sv: 'Pris', en: 'Price', de: 'Preis', uk: 'Ціна' },
	free: {
		fi: 'Maksuton',
		sv: 'Gratis',
		en: 'Free',
		de: 'Kostenlos',
		uk: 'Безкоштовно',
	},
	buyTickets: {
		fi: 'Osta liput',
		sv: 'Köp biljetter',
		en: 'Buy tickets',
		de: 'Tickets kaufen',
		uk: 'Купити квитки',
	},
	eventLink: {
		fi: 'Tapahtumalinkki',
		sv: 'Evenemangslänk',
		en: 'Event link',
		de: 'Veranstaltungslink',
		uk: 'Посилання на подію',
	},
	categories: {
		fi: 'Kategoriat',
		sv: 'Kategorier',
		en: 'Categories',
		de: 'Kategorien',
		uk: 'Категорії',
	},
	audience: {
		fi: 'Kohderyhmät',
		sv: 'Målgrupper',
		en: 'Audience',
		de: 'Zielgruppen',
		uk: 'Цільові групи',
	},
	organizer: {
		fi: 'Järjestäjä',
		sv: 'Arrangör',
		en: 'Organizer',
		de: 'Veranstalter',
		uk: 'Організатор',
	},
	contact: {
		fi: 'Yhteystiedot',
		sv: 'Kontaktuppgifter',
		en: 'Contact',
		de: 'Kontakt',
		uk: 'Контакти',
	},
	eventPage: {
		fi: 'Tapahtumasivu',
		sv: 'Evenemangssida',
		en: 'Event page',
		de: 'Veranstaltungsseite',
		uk: 'Сторінка події',
	},
	close: {
		fi: 'Sulje',
		sv: 'Stäng',
		en: 'Close',
		de: 'Schließen',
		uk: 'Закрити',
	},
	loadError: {
		fi: 'Virhe ladattaessa tapahtumaa.',
		sv: 'Ett fel uppstod när evenemanget laddades.',
		en: 'Error loading the event.',
		de: 'Fehler beim Laden der Veranstaltung.',
		uk: 'Помилка завантаження події.',
	},
	noEventsFound: {
		fi: 'Tapahtumia ei löytynyt.',
		sv: 'Inga evenemang hittades.',
		en: 'No events found.',
		de: 'Keine Veranstaltungen gefunden.',
		uk: 'Подій не знайдено.',
	},
	noActivitiesFound: {
		fi: 'Harrastuksia ei löytynyt.',
		sv: 'Inga hobbyer hittades.',
		en: 'No hobbies found.',
		de: 'Keine Hobbys gefunden.',
		uk: 'Хобі не знайдено.',
	},
	eventsCount: {
		fi: '%1$s tapahtumasta näytetään %2$s tapahtumaa',
		sv: 'Visar %2$s av %1$s evenemang',
		en: 'Showing %2$s of %1$s events',
		de: '%2$s von %1$s Veranstaltungen werden angezeigt',
		uk: 'Показано %2$s з %1$s подій',
	},
	activitiesCount: {
		fi: '%1$s harrastuksesta näytetään %2$s harrastusta',
		sv: 'Visar %2$s av %1$s hobbyer',
		en: 'Showing %2$s of %1$s hobbies',
		de: '%2$s von %1$s Hobbys werden angezeigt',
		uk: 'Показано %2$s з %1$s хобі',
	},
	eventsListLabel: {
		fi: 'Tapahtumalista',
		sv: 'Evenemangslista',
		en: 'Event list',
		de: 'Veranstaltungsliste',
		uk: 'Список подій',
	},
	activitiesListLabel: {
		fi: 'Harrastuslista',
		sv: 'Hobbylista',
		en: 'Hobby list',
		de: 'Hobbyliste',
		uk: 'Список хобі',
	},
	searchEvents: {
		fi: 'Etsi tapahtumia...',
		sv: 'Sök evenemang...',
		en: 'Search events...',
		de: 'Veranstaltungen suchen...',
		uk: 'Пошук подій...',
	},
	searchActivities: {
		fi: 'Etsi harrastuksia...',
		sv: 'Sök hobbyer...',
		en: 'Search hobbies...',
		de: 'Hobbys suchen...',
		uk: 'Пошук хобі...',
	},
	events: {
		fi: 'Tapahtumat',
		sv: 'Evenemang',
		en: 'Events',
		de: 'Veranstaltungen',
		uk: 'Події',
	},
	hobbies: {
		fi: 'Harrastukset',
		sv: 'Hobbyer',
		en: 'Hobbies',
		de: 'Hobbys',
		uk: 'Хобі',
	},
	contentType: {
		fi: 'Sisältötyyppi',
		sv: 'Innehållstyp',
		en: 'Content type',
		de: 'Inhaltstyp',
		uk: 'Тип контенту',
	},
	category: {
		fi: 'Kategoria',
		sv: 'Kategori',
		en: 'Category',
		de: 'Kategorie',
		uk: 'Категорія',
	},
	allCategories: {
		fi: 'Kaikki kategoriat',
		sv: 'Alla kategorier',
		en: 'All categories',
		de: 'Alle Kategorien',
		uk: 'Усі категорії',
	},
	audienceFilter: {
		fi: 'Kohderyhmä',
		sv: 'Målgrupp',
		en: 'Audience',
		de: 'Zielgruppe',
		uk: 'Цільова група',
	},
	allAudiences: {
		fi: 'Kaikki kohderyhmät',
		sv: 'Alla målgrupper',
		en: 'All audiences',
		de: 'Alle Zielgruppen',
		uk: 'Усі цільові групи',
	},
	dateRange: {
		fi: 'Aikaväli',
		sv: 'Tidsintervall',
		en: 'Date range',
		de: 'Zeitraum',
		uk: 'Період',
	},
	selectDateRange: {
		fi: 'Valitse aikaväli',
		sv: 'Välj tidsintervall',
		en: 'Select date range',
		de: 'Zeitraum wählen',
		uk: 'Виберіть період',
	},
	textSearch: {
		fi: 'Hae tekstillä',
		sv: 'Sök med text',
		en: 'Text search',
		de: 'Textsuche',
		uk: 'Пошук за текстом',
	},
	search: {
		fi: 'Hae',
		sv: 'Sök',
		en: 'Search',
		de: 'Suchen',
		uk: 'Пошук',
	},
	clearFilters: {
		fi: 'Tyhjennä hakuehdot',
		sv: 'Rensa sökvillkor',
		en: 'Clear filters',
		de: 'Filter zurücksetzen',
		uk: 'Очистити фільтри',
	},
	gridView: {
		fi: 'Ruudukkonäkymä',
		sv: 'Rutnätsvy',
		en: 'Grid view',
		de: 'Rasteransicht',
		uk: 'Вигляд сіткою',
	},
	listView: {
		fi: 'Listanäkymä',
		sv: 'Listvy',
		en: 'List view',
		de: 'Listenansicht',
		uk: 'Вигляд списком',
	},
	grid: {
		fi: 'Ruudukko',
		sv: 'Rutnät',
		en: 'Grid',
		de: 'Raster',
		uk: 'Сітка',
	},
	list: {
		fi: 'Lista',
		sv: 'Lista',
		en: 'List',
		de: 'Liste',
		uk: 'Список',
	},
	pagination: {
		fi: 'Sivutus',
		sv: 'Paginering',
		en: 'Pagination',
		de: 'Seitennummerierung',
		uk: 'Пагінація',
	},
	pageN: {
		fi: 'Sivu %1$s',
		sv: 'Sida %1$s',
		en: 'Page %1$s',
		de: 'Seite %1$s',
		uk: 'Сторінка %1$s',
	},
	previousPage: {
		fi: 'Edellinen sivu',
		sv: 'Föregående sida',
		en: 'Previous page',
		de: 'Vorherige Seite',
		uk: 'Попередня сторінка',
	},
	nextPage: {
		fi: 'Seuraava sivu',
		sv: 'Nästa sida',
		en: 'Next page',
		de: 'Nächste Seite',
		uk: 'Наступна сторінка',
	},
};

// Languages without their own strings fall back to English
export const t = ( key, language ) =>
	STRINGS[ key ]?.[ language ] ?? STRINGS[ key ]?.en ?? '';

/**
 * Translate with positional %1$s/%2$s placeholders
 *
 * @param {string}    key      - String key
 * @param {string}    language - Language code
 * @param {...string} values   - Placeholder values in order
 * @return {string} Translated string with placeholders filled
 */
export const tf = ( key, language, ...values ) =>
	values.reduce(
		( str, value, i ) => str.replaceAll( `%${ i + 1 }$s`, String( value ) ),
		t( key, language )
	);
