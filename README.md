# CircleOne Satakunta Events -tapahtumat

## Lisäosa tarvitsee CircleOnen maksullisen rajapinnan käyttöoikeuden

**Lisäosa hakee tapahtumat CircleOnen ylläpitämästä rajapinnasta, joka on maksullinen. Lohkot toimivat vain sivustolla, jolle CircleOne on myöntänyt käyttöoikeuden.** Koodi on avointa (GPL), mutta ilman käyttöoikeutta lohkot eivät näytä tapahtumia.

Lisätietoa palvelusta, käyttöönotosta ja hinnoittelusta: [Satakunta Events -tapahtumalohkot: esittely](https://circleone.fi/docs/satakunta-events-tapahtumalohkot-esittely.html)

---

WordPress-lisäosa, joka näyttää Satakunta Events -palvelun tapahtumat ja harrastukset sivuston omina lohkoina. Tapahtumia ei tallenneta WordPressiin: lohkot hakevat ne rajapinnasta, joten järjestäjän tekemä muutos näkyy sivustolla ilman ylläpitoa.

Lisäosa ei ole Satakunta Events -palvelun eikä sen ylläpitäjien virallinen tuote.

## Lohkot

- **Tapahtumalista**: ruudukko tai lista, rajaukset, sivutus ja valinnainen sivuttain selattava näkymä puhelimessa.
- **Tapahtumakalenteri**: päivämäärän mukaan selattava näkymä, jossa kävijä valitsee aikavälin ja hakee tekstillä.
- **Tapahtumasivu**: yksittäisen tapahtuman tiedot omalla sivullaan. Sivu muodostetaan palvelimella, ja otsikko sekä jakotiedot tulevat tapahtumasta.

### Ominaisuudet

- Lohko näyttää joko tapahtumat tai harrastukset. Kalenterissa voi tarjota molemmat, jolloin kävijä vaihtaa niiden välillä.
- Rajaus kunnan, kategorian, kohderyhmän, tekstihaun ja aluerajauksen mukaan.
- Viisi käyttöliittymäkieltä (fi, sv, en, de, uk). Lohkot seuraavat sivun kieltä (Polylang tai WPML) ja muuten sivuston kieltä.
- Tapahtuman voi avata ponnahdusnäkymään (selaimen oma Popover API) tai tapahtumasivulle.
- Näkymät mukautuvat tilaan container query -kyselyillä.
- Tapahtumasivun otsikko ja Open Graph -tiedot toimivat myös The SEO Frameworkin ja Yoast SEO:n kanssa.
- Päivitykset tulevat WordPressin päivitysnäkymään tämän repon GitHub-julkaisuista.

Ainoat tietokantakirjoitukset ovat transientit, joihin yksittäisen tapahtuman vastaus tallennetaan kolmeksi tunniksi.

## Vaatimukset

- WordPress 7.2 tai uudempi
- PHP 8.4 tai uudempi
- CircleOnen myöntämä käyttöoikeus: sivuston osoitteen pitää olla rajapinnan sallittujen sivustojen listalla
- Node.js 22 tai uudempi, jos kehität lisäosaa

## Asennus

1. Lataa `circleone-satakunta-events.zip` [uusimmasta julkaisusta](https://github.com/CircleOneFI/circleone-satakunta-events/releases/latest).
2. Asenna se WordPressin hallinnassa kohdasta Lisäosat > Lisää lisäosa > Lataa lisäosa ja ota käyttöön.
3. Lisää lohkot sivuille editorissa.

Jatkossa uudet versiot näkyvät WordPressin päivityksissä. Tarkistus kysyy GitHubilta uusinta julkaisua enintään kerran tunnissa, ja ”Tarkista uudelleen” kysyy heti. Repo on julkinen, joten lisäosa ei tarvitse eikä sisällä tunnistetta.

### Siirtyminen vanhasta Satakunta Events Blocks -lisäosasta

Versio 3.0.0 asentuu uuteen kansioon `circleone-satakunta-events`, joten WordPress pitää sitä uutena lisäosana. Tee sivustolla näin:

1. Poista vanha Satakunta Events Blocks käytöstä.
2. Asenna `circleone-satakunta-events.zip` ja ota se käyttöön.
3. Poista vanha lisäosa.

Lohkojen nimet ja asetukset eivät muutu, joten sivuilla olevat lohkot toimivat sellaisinaan. Älä pidä vanhaa ja uutta käytössä yhtä aikaa: niissä on samannimiset funktiot.

## Tapahtumasivu

1. Luo WordPressiin sivu, esimerkiksi `/tapahtuma/`.
2. Lisää sivulle Tapahtumasivu-lohko.
3. Lohko näyttää tapahtuman, jonka tunniste on osoitteen parametrissa `e`.

Esimerkkejä: `/tapahtuma/?e=system.efKvBdlr7s` (tapahtuma) ja `/tapahtuma/?e=system.efKvBdlr7s&t=a` (harrastus). Tunnisteen kaksoispiste kulkee osoitteessa pisteenä, jotta palomuurit eivät pidä sitä PHP-funktiokutsuna. Vanhojen linkkien base64-muotoiset tunnisteet toimivat edelleen.

Lisäosa tekee tapahtumasivulla nämä:

- asettaa sivun otsikoksi tapahtuman nimen (WordPressin `document_title_parts` sekä The SEO Frameworkin ja Yoast SEO:n suodattimet)
- lisää Open Graph -tiedot jakamista varten
- täydentää WordPressin Murupolku-lohkon (`core/breadcrumbs`) polun: viimeinen kohta on tapahtuman nimi ja sen edellä on saman kielen tapahtumalista linkkinä
- ohjaa tapahtumasivun ilman tunnistetta saman kielen tapahtumalistaan

### Sivut kielittäin

Tapahtumasivun oletuspolku on `/tapahtuma/` ja tapahtumalistan `/tapahtumat/`. Kullekin kielelle sivu haetaan tässä järjestyksessä:

1. suomenkielisen sivun Polylang-käännös, jos se on linkitetty
2. sivu kielen oletuspolussa (`satakunta_events_page_slugs()` lisäosan päätiedostossa)
3. suomenkielinen oletuspolku

| Kieli | Tapahtumasivu | Tapahtumalista |
|-------|---------------|----------------|
| fi | `/tapahtuma/` | `/tapahtumat/` |
| sv | `/evenemanget/` | `/evenemang/` |
| en | `/event/` | `/events/` |
| de | `/veranstaltung/` | `/veranstaltungen/` |
| uk | `/захід/` | `/події/` |

Sivun lohkot saavat tapahtumasivun osoitteen `satakuntaEventsConfig`-objektissa, joten kaikki saman sivun lohkot linkittävät samalle tapahtumasivulle.

## Lohkojen asetukset

Lohkoilla ei ole kieliasetusta. Ne näkyvät sivun kielellä monikielisellä sivustolla ja muuten sivuston kielellä, ja editorin esikatselu seuraa muokattavan sivun kieltä.

### Tapahtumalista

| Asetus | Kuvaus |
|--------|--------|
| Sisältötyyppi | Tapahtumat tai harrastukset (`contentType`: `events` / `activities`) |
| KUNNAT | Rajaus kunnan mukaan (`selectedLocations`) |
| Kategoria | Rajaus aiheen mukaan. Harrastuksilla on oma kategorialuettelonsa. |
| Kohderyhmä | Rajaus kohderyhmän mukaan. Harrastuksilla on tässäkin oma luettelonsa. |
| Tekstihaku | Vapaa tekstihaku |
| Tapahtumia | Kohteita sivulla (1–50) |
| Ohita ensimmäiset | Jättää pois N ensimmäistä kohdetta |
| Aluerajaus (bbox) | Rajaus koordinaateilla (`minLon,minLat,maxLon,maxLat`) |
| Näkymä | Ruudukko (`classic_grid`) tai Lista (`list`) |
| Korttien otsikkotaso | H2 (oletus), H3 tai H4 (`headingLevel`). Valitse yhtä tasoa alempi kuin otsikko, jonka alla lohko on. |
| Näyttöasetukset | Kuva, lyhyt kuvaus, paikka, kategoriat, kohderyhmät, sivutus, sivuttain selattava näkymä puhelimessa, avaus ponnahdusnäkymään, linkki tapahtumasivulle ja pikatietorivi (päivä, aika, kohderyhmät, hinta) ponnahdusnäkymässä |

Sisältötyypin vaihto tyhjentää kategoria- ja kohderyhmävalinnan, koska tapahtumien ja harrastusten luettelot eivät ole samat.

### Tapahtumakalenteri

| Asetus | Kuvaus |
|--------|--------|
| Sisältötyyppi | Tapahtumat, harrastukset tai molemmat. Molemmat-valinta antaa kävijälle Tapahtumat/Harrastukset-valitsimen. |
| KUNNAT | Rajaus kunnan mukaan |
| Kategoria / Kohderyhmä | Esirajaus aiheen ja kohderyhmän mukaan |
| Tapahtumia per sivu | Kohteita sivulla |
| Oletusnäkymä | Ruudukko tai Lista |
| Korttien otsikkotaso | H2 (oletus), H3 tai H4. Valitse yhtä tasoa alempi kuin otsikko, jonka alla lohko on. |
| Näyttöasetukset | Kuva, kuvaus, paikka, kategoriat, kohderyhmät, avaus ponnahdusnäkymään, linkki tapahtumasivulle ja pikatietorivi ponnahdusnäkymässä |

### Tapahtumasivu

Asetuksia on kaksi. **KUNNAT**: kun kuntia on valittu, muiden kuntien tapahtumista näytetään ”ei löytynyt” -viesti. **Näytä pikatiedot otsikon alla**: näyttää tai piilottaa otsikon alla olevan rivin, jossa ovat päivä, aika, kohderyhmät ja hinta (`showQuickInfo`, oletuksena päällä).

## Ulkoasun mukauttaminen

Ulkoasu säädetään CSS-muuttujilla. Teema asettaa ne omassa tyylitiedostossaan, esimerkiksi `body`-elementille. Arvon voi antaa myös vain yhdelle lohkon osalle.

Kiinteät oletusarvot ovat tiedostossa `src/shared/variables.scss`. Jos oletus on toinen muuttuja, se on muuttujaa lukevassa tyylisäännössä. Näin arvo seuraa teeman asettamaa muuttujaa riippumatta siitä, mille elementille teema sen antaa. Oletusarvot:

```css
:root {
  /* Värit */
  --satakunta-events-brand-color: #c36;
  --satakunta-events-brand-color-hover: #a52a2a;
  --satakunta-events-form-color: #111;
  --satakunta-events-form-color-hover: #333;
  --satakunta-events-form-color-active: #000;
  --satakunta-events-meta-color: inherit;

  /* Kortit ja listanäkymän rivit */
  --satakunta-events-card-bg: #fff; /* kortti, listanäkymän rivi ja tyhjän tuloksen laatikko */
  --satakunta-events-card-shadow: none;
  --satakunta-events-card-radius: 0;
  --satakunta-events-title-size: 1.125rem;
  --satakunta-events-title-weight: 600;
  --satakunta-events-title-color: var(--satakunta-events-brand-color); /* listanäkymän rivissä inherit */
  --satakunta-events-title-color-hover: var(--satakunta-events-brand-color-hover); /* listanäkymän rivissä var(--satakunta-events-title-color) */
  --satakunta-events-title-underline-thickness: auto;
  --satakunta-events-meta-size: 0.875rem;
  --satakunta-events-time-weight: inherit;

  /* Kortin tekstit: nimen, ajan ja paikan välit ja asettelu */
  --satakunta-events-card-gap: 0.5rem;
  --satakunta-events-meta-gap: 0.5rem;
  --satakunta-events-meta-line-height: inherit;
  --satakunta-events-meta-direction: column;
  --satakunta-events-meta-separator: none;

  /* Tagit: kategoriat ja kohderyhmät */
  --satakunta-events-tag-background-color: #f7f8f9;
  --satakunta-events-tag-color: inherit;
  --satakunta-events-tag-radius: 0.25rem;
  --satakunta-events-tag-weight: inherit;
  --satakunta-events-tag-size: 0.8rem;
  --satakunta-events-tag-padding: 0.2rem 0.5rem;

  /* Listanäkymä */
  --satakunta-events-list-title-size: 1rem;
  --satakunta-events-list-font-size: 0.9rem;

  /* Rajauskentät: valintalistat, tekstihaku ja aikaväli */
  --satakunta-events-field-border-width: 2px;
  --satakunta-events-field-border-color: var(--satakunta-events-form-color);
  --satakunta-events-field-border-color-hover: var(--satakunta-events-field-border-color);
  --satakunta-events-field-border-color-focus: var(--satakunta-events-brand-color);
  --satakunta-events-field-focus-shadow: 0 0 0 2px var(--satakunta-events-brand-color);
  --satakunta-events-field-radius: 0;
  --satakunta-events-field-padding: 0.5rem;
  --satakunta-events-field-bg: #fff;

  /* Hae-painike */
  --satakunta-events-button-bg: var(--satakunta-events-form-color);
  --satakunta-events-button-bg-hover: var(--satakunta-events-form-color-hover);
  --satakunta-events-button-color: #fff;

  /* Tyhjennä hakuehdot -painike */
  --satakunta-events-button-secondary-bg: #fff;
  --satakunta-events-button-secondary-bg-hover: var(--satakunta-events-button-secondary-bg);
  --satakunta-events-button-secondary-color: var(--satakunta-events-form-color);
  --satakunta-events-button-secondary-color-hover: var(--satakunta-events-form-color-hover);
  --satakunta-events-button-secondary-border-color: var(--satakunta-events-form-color);
  --satakunta-events-button-secondary-border-color-hover: var(--satakunta-events-form-color-hover);

  /* Molemmat painikkeet ja niiden alla oleva erotinviiva */
  --satakunta-events-button-radius: 0;
  --satakunta-events-button-padding: 0.5rem 1rem;
  --satakunta-events-button-min-height: auto;
  --satakunta-events-button-weight: 600;
  --satakunta-events-divider-width: 2px;
  --satakunta-events-divider-color: var(--satakunta-events-form-color);

  /* Näkymän valinta ja sivutus: yhteiset */
  --satakunta-events-control-border-width: 2px;
  --satakunta-events-control-border-color: var(--satakunta-events-form-color);
  --satakunta-events-control-bg: transparent; /* näkymän valinnassa ja Tapahtumat ja Harrastukset -valinnassa #fff */
  --satakunta-events-control-color: var(--satakunta-events-form-color);
  --satakunta-events-control-border-color-hover: var(--satakunta-events-form-color-hover); /* näkymän valinnassa var(--satakunta-events-control-border-color) */
  --satakunta-events-control-bg-hover: var(--satakunta-events-control-bg); /* näkymän valinnassa #f5f5f5 */
  --satakunta-events-control-color-hover: var(--satakunta-events-form-color-hover);
  --satakunta-events-control-bg-active: var(--satakunta-events-control-bg-hover); /* näkymän valinnassa #eee, jos hover-taustaa ei ole asetettu */
  --satakunta-events-control-selected-bg: var(--satakunta-events-form-color);
  --satakunta-events-control-selected-color: #fff;

  /* Sivutus */
  --satakunta-events-pagination-size: 36px;
  --satakunta-events-pagination-radius: 0;
  --satakunta-events-pagination-font-size: 0.875rem;
  --satakunta-events-pagination-weight: 600;

  /* Näkymän valinta */
  --satakunta-events-layout-toggle-size: 46px;
  --satakunta-events-layout-toggle-radius: 0;
  --satakunta-events-layout-toggle-gap: 0px;

  /* Tapahtumat ja Harrastukset -valinta */
  --satakunta-events-type-selected-bg: var(--satakunta-events-form-color-active);
  --satakunta-events-type-selected-color: var(--satakunta-events-control-selected-color);
  --satakunta-events-type-selected-bg-hover: var(--satakunta-events-form-color-hover);
  --satakunta-events-type-bg-hover: var(--satakunta-events-control-bg); /* ilman sitä #fff */
  --satakunta-events-type-color-hover: var(--satakunta-events-form-color-hover);
  --satakunta-events-type-weight: 600;
  --satakunta-events-type-font-size: inherit; /* painikkeen oma koko */
  --satakunta-events-type-min-height: auto;
  --satakunta-events-type-padding: 0.5rem 1.5rem;

  /* Latausrunko */
  --satakunta-events-skeleton-color: #f7f8f9;
  --satakunta-events-skeleton-color-alt: #eef0f2;
  --satakunta-events-skeleton-duration: 2.5s;

  /* Kohdistuskehä näppäimistöllä */
  --satakunta-events-focus-color: var(--satakunta-events-brand-color);
  --satakunta-events-focus-width: 2px;
  --satakunta-events-focus-offset: 2px;

  /* Ponnahdusnäkymä */
  --satakunta-events-popover-bg: #fff;
  --satakunta-events-popover-color: canvastext; /* selaimen oletus ponnahdusnäkymälle */
  --satakunta-events-popover-shadow: 0 4px 24px rgba(0, 0, 0, 0.2);
  --satakunta-events-popover-max-width: 600px;
  --satakunta-events-popover-backdrop-bg: rgba(0, 0, 0, 0.5);
  --satakunta-events-popover-backdrop-blur: blur(4px);
  --satakunta-events-popover-font-size: 0.9rem;

  /* Tapahtumasivu ja tietoluettelo (luettelo on myös ponnahdusnäkymässä) */
  --satakunta-events-info-title-size: 1.2rem; /* ponnahdusnäkymässä 1rem */
  --satakunta-events-info-title-weight: 600;
  --satakunta-events-info-label-color: inherit;
  --satakunta-events-info-label-weight: 500;
  --satakunta-events-info-label-width: 6rem;
  --satakunta-events-info-value-color: inherit;
  --satakunta-events-info-row-gap: 0.5rem;
  --satakunta-events-info-column-gap: 0.75rem;
  --satakunta-events-single-image-radius: 8px;
  --satakunta-events-description-color: inherit; /* tapahtumasivun kuvaus */
  --satakunta-events-description-line-height: 1.6;
  --satakunta-events-description-max-width: none;
  --satakunta-events-back-link-color: var(--satakunta-events-brand-color);
  --satakunta-events-back-link-weight: 600;
  --satakunta-events-back-link-size: inherit;
}
```

Muutama muuttuja toimii yhdessä toisten kanssa:

- **Tilat.** `-hover` on osoittimen alla oleva tila ja `-active` painettu tila. Valittu sivu ja valittu näkymä saavat värinsä `control-selected`-muuttujista, ja niiden reunus on taustan värinen. Hae-painikkeen reunus on aina taustan värinen. Hover-muuttujien oletus ei seuraa perusväriä: jos vaihdat painikkeen tai sivutuksen värin, aseta myös sen hover-väri.
- **Painettu tila.** Painikkeissa, näkymän valinnassa ja sivutuksessa painetun tilan tekstin ja reunuksen väri tulee hover-muuttujasta, kun teema on asettanut sen. Muuten väri on `--satakunta-events-form-color-active`. Hae-painikkeen painettu tausta toimii samoin.
- **Näkymän valinta ja sivutus** jakavat `control`-muuttujat. Jos ne tarvitsevat eri arvon, anna muuttuja vain toiselle: `.events-pagination { --satakunta-events-control-color: #000; }` tai `.satakunta-events-calendar__layout-toggle { ... }`.
- **Näkymän valinnan väli.** Arvolla `0px` painikkeet ovat kiinni toisissaan ja jakavat reunuksen. Suuremmalla arvolla kummallakin on oma kehyksensä ja pyöristyksensä. Arvossa pitää olla yksikkö, samoin muuttujassa `control-border-width`.
- **Kohdistus näppäimistöllä.** Painikkeet, Tapahtumat ja Harrastukset -valinta, näkymän valinta, sivutus, kortit, rivit, ponnahdusnäkymän sulkupainike ja Takaisin tapahtumiin -linkki saavat näppäimistöllä kohdistettuina saman kehän. Sen väri, leveys ja etäisyys tulevat `focus`-muuttujista. Pidä kehä selvästi taustasta erottuvana: kontrastin pitää olla vähintään 3:1.
- **Kortin aika ja paikka.** `card-gap` on kortin tekstien väli (nimi, tagit, aika ja paikka, kuvaus) ja `meta-gap` ajan ja paikan väli. Arvolla `--satakunta-events-meta-direction: row` aika ja paikka asettuvat rinnakkain ja rivittyvät kapeassa tilassa. Niiden väliin saa merkin muuttujalla `--satakunta-events-meta-separator: "·"`. Merkki näkyy vain, kun kortissa on sekä aika että paikka. Muuttujat koskevat korttia ruudukossa ja Tapahtumalista-lohkon Lista-näkymässä, eivät kalenterin listanäkymän riviä.
- **Vuosi kortissa ja rivissä.** Kuluvan vuoden päivämäärä näkyy ilman vuotta (`18.7. 09.30`), muun vuoden päivämäärä vuoden kanssa (`13.1.2027 16.00`). Tapahtumasivulla ja ponnahdusnäkymässä päivämäärä on aina kokonainen.
- **Tietoluettelo** on sama tapahtumasivulla ja ponnahdusnäkymässä, joten `info`-muuttujat vaikuttavat kumpaankin. Jos haluat arvon vain tapahtumasivulle, anna se valitsimella `.wp-block-satakunta-events-single { ... }`.
- **Tapahtumat ja Harrastukset -valinta** saa oletusvärinsä `form-color`-muuttujista, ja valitsemattoman painikkeen tausta on `control-bg`. Valitun painikkeen tausta ja teksti tulevat `type-selected`-muuttujista, joten ne voi asettaa parina erikseen sivutuksesta ja näkymän valinnasta. Valitun painikkeen reunus on taustan värinen. Täytetty hover onnistuu muuttujilla `type-bg-hover` ja `type-color-hover`. Ilman `type-font-size`-muuttujaa teksti on teeman painikkeille antamaa kokoa.
- **Tumma pohja.** Lisäosan oletusvärit on tehty vaalealle pohjalle. Tummalla sivustolla aseta ainakin pinnat ja niiden tekstit pareina: `card-bg`, `popover-bg` ja `popover-color`, `field-bg`, `button-secondary-bg`, `control-bg` sekä `form-color`- ja `brand-color`-muuttujat. Jos `form-color` on vaalea, aseta myös `button-color` ja `control-selected-color` tummiksi. Kalenterin päivävalitsin pysyy vaaleana.
- **Rajauskentän kohdistus.** Kohdistettu kenttä saa reunukseen värin `field-border-color-focus` ja ympärilleen kehän `field-focus-shadow`. Jos vaihdat kehän, pidä se selvästi erottuvana: näppäimistön käyttäjä näkee siitä, missä kohdistus on.

## Kehitys

### Komennot

```bash
npm start            # Kehityskäännös, joka seuraa muutoksia
npm run build        # Tuotantokäännös
npm run test:unit    # JavaScriptin yksikkötestit (Vitest)
npm run test:php     # Päivittäjän PHP-testit
npm run lint:js      # JavaScriptin tarkistus
npm run lint:css     # CSS:n ja SCSS:n tarkistus
npm run format       # Koodin muotoilu
npm run plugin-zip   # Asennettava zip-paketti (scripts/build-plugin-zip.sh)
```

### Rakenne

```
src/
├── satakunta-events-list/      # Tapahtumalista (view.js käynnistää Reactin sivulla)
├── satakunta-events-calendar/  # Tapahtumakalenteri (render.php + view.js)
├── satakunta-events-single/    # Tapahtumasivu (vain render.php, ei JavaScriptiä sivulla)
└── shared/                     # Hookit, komponentit, muotoilijat, kielet
includes/                       # Päivittäjä (class-github-updater.php)
tests/                          # Päivittäjän PHP-testit
build/                          # Käännetyt tiedostot (ei gitissä)
scripts/                        # build-plugin-zip.sh
docs/                           # Agenttien ohjeet
```

Sanasto on tiedostossa `CONTEXT.md`.

### Miten lohkot muodostuvat

- **Lista ja kalenteri**: PHP tulostaa latausrungon ja lohkon asetukset data-attribuutteina. `view.js` käynnistää React-näkymän, ja yhteiset SWR-hookit hakevat tiedot rajapinnasta.
- **Tapahtumasivu**: `render.php` hakee tapahtuman palvelimella (kolmen tunnin transient), muodostaa koko sivun sisällön ja antaa tiedot hakukonesuodattimille. Lohkossa ei ole selaimessa ajettavaa JavaScriptiä. Sen merkintä vastaa ponnahdusnäkymän React-komponenttia `EventInfo`, joten luokkien muutokset pitää tehdä molempiin.

### Rajapinnan osoite

Rajapinnan osoite on tiedostossa `config.json`:

- `npm start` kääntää JavaScriptin `dev`-osoitteella ja `npm run build` `prod`-osoitteella.
- PHP lukee vakion `SATAKUNTA_EVENTS_API_URL`, jossa on lähdekoodissa `dev`-osoite. `scripts/build-plugin-zip.sh` vaihtaa pakettiin `prod`-osoitteen.

Rajapinta tunnistaa sivuston pyynnön Origin- ja Referer-otsakkeista. Siksi lohkot toimivat vain sallituilla sivustoilla.

### Tekniikat

- `@wordpress/scripts` 38 käännökseen
- React (`@wordpress/element`) ja SWR tiedonhakuun
- `date-fns` ja `react-datepicker` päivämääriin
- SCSS ja BEM-nimeäminen
- Vitest yksikkötesteihin, ESLint ja stylelint tarkistuksiin

## Julkaisu

Julkaisu on työnnetty tagi muotoa `vX.Y.Z`:

1. Vaihda versionumero kolmeen paikkaan: `circleone-satakunta-events.php` (rivi `Version`), `readme.txt` (rivi `Stable tag`) ja `package.json` (aja `npm install --package-lock-only`, jotta `package-lock.json` seuraa mukana).
2. Kirjaa muutokset `readme.txt`-tiedoston Changelog-osioon uuden version otsikon alle. Niistä tulee julkaisun kuvaus.
3. Tee commit ja työnnä versiotagi:

```bash
git tag v3.0.0
git push origin main v3.0.0
```

4. Kun Release-työnkulku on valmis, allekirjoita ja julkaise:

```bash
bin/sign-release.sh v3.0.0
```

Tagi käynnistää työnkulun `.github/workflows/release.yml`. Se tarkistaa, että tagi vastaa kaikkia kolmea versionumeroa, ajaa testit, rakentaa zip-paketin ja tekee siitä GitHub-julkaisun luonnoksen ohjelmistoluetteloiden kanssa. Luonnosta ei tarjota sivustoille.

Skripti tarkistaa, että julkaisu on yhä luonnos ja että tagi on sama kuin GitHubiin työnnetty tagi `main`-haarassa. Se purkaa tagin väliaikaiseen hakemistoon, asentaa sinne lukitustiedoston paketit (`npm ci --ignore-scripts`) ja rakentaa zipin samalla skriptillä kuin työnkulku (`scripts/build-plugin-zip.sh`). Käännös ajetaan puhtaassa ympäristössä väliaikaisella kotihakemistolla, joten riippuvuuksien koodi ei saa sen kautta SSH-agenttia eikä tunnuksia. Repon omaa `node_modules`- tai `build/`-hakemistoa se ei käytä. Luonnoksen zipin jokaisen tiedoston pitää olla tavu tavulta sama kuin omassa zipissä, myös käännetyn `build/`-hakemiston. Jos yksikin tiedosto eroaa, puuttuu tai on ylimääräinen, skripti luettelee erot eikä allekirjoita. Lopuksi skripti allekirjoittaa oman zipinsä samalla avaimella, jolla git allekirjoittaa commitit, ja tarkistaa allekirjoituksen tagin omalla päivityskoodilla. Sitten se korvaa luonnoksen zipin omallaan, liittää allekirjoituksen (`circleone-satakunta-events.zip.sig`) ja julkaisee julkaisun. Ohjelmistoluettelot jäävät ennalleen. Allekirjoitus kertoo siis myös, että ylläpitäjän koneella tagista tehty käännös on sama kuin työnkulun käännös. Asennetut lisäosat löytävät uuden version seuraavassa päivitystarkistuksessa. Julkaisun jälkeen skripti poistaa kolmea uusinta vanhemmat julkaisut. Niiden tagit säilyvät.

Lisäosa asentaa päivityksen vain, jos zipin allekirjoitus on tehty juuri tälle lisäosalle ja tälle julkaisulle avaimella, jonka julkinen osa on `GitHub_Updater::RELEASE_KEYS`-listassa. Allekirjoituksen nimiavaruus on `circleone-satakunta-events-release-<tagi>`. Toisen CircleOne-lisäosan tai vanhan version zipiä ei siis voi liittää uuteen julkaisuun, vaikka avain on lisäosille yhteinen. Allekirjoitus tarkistetaan ladatusta zipistä ennen asennusta. Päivityksen latausosoite on muotoa `circleone-signed:…`, jota vain lisäosan oma tarkistus osaa ladata: jos lisäosa ei ole asennushetkellä käytössä, päivitys epäonnistuu eikä asennu tarkistamatta. Pelkkä kirjoitusoikeus repoon ei siis riitä päivityksen julkaisemiseen sivustoille.

Paketissa ovat vain lisäosan tarvitsemat tiedostot: päätiedosto (tuotannon rajapintaosoitteella), `readme.txt`, `LICENSE`, `build/`, `includes/` ja `assets/`.

Commit-viesteissä käytetään etuliitteitä `feat:`, `fix:`, `docs:`, `chore:`, `refactor:` ja `test:`.

### Ohjelmistoluettelo (SBOM)

Jokaisen julkaisun liitteenä on ohjelmistoluettelo kahdessa muodossa: `sbom-cyclonedx.json` (CycloneDX) ja `sbom-spdx.json` (SPDX). Ne tehdään npm:n omalla `npm sbom` -komennolla lukitustiedostosta.

Riippuvuuksien haavoittuvuuksia seuraa Dependabot. Versiopäivitykset se ehdottaa aikaisintaan kaksi päivää julkaisun jälkeen, tietoturvapäivitykset heti.

## Lisenssi

GPL-2.0-or-later, katso [LICENSE](LICENSE).

Copyright (C) 2025–2026 CircleOne / Teemu Jönkkäri
