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

const [metars, tafs] = await Promise.all([get('metar'), get('taf')]);
const file = buildAviationFile(metars, tafs, icaos, new Date());
await mkdir(new URL('../public/data/', import.meta.url), { recursive: true });
await writeFile(new URL('../public/data/aviation.json', import.meta.url), JSON.stringify(file));
const withMetar = Object.values(file.airports).filter((a) => a.metar).length;
console.log(`aviation.json written at ${file.fetchedAt}: ${withMetar}/${icaos.length} airports with a METAR`);
