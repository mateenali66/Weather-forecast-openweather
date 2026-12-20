import { describe, it, expect } from 'vitest';
import metars from './__fixtures__/metar-cykf.json';
import tafs from './__fixtures__/taf-cykf.json';
import { getAirportData, dataAgeLabel, type AviationFile } from './aviation-data';
import { buildAviationFile } from '../scripts/build-aviation-file.mjs';
import { assessVfrConditions } from './aviation-utils';
import { CANADIAN_AIRPORTS } from './aviation-types';
import type { MetarResponse, TafResponse } from './aviation-types';

const metar = metars[0] as unknown as MetarResponse;
const taf = tafs[0] as unknown as TafResponse;

const file: AviationFile = {
  fetchedAt: '2026-12-20T05:07:00.000Z',
  airports: { CYKF: { metar, taf }, CYYZ: { metar: null, taf: null } },
};

describe('getAirportData', () => {
  it('returns METAR, TAF and the VFR assessment for CYKF', () => {
    const data = getAirportData(file, 'CYKF');
    expect(data?.metar).toEqual(metar);
    expect(data?.taf).toEqual(taf);
    expect(data?.assessment).toEqual(assessVfrConditions(metar, taf, 0));
  });

  it('finds the airport by city name, as the old search did', () => {
    expect(getAirportData(file, 'waterloo')?.metar?.icaoId).toBe('CYKF');
  });

  it('passes the runway heading into the crosswind assessment', () => {
    const data = getAirportData(file, 'CYKF', 260);
    expect(data?.assessment).toEqual(assessVfrConditions(metar, taf, 260));
  });

  it('returns null for an airport outside the 12 covered', () => {
    expect(getAirportData(file, 'KJFK')).toBeNull();
  });

  it('returns null for a covered airport with no METAR this hour', () => {
    expect(getAirportData(file, 'CYYZ')).toBeNull();
  });
});

describe('covered airports', () => {
  it('no longer lists Buttonville (CYKZ), which closed in 2023', () => {
    const icaos = CANADIAN_AIRPORTS.map((a) => a.icao);
    expect(icaos).not.toContain('CYKZ');
    expect(icaos).toHaveLength(11);
  });
});

describe('dataAgeLabel', () => {
  const fetched = '2026-12-20T05:00:00.000Z';
  it('says how many minutes ago for fresh data', () => {
    expect(dataAgeLabel(fetched, new Date('2026-12-20T05:05:00.000Z'))).toBe('updated 5 min ago');
  });

  it('flags data as old once the hourly update has been missed', () => {
    expect(dataAgeLabel(fetched, new Date('2026-12-20T08:00:00.000Z'))).toBe('data is 3 hours old');
  });

  it('treats 89 minutes as fresh and 90 as old', () => {
    expect(dataAgeLabel(fetched, new Date('2026-12-20T06:29:00.000Z'))).toBe('updated 89 min ago');
    expect(dataAgeLabel(fetched, new Date('2026-12-20T06:30:00.000Z'))).toBe('data is 2 hours old');
  });
});

describe('buildAviationFile', () => {
  it('keys every covered airport and fills nulls for missing reports', () => {
    const icaos = CANADIAN_AIRPORTS.map((a) => a.icao);
    const built = buildAviationFile(metars, tafs, icaos, new Date('2026-12-20T05:07:00.000Z'));
    expect(built.fetchedAt).toBe('2026-12-20T05:07:00.000Z');
    expect(Object.keys(built.airports).sort()).toEqual([...icaos].sort());
    expect(built.airports.CYKF.metar).toEqual(metars[0]);
    expect(built.airports.CYKF.taf).toEqual(tafs[0]);
    expect(built.airports.CYYZ).toEqual({ metar: null, taf: null });
  });

  it('keeps the previous report for an airport the new response left out', () => {
    const now = new Date((metar.obsTime + 3600) * 1000);
    const previous = { fetchedAt: 'x', airports: { CYOW: { metar: { ...metar, icaoId: 'CYOW' }, taf: null } } };
    const built = buildAviationFile(metars, tafs, ['CYKF', 'CYOW'], now, previous);
    expect(built.airports.CYOW.metar?.icaoId).toBe('CYOW');
    expect(built.airports.CYKF.metar).toEqual(metars[0]);
  });

  it('keeps previous TAFs when the TAF response is not a list', () => {
    const now = new Date((metar.obsTime + 600) * 1000);
    const previous = { fetchedAt: 'x', airports: { CYKF: { metar, taf } } };
    const built = buildAviationFile(metars, { error: 'down' }, ['CYKF'], now, previous);
    expect(built.airports.CYKF.taf).toEqual(taf);
  });

  it('drops a carried-over report once it is more than 6 hours old', () => {
    const now = new Date((metar.obsTime + 7 * 3600) * 1000);
    const previous = { fetchedAt: 'x', airports: { CYOW: { metar: { ...metar, icaoId: 'CYOW' }, taf } } };
    const built = buildAviationFile(metars, tafs, ['CYKF', 'CYOW'], now, previous);
    expect(built.airports.CYOW).toEqual({ metar: null, taf: null });
  });

  it('refuses to build a file when the service returned no METARs at all', () => {
    expect(() => buildAviationFile([], [], ['CYKF'], new Date())).toThrow('no METARs');
  });
});
