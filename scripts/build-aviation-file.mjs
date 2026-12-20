// Builds the hourly aviation data file from aviationweather.gov responses.
// An airport missing from a partial response keeps its previous report while that
// report is under 6 hours old. Each report shows its own observation time.
const MAX_CARRY_SECONDS = 6 * 3600;

export function buildAviationFile(metars, tafs, icaos, now, previous = null) {
  if (!Array.isArray(metars) || metars.length === 0) {
    throw new Error('aviationweather.gov returned no METARs');
  }
  const byId = (list) => new Map((Array.isArray(list) ? list : []).map((r) => [r.icaoId, r]));
  const metarById = byId(metars);
  const tafById = byId(tafs);
  const prior = previous?.airports ?? {};
  const nowSeconds = now.getTime() / 1000;
  const airports = {};
  for (const icao of icaos) {
    const old = prior[icao];
    const carry = Boolean(old?.metar && nowSeconds - old.metar.obsTime <= MAX_CARRY_SECONDS);
    airports[icao] = {
      metar: metarById.get(icao) ?? (carry ? old.metar : null),
      taf: tafById.get(icao) ?? (carry ? old.taf ?? null : null),
    };
  }
  return { fetchedAt: now.toISOString(), airports };
}
