import { useState, useMemo, useEffect, useRef } from 'react';
import { MapPin, Clock, Dumbbell, TrendingUp, BarChart3, Filter } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { getLocationStats, formatDuration } from '../utils/calculations';
import { format, parseISO } from 'date-fns';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-surface-card border border-border rounded-lg p-3 shadow-xl">
      <p className="text-xs text-text-muted mb-1">{label}</p>
      {payload.map((p, i) => (
        <p key={i} className="text-sm font-semibold" style={{ color: p.color }}>
          {p.name}: {typeof p.value === 'number' ? p.value.toLocaleString() : p.value}
        </p>
      ))}
    </div>
  );
};

function LocationMap({ locations }) {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);

  useEffect(() => {
    if (!mapRef.current || locations.length === 0) return;
    if (typeof window === 'undefined') return;

    const L = window.L;
    if (!L) return;

    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove();
    }

    const map = L.map(mapRef.current, {
      zoomControl: true,
      attributionControl: true,
    }).setView([locations[0].lat, locations[0].lng], 12);

    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      subdomains: 'abcd',
      maxZoom: 19,
    }).addTo(map);

    const bounds = [];
    locations.forEach(loc => {
      if (loc.lat && loc.lng) {
        const size = Math.min(30, Math.max(12, loc.sessions * 4));
        const marker = L.circleMarker([loc.lat, loc.lng], {
          radius: size,
          fillColor: '#3b82f6',
          color: '#1d4ed8',
          weight: 2,
          opacity: 0.8,
          fillOpacity: 0.4,
        }).addTo(map);

        marker.bindPopup(`
          <div style="font-family: Inter, system-ui, sans-serif; padding: 4px;">
            <strong style="font-size: 14px;">${loc.name}</strong><br/>
            <span style="color: #666; font-size: 12px;">
              ${loc.sessions} sessions · ${formatDuration(loc.totalDuration)}<br/>
              Volume: ${loc.totalVolume.toLocaleString()} lbs
            </span>
          </div>
        `);

        bounds.push([loc.lat, loc.lng]);
      }
    });

    if (bounds.length > 1) {
      map.fitBounds(bounds, { padding: [30, 30] });
    }

    mapInstanceRef.current = map;

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [locations]);

  return <div ref={mapRef} className="h-72 md:h-96 rounded-xl overflow-hidden" />;
}

export default function LocationAnalytics({ sessions, exercises }) {
  const [selectedLocation, setSelectedLocation] = useState(null);
  const locationStats = useMemo(() => getLocationStats(sessions), [sessions]);

  const topLocation = locationStats[0] || null;
  const totalLocations = locationStats.length;

  const sessionsPerLocation = useMemo(() => {
    return locationStats.map(l => ({
      name: l.name.length > 20 ? l.name.substring(0, 20) + '...' : l.name,
      fullName: l.name,
      sessions: l.sessions,
      volume: l.totalVolume,
    }));
  }, [locationStats]);

  const selectedLocationData = useMemo(() => {
    if (!selectedLocation) return null;
    return locationStats.find(l => l.name === selectedLocation);
  }, [selectedLocation, locationStats]);

  const filteredSessions = useMemo(() => {
    if (!selectedLocation) return sessions;
    return sessions.filter(s => s.location?.name === selectedLocation);
  }, [sessions, selectedLocation]);

  const locationComparison = useMemo(() => {
    if (locationStats.length < 2) return null;
    return locationStats.slice(0, 5).map(loc => ({
      name: loc.name.length > 15 ? loc.name.substring(0, 15) + '...' : loc.name,
      fullName: loc.name,
      avgVolume: loc.sessions > 0 ? Math.round(loc.totalVolume / loc.sessions) : 0,
      sessions: loc.sessions,
    }));
  }, [locationStats]);

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h2 className="text-2xl md:text-3xl font-bold text-text flex items-center gap-2">
          <MapPin className="w-7 h-7 text-primary-400" />
          Location Analytics
        </h2>
        <p className="text-text-secondary text-sm mt-1">See where you train and compare performance across locations</p>
      </div>

      {locationStats.length === 0 ? (
        <div className="bg-surface-card border border-border rounded-2xl p-8 text-center">
          <MapPin className="w-12 h-12 text-text-muted mx-auto mb-3" />
          <h3 className="text-lg font-semibold text-text mb-1">No location data yet</h3>
          <p className="text-sm text-text-muted">
            Enable location capture when logging workouts to see location analytics
          </p>
        </div>
      ) : (
        <>
          {/* Quick stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="bg-surface-card border border-border rounded-2xl p-4">
              <p className="text-xs text-text-muted mb-1">Total Locations</p>
              <p className="text-2xl font-bold text-primary-400">{totalLocations}</p>
            </div>
            <div className="bg-surface-card border border-border rounded-2xl p-4">
              <p className="text-xs text-text-muted mb-1">Most Frequent</p>
              <p className="text-sm font-bold text-text truncate">{topLocation?.name || '—'}</p>
              <p className="text-xs text-text-muted">{topLocation?.sessions || 0} sessions</p>
            </div>
            <div className="bg-surface-card border border-border rounded-2xl p-4">
              <p className="text-xs text-text-muted mb-1">Total Time</p>
              <p className="text-2xl font-bold text-success-400">
                {formatDuration(locationStats.reduce((sum, l) => sum + l.totalDuration, 0))}
              </p>
            </div>
            <div className="bg-surface-card border border-border rounded-2xl p-4">
              <p className="text-xs text-text-muted mb-1">Total Volume</p>
              <p className="text-2xl font-bold text-gold-400">
                {locationStats.reduce((sum, l) => sum + l.totalVolume, 0).toLocaleString()}
              </p>
              <p className="text-xs text-text-muted">lbs</p>
            </div>
          </div>

          {/* Map */}
          <div className="bg-surface-card border border-border rounded-2xl p-4 md:p-5">
            <h3 className="text-base font-bold text-text mb-3 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-primary-400" />
              Workout Locations
            </h3>
            <LocationMap locations={locationStats} />
          </div>

          {/* Sessions per location chart */}
          <div className="bg-surface-card border border-border rounded-2xl p-4 md:p-5">
            <h3 className="text-base font-bold text-text mb-4 flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-primary-400" />
              Sessions per Location
            </h3>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={sessionsPerLocation} layout="vertical">
                  <XAxis type="number" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis type="category" dataKey="name" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} width={120} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="sessions" name="Sessions" fill="#3b82f6" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Performance comparison */}
          {locationComparison && locationComparison.length >= 2 && (
            <div className="bg-surface-card border border-border rounded-2xl p-4 md:p-5">
              <h3 className="text-base font-bold text-text mb-4 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-success-400" />
                Performance Comparison by Location
              </h3>
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={locationComparison}>
                    <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 10 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="avgVolume" name="Avg Volume/Session (lbs)" fill="#22c55e" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* Location details */}
          <div className="bg-surface-card border border-border rounded-2xl p-4 md:p-5">
            <h3 className="text-base font-bold text-text mb-4 flex items-center gap-2">
              <Filter className="w-4 h-4 text-text-muted" />
              Location Details
            </h3>
            <div className="flex gap-2 flex-wrap mb-4">
              <button
                onClick={() => setSelectedLocation(null)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  !selectedLocation ? 'bg-primary-500/20 text-primary-400' : 'bg-surface-hover text-text-muted'
                }`}
              >
                All Locations
              </button>
              {locationStats.map(loc => (
                <button
                  key={loc.name}
                  onClick={() => setSelectedLocation(selectedLocation === loc.name ? null : loc.name)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    selectedLocation === loc.name ? 'bg-primary-500/20 text-primary-400' : 'bg-surface-hover text-text-muted'
                  }`}
                >
                  {loc.name} ({loc.sessions})
                </button>
              ))}
            </div>

            {selectedLocationData && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
                <div className="bg-surface-hover/50 rounded-xl p-3 text-center">
                  <Dumbbell className="w-4 h-4 text-primary-400 mx-auto mb-1" />
                  <p className="text-lg font-bold text-text">{selectedLocationData.sessions}</p>
                  <p className="text-[10px] text-text-muted">Sessions</p>
                </div>
                <div className="bg-surface-hover/50 rounded-xl p-3 text-center">
                  <Clock className="w-4 h-4 text-success-400 mx-auto mb-1" />
                  <p className="text-lg font-bold text-text">{formatDuration(selectedLocationData.totalDuration)}</p>
                  <p className="text-[10px] text-text-muted">Total Time</p>
                </div>
                <div className="bg-surface-hover/50 rounded-xl p-3 text-center">
                  <TrendingUp className="w-4 h-4 text-gold-400 mx-auto mb-1" />
                  <p className="text-lg font-bold text-text">{selectedLocationData.totalVolume.toLocaleString()}</p>
                  <p className="text-[10px] text-text-muted">Total Volume (lbs)</p>
                </div>
                <div className="bg-surface-hover/50 rounded-xl p-3 text-center">
                  <BarChart3 className="w-4 h-4 text-primary-400 mx-auto mb-1" />
                  <p className="text-lg font-bold text-text">
                    {selectedLocationData.sessions > 0 ? Math.round(selectedLocationData.totalVolume / selectedLocationData.sessions).toLocaleString() : 0}
                  </p>
                  <p className="text-[10px] text-text-muted">Avg Vol/Session</p>
                </div>
              </div>
            )}

            {/* Filtered session list */}
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {filteredSessions.slice().reverse().slice(0, 20).map(session => (
                <div key={session.id} className="bg-surface-hover/50 rounded-lg p-3 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium text-text-secondary">
                      {format(parseISO(session.date), 'MMM d, yyyy · h:mm a')}
                    </p>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {session.exercises?.map((e, i) => (
                        <span key={i} className="text-[10px] bg-surface-card px-1.5 py-0.5 rounded-full text-text-muted">
                          {e.exerciseName}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="text-right">
                    {session.location && (
                      <p className="text-[10px] text-text-muted flex items-center gap-1">
                        <MapPin className="w-3 h-3" /> {session.location.name}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
