# AviationWx / WeatherApp

An aviation weather app built with Next.js 16. It shows METAR and TAF data with VFR flight assessments for Cessna 172 aircraft at 12 Canadian airports. The weather data is fetched once an hour and served as a static file, so visitors never call the upstream service.

![Next.js](https://img.shields.io/badge/Next.js-16.0.7-black?style=flat-square&logo=next.js)
![React](https://img.shields.io/badge/React-19.2.1-blue?style=flat-square&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?style=flat-square&logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-4.0-38B2AC?style=flat-square&logo=tailwind-css)

**Live:** [metar.mateen.tech](https://metar.mateen.tech)

## Features

VFR flying assessments for Cessna 172 pilots:

- **VFR Assessment:** GO, CAUTION, or NO-GO based on C172 operating limits
- **METAR Display:** Decoded current observations with labeled values
- **TAF Display:** Terminal aerodrome forecast for planning
- **Flight Categories:** VFR, MVFR, IFR, LIFR determination
- **Factor Breakdown:** Individual assessment for ceiling, visibility, wind, crosswind, gusts, precipitation, thunderstorms
- **Flexible Search:** Enter ICAO code (CYYZ), city name (Toronto), or airport name (Pearson) for any of the 12 airports in `lib/airports.json`
- **Hourly Data:** A GitHub Actions job fetches one METAR and one TAF request per hour and the page shows how old the data is
- **Dynamic Backgrounds:** Green for GO, yellow for CAUTION, red for NO-GO

### Cessna 172 VFR Limits

| Factor | GO | CAUTION | NO-GO |
|--------|-----|---------|-------|
| Ceiling | 3000+ ft | 1500-3000 ft | <1500 ft |
| Visibility | 5+ SM | 3-5 SM | <3 SM |
| Wind | <15 kts | 15-20 kts | >20 kts |
| Crosswind | <12 kts | 12-15 kts | >15 kts |
| Gusts | <20 kts | 20-25 kts | >25 kts |

## Tech Stack

| Category | Technology |
|----------|------------|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript 5 |
| Styling | Tailwind CSS 4 |
| Animations | Framer Motion |
| UI Components | shadcn/ui, Radix UI |
| Icons | Lucide React |
| Aviation data | aviationweather.gov, fetched hourly |
| Hosting | Cloudflare Workers static assets |

## Getting Started

### Prerequisites

- Node.js 22.0.0 or higher
- npm

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/mateenali66/Weather-forecast-openweather.git
   cd weather-app
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Fetch the current weather data file:
   ```bash
   npm run fetch-data
   ```

4. Run the development server:
   ```bash
   npm run dev
   ```

5. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
weather-app/
├── app/
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx                # Reads /data/aviation.json
├── components/
│   ├── ui/                     # shadcn/ui components
│   ├── airport-search.tsx      # Airport search
│   ├── aviation-display.tsx    # Aviation container
│   ├── vfr-assessment.tsx      # GO/CAUTION/NO-GO card
│   └── metar-display.tsx       # Decoded METAR/TAF
├── lib/
│   ├── airports.json           # The 12 covered airports
│   ├── aviation-data.ts        # Reads the hourly data file
│   ├── aviation-types.ts       # Aviation TypeScript types
│   ├── aviation-utils.ts       # VFR assessment logic
│   └── weather-utils.ts        # Background gradients
├── scripts/
│   └── fetch-aviation.mjs      # Hourly fetch, writes public/data/aviation.json
└── wrangler.jsonc              # Cloudflare Worker config
```

## Deployment

GitHub Actions (`.github/workflows/ci.yml`) runs on every push to `main` and once an hour. It lints, tests, fetches the data file, builds a static export and deploys it to Cloudflare Workers with `wrangler deploy`. It needs a `CLOUDFLARE_API_TOKEN` secret and a `CLOUDFLARE_ACCOUNT_ID` variable. If a fetch fails, the run fails and the previous data file stays live.

## Contributing

Contributions are welcome. Please feel free to submit a Pull Request.

## License

This project is licensed under the MIT License.

## Credits

- Aviation data provided by [aviationweather.gov](https://aviationweather.gov/)
- Icons by [Lucide](https://lucide.dev/)
- UI components by [shadcn/ui](https://ui.shadcn.com/)
