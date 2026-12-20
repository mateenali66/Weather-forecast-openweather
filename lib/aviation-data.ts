// Reads the hourly aviation data file and builds what the page shows.
import { assessVfrConditions, normalizeToIcao } from './aviation-utils';
import type { AviationData, MetarResponse, TafResponse } from './aviation-types';

export interface AviationFile {
  fetchedAt: string;
  airports: Record<string, { metar: MetarResponse | null; taf: TafResponse | null }>;
}

export const DATA_URL = '/data/aviation.json';

// Data older than this means the hourly update has been missed.
const STALE_AFTER_MINUTES = 90;

export function getAirportData(file: AviationFile, location: string, runwayHeading = 0): AviationData | null {
  const icao = normalizeToIcao(location);
  const entry = icao ? file.airports[icao] : undefined;
  if (!entry?.metar) return null;
  return {
    metar: entry.metar,
    taf: entry.taf,
    assessment: assessVfrConditions(entry.metar, entry.taf, runwayHeading),
  };
}

export function dataAgeLabel(fetchedAt: string, now: Date): string {
  const minutes = Math.max(0, Math.floor((now.getTime() - new Date(fetchedAt).getTime()) / 60000));
  if (minutes < STALE_AFTER_MINUTES) return `updated ${minutes} min ago`;
  return `data is ${Math.round(minutes / 60)} hours old`;
}
