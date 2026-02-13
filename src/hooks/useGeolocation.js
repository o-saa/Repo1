import { useState, useCallback } from 'react';

export function useGeolocation() {
  const [location, setLocation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const getLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser');
      return Promise.resolve(null);
    }

    setLoading(true);
    setError(null);

    return new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const coords = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          };
          let name = `${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)}`;
          try {
            const resp = await fetch(
              `https://nominatim.openstreetmap.org/reverse?lat=${coords.lat}&lon=${coords.lng}&format=json`,
              { headers: { 'Accept-Language': 'en' } }
            );
            if (resp.ok) {
              const data = await resp.json();
              const parts = [];
              if (data.address?.leisure) parts.push(data.address.leisure);
              else if (data.address?.building) parts.push(data.address.building);
              else if (data.address?.amenity) parts.push(data.address.amenity);
              if (data.address?.suburb) parts.push(data.address.suburb);
              else if (data.address?.neighbourhood) parts.push(data.address.neighbourhood);
              if (data.address?.city || data.address?.town) parts.push(data.address.city || data.address.town);
              if (parts.length > 0) name = parts.join(', ');
            }
          } catch {
            // Use coordinate-based name as fallback
          }
          const loc = { ...coords, name };
          setLocation(loc);
          setLoading(false);
          resolve(loc);
        },
        (err) => {
          setError(err.message);
          setLoading(false);
          resolve(null);
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 300000 }
      );
    });
  }, []);

  return { location, loading, error, getLocation };
}
