import { describe, it, expect } from 'vitest';
import {
	formatDateTime,
	formatDateRangeParts,
	formatDateRange,
	truncateText,
} from './formatters';

describe( 'formatDateTime', () => {
	it( 'pins the 2-digit hour style (matches the PHP formatter)', () => {
		const { time } = formatDateTime( '2026-07-18T09:30:00+03:00' );
		expect( time ).toBe( '09.30' );
	} );

	it( 'formats a Finnish date with year by default', () => {
		const { date } = formatDateTime( '2026-07-18T09:30:00+03:00' );
		expect( date ).toBe( '18.7.2026' );
	} );

	it( 'omits the year when asked', () => {
		const { date } = formatDateTime(
			'2026-07-18T09:30:00+03:00',
			'fi-FI',
			false
		);
		expect( date ).toBe( '18.7.' );
	} );

	it( 'returns empty strings for a missing input', () => {
		expect( formatDateTime( '' ) ).toEqual( { date: '', time: '' } );
	} );
} );

describe( 'formatDateRangeParts', () => {
	it( 'same day: endDate collapses to empty', () => {
		const parts = formatDateRangeParts(
			'2026-07-18T09:30:00+03:00',
			'2026-07-18T11:00:00+03:00'
		);
		expect( parts ).toEqual( {
			startDate: '18.7.2026',
			startTime: '09.30',
			endDate: '',
			endTime: '11.00',
		} );
	} );

	it( 'same year, different days: year omitted from the start date', () => {
		const parts = formatDateRangeParts(
			'2026-07-18T09:30:00+03:00',
			'2026-07-19T11:00:00+03:00'
		);
		expect( parts.startDate ).toBe( '18.7.' );
		expect( parts.endDate ).toBe( '19.7.2026' );
	} );

	it( 'different years: both dates carry the year', () => {
		const parts = formatDateRangeParts(
			'2026-12-31T20:00:00+02:00',
			'2027-01-01T02:00:00+02:00'
		);
		expect( parts.startDate ).toBe( '31.12.2026' );
		expect( parts.endDate ).toBe( '1.1.2027' );
	} );

	it( 'no end time: end parts empty', () => {
		const parts = formatDateRangeParts( '2026-07-18T09:30:00+03:00', '' );
		expect( parts.endDate ).toBe( '' );
		expect( parts.endTime ).toBe( '' );
	} );
} );

describe( 'formatDateRange', () => {
	it( 'start only', () => {
		expect( formatDateRange( '2026-07-18T09:30:00+03:00', '' ) ).toBe(
			'18.7.2026 09.30'
		);
	} );

	it( 'same day collapses to a time range', () => {
		expect(
			formatDateRange(
				'2026-07-18T09:30:00+03:00',
				'2026-07-18T11:00:00+03:00'
			)
		).toBe( '18.7.2026 09.30 - 11.00' );
	} );

	it( 'midnight times are hidden', () => {
		expect(
			formatDateRange(
				'2026-09-04T00:00:00+03:00',
				'2026-12-31T00:00:00+02:00'
			)
		).toBe( '4.9. - 31.12.2026' );
		expect( formatDateRange( '2026-09-04T00:00:00+03:00', '' ) ).toBe(
			'4.9.2026'
		);
		expect(
			formatDateRange(
				'2026-09-04T00:00:00+03:00',
				'2026-09-04T00:00:00+03:00'
			)
		).toBe( '4.9.2026' );
	} );

	it( 'multi-day same-year range omits the first year', () => {
		expect(
			formatDateRange(
				'2026-07-18T09:30:00+03:00',
				'2026-07-19T11:00:00+03:00'
			)
		).toBe( '18.7. 09.30 - 19.7.2026 11.00' );
	} );
} );

describe( 'truncateText', () => {
	it( 'passes short text through and truncates long text', () => {
		expect( truncateText( 'abc', 5 ) ).toBe( 'abc' );
		expect( truncateText( 'abcdefgh', 5 ) ).toBe( 'abcde...' );
	} );
} );
