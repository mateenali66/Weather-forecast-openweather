// Hourly job: one METAR request and one TAF request for the 12 covered airports.
// Writes public/data/aviation.json. Exits non-zero on failure so the old file stays live.
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { buildAviationFile } from './build-aviation-file.mjs';

const BASE = 'https://aviationweather.gov/api/data';
const airports = JSON.parse(await readFile(new URL('../lib/airports.json', import.meta.url), 'utf8'));
const icaos = airports.map((a) => a.icao);
const ids = icaos.join(',');

async function get(kind) {
  const res = await fetch(`${BASE}/${kind}?ids=${ids}&format=json`, {
    headers: { 'User-Agent': 'metar.mateen.tech hourly fetch' },
  });
  if (!res.ok) throw new Error(`${kind} request failed: ${res.status}`);
  return res.json();
}

// The live file, so a partial response can fall back to the last good reports.
async function previousFile() {
  try {
    const res = await fetch('https://metar.mateen.tech/data/aviation.json', { signal: AbortSignal.timeout(10000) });
    return res.ok ? await res.json() : null;
  } catch {
    return null;
  }
}

const [metars, tafs, previous] = await Promise.all([get('metar'), get('taf'), previousFile()]);
const file = buildAviationFile(metars, tafs, icaos, new Date(), previous);
await mkdir(new URL('../public/data/', import.meta.url), { recursive: true });
await writeFile(new URL('../public/data/aviation.json', import.meta.url), JSON.stringify(file));
const withMetar = Object.values(file.airports).filter((a) => a.metar).length;
console.log(`aviation.json written at ${file.fetchedAt}: ${withMetar}/${icaos.length} airports with a METAR`);
