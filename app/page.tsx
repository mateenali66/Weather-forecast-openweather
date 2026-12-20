'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle, Github, Plane } from 'lucide-react';
import { AirportSearch } from '@/components/airport-search';
import { AviationDisplay } from '@/components/aviation-display';
import { AviationData, CANADIAN_AIRPORTS } from '@/lib/aviation-types';
import { getBackgroundGradient } from '@/lib/weather-utils';
import { getAviationGradient } from '@/lib/aviation-utils';
import { AviationFile, DATA_URL, dataAgeLabel, getAirportData } from '@/lib/aviation-data';

const COVERED = CANADIAN_AIRPORTS.map((a) => a.icao).join(', ');

export default function Home() {
  const [aviationData, setAviationData] = useState<AviationData | null>(null);
  const [aviationLoading, setAviationLoading] = useState(false);
  const [aviationError, setAviationError] = useState<string | null>(null);
  const [selectedAirport, setSelectedAirport] = useState<string>('');
  const [fetchedAt, setFetchedAt] = useState<string | null>(null);
  const [now, setNow] = useState(() => new Date());

  const fetchAviationWeather = useCallback(async (location: string, runway?: number) => {
    setAviationLoading(true);
    setAviationError(null);

    try {
      const res = await fetch(DATA_URL, { cache: 'no-cache' });
      if (!res.ok) throw new Error('Weather data is unavailable right now. Please try again later.');
      const file: AviationFile = await res.json();

      const data = getAirportData(file, location, runway ? runway * 10 : 0);
      if (!data) {
        throw new Error(`No current weather for "${location}". This app covers ${COVERED}.`);
      }

      setAviationData(data);
      setSelectedAirport(location);
      setFetchedAt(file.fetchedAt);
      setNow(new Date());

      if (typeof window !== 'undefined') {
        localStorage.setItem('lastAirport', location);
      }
    } catch (err) {
      setAviationError(err instanceof Error ? err.message : 'Failed to load aviation weather');
      setAviationData(null);
      setFetchedAt(null);
    } finally {
      setAviationLoading(false);
    }
  }, []);

  const handleAirportSearch = useCallback(
    (location: string, runway?: number) => {
      fetchAviationWeather(location, runway);
    },
    [fetchAviationWeather]
  );

  const handleAviationRefresh = useCallback(() => {
    if (selectedAirport) {
      fetchAviationWeather(selectedAirport);
    }
  }, [selectedAirport, fetchAviationWeather]);

  // Load the last airport once, on first visit. Running this again whenever the
  // result clears would replace a failed search's error with the old airport.
  const restoredRef = useRef(false);
  useEffect(() => {
    if (restoredRef.current) return;
    restoredRef.current = true;
    const savedAirport = typeof window !== 'undefined' ? localStorage.getItem('lastAirport') : null;
    if (savedAirport) {
      fetchAviationWeather(savedAirport);
    }
  }, [fetchAviationWeather]);

  // Recount the data age every minute, so a tab left open does not show old data as fresh.
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);
  const dataAge = fetchedAt ? dataAgeLabel(fetchedAt, now) : null;

  const backgroundGradient = aviationData?.assessment
    ? getAviationGradient(aviationData.assessment.overall)
    : getBackgroundGradient('default', true);

  return (
    <main
      className={`
        min-h-screen relative overflow-hidden
        bg-gradient-to-br ${backgroundGradient}
        transition-all duration-1000 ease-in-out
      `}
    >
      {/* Noise overlay for texture */}
      <div className="absolute inset-0 noise pointer-events-none" />

      {/* Main content */}
      <div className="relative z-10 min-h-screen flex flex-col">
        {/* Header */}
        <motion.header
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="pt-8 pb-4 px-4"
        >
          <div className="max-w-4xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-3">
              <motion.div
                animate={{ rotate: [0, 10, -10, 0] }}
                transition={{ duration: 4, repeat: Infinity }}
              >
                <Plane className="w-8 h-8 text-white/80" />
              </motion.div>
              <h1 className="text-xl font-light text-white/90 tracking-wide">
                Aviation<span className="font-semibold">Wx</span>
              </h1>
            </div>

            <a
              href="https://github.com/mateenali66/Weather-forecast-openweather"
              target="_blank"
              rel="noopener noreferrer"
              className="
                p-2 rounded-xl bg-white/10 hover:bg-white/20
                text-white/70 hover:text-white transition-all
              "
              title="View on GitHub"
            >
              <Github className="w-5 h-5" />
            </a>
          </div>
        </motion.header>

        {/* Search */}
        <div className="px-4 py-4">
          <AirportSearch onSearch={handleAirportSearch} isLoading={aviationLoading} />
        </div>

        {/* Error message */}
        <AnimatePresence>
          {aviationError && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="px-4 mb-4"
            >
              <div className="max-w-xl mx-auto">
                <div className="flex items-center gap-3 p-4 rounded-xl bg-red-500/20 border border-red-500/30 text-red-200">
                  <AlertCircle className="w-5 h-5 flex-shrink-0" />
                  <p className="text-sm">{aviationError}</p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main content area */}
        <div className="flex-1 px-4 pb-8">
          <AnimatePresence mode="wait">
            {aviationLoading ? (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center justify-center py-20"
              >
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                  className="w-16 h-16 rounded-full border-4 border-white/20 border-t-white/80"
                />
                <p className="mt-6 text-white/60 text-lg font-light">Loading aviation weather...</p>
              </motion.div>
            ) : aviationData ? (
              <motion.div
                key="aviation"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.5 }}
              >
                {dataAge && (
                  <p className="max-w-4xl mx-auto mb-3 text-center text-sm text-white/60" data-testid="data-age">
                    Weather {dataAge}. It updates every hour.
                  </p>
                )}
                <AviationDisplay
                  data={aviationData}
                  airport={selectedAirport}
                  onRefresh={handleAviationRefresh}
                  isRefreshing={aviationLoading}
                />
              </motion.div>
            ) : (
              <motion.div
                key="aviation-empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center justify-center py-20"
              >
                <motion.div
                  animate={{
                    y: [0, -10, 0],
                    rotate: [0, 5, -5, 0],
                  }}
                  transition={{ duration: 4, repeat: Infinity }}
                >
                  <Plane className="w-24 h-24 text-white/30" />
                </motion.div>
                <h2 className="mt-6 text-2xl font-light text-white/70">Aviation Weather</h2>
                <p className="mt-2 text-white/40 text-center max-w-md">
                  Enter one of 12 Canadian airports, such as CYYZ or Waterloo, to get METAR, TAF and
                  VFR flying conditions for a Cessna 172. Weather updates every hour.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Footer */}
        <motion.footer
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="py-4 text-center"
        >
          <p className="text-white/30 text-sm font-light">
            Powered by{' '}
            <a
              href="https://aviationweather.gov/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white/50 transition-colors underline underline-offset-2"
            >
              aviationweather.gov
            </a>
          </p>
        </motion.footer>
      </div>
    </main>
  );
}
