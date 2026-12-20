// Builds the hourly aviation data file from aviationweather.gov responses.
export function buildAviationFile(metars, tafs, icaos, now) {
  if (!Array.isArray(metars) || metars.length === 0) {
    throw new Error('aviationweather.gov returned no METARs');
  }
  const byId = (list) => new Map((Array.isArray(list) ? list : []).map((r) => [r.icaoId, r]));
  const metarById = byId(metars);
  const tafById = byId(tafs);
  const airports = {};
  for (const icao of icaos) {
    airports[icao] = { metar: metarById.get(icao) ?? null, taf: tafById.get(icao) ?? null };
  }
  return { fetchedAt: now.toISOString(), airports };
}
