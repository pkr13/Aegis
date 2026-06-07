import { HazardEvent, SeverityLevel, HazardType } from './types';

interface USGSFeature {
  id: string;
  geometry: {
    coordinates: [number, number, number?];
  };
  properties: {
    mag: number;
    place?: string;
    time: number | string;
    url?: string;
  };
}

interface EONETEvent {
  id: string;
  title?: string;
  categories?: { id?: string }[];
  geometry?: {
    coordinates: unknown;
    magnitudeValue?: number;
    date?: string;
  }[];
  link?: string;
  description?: string;
}

interface NWSFeature {
  properties: {
    id?: string;
    severity?: string;
    event?: string;
    areaDesc?: string;
    onset?: string;
    description?: string;
    headline?: string;
  };
  geometry?: {
    type?: string;
    coordinates?: unknown;
  } | null;
}

function isLngLat(value: unknown): value is [number, number] {
  return Array.isArray(value) &&
    typeof value[0] === 'number' &&
    typeof value[1] === 'number';
}

function isLinearRing(value: unknown): value is [number, number][] {
  return Array.isArray(value) && value.every(isLngLat);
}

// Helper to determine severity from magnitude
function getSeverityFromMagnitude(mag: number, type: HazardType): SeverityLevel {
  if (type === 'earthquake') {
    if (mag >= 7) return 'critical';
    if (mag >= 5) return 'high';
    if (mag >= 4) return 'moderate';
    return 'low';
  }
  return 'info';
}

// Helper to determine severity from wildfire acres
function getSeverityFromWildfire(acres: number): SeverityLevel {
  if (acres >= 10000) return 'critical';
  if (acres >= 5000) return 'high';
  if (acres >= 1000) return 'moderate';
  return 'low';
}

// Helper to determine severity from storm wind speed (knots)
function getSeverityFromStorm(knots: number): SeverityLevel {
  if (knots >= 100) return 'critical';
  if (knots >= 64) return 'high';
  if (knots >= 34) return 'moderate';
  return 'low';
}

// Fetch USGS Earthquakes
async function fetchUSGSEarthquakes(): Promise<HazardEvent[]> {
  try {
    const response = await fetch(
      'https://earthquake.usgs.gov/fdsnws/event/1/query?format=geojson&limit=50&minmagnitude=2.5&orderby=time',
      { cache: 'no-store' }
    );
    const data = await response.json() as { features: USGSFeature[] };
    if (!Array.isArray(data.features)) return [];
    
    return data.features.map((feature) => {
      const coords = feature.geometry.coordinates as [number, number, number]; // [lng, lat, depth]
      const mag = feature.properties.mag;
      const severity = getSeverityFromMagnitude(mag, 'earthquake');
      
      return {
        id: `usgs-${feature.id}`,
        title: `M${mag.toFixed(1)} Earthquake`,
        type: 'earthquake' as HazardType,
        severity,
        coordinates: [coords[0], coords[1]],
        magnitude: mag,
        magnitudeUnit: 'Mw',
        location: feature.properties.place || 'Unknown location',
        timestamp: new Date(feature.properties.time).toISOString(),
        source: 'usgs',
        sourceUrl: feature.properties.url,
        details: `Depth: ${coords[2]?.toFixed(1) || 'Unknown'} km`,
      };
    });
  } catch (error) {
    console.error('Error fetching USGS earthquakes:', error);
    return [];
  }
}

// Fetch NASA EONET events
async function fetchEONETEvents(): Promise<HazardEvent[]> {
  try {
    const response = await fetch(
      'https://eonet.gsfc.nasa.gov/api/v3/events?status=open&limit=50',
      { cache: 'no-store' }
    );
    const data = await response.json() as { events?: EONETEvent[] };
    if (!Array.isArray(data.events)) return [];
    
    const events: HazardEvent[] = [];
    
    for (const event of data.events) {
      if (!event.categories || event.categories.length === 0) continue;
      
      const categoryId = event.categories[0].id;
      let type: HazardType = 'other';
      
      // Map category IDs to hazard types
      if (categoryId === 'wildfires') type = 'wildfire';
      else if (categoryId === 'severeStorms') type = 'storm';
      else if (categoryId === 'volcanoes') type = 'volcano';
      else if (categoryId === 'floods') type = 'flood';
      
      // Get the most recent geometry
      if (!Array.isArray(event.geometry) || event.geometry.length === 0) continue;
      const latestGeometry = event.geometry[event.geometry.length - 1];
      const coords = latestGeometry.coordinates; // [lng, lat]
      if (!isLngLat(coords)) continue;
      
      // Determine severity based on type and magnitude value if available
      let severity: SeverityLevel = 'info';
      let magnitude: number | undefined;
      let magnitudeUnit: string | undefined;
      
      if (type === 'wildfire' && latestGeometry.magnitudeValue !== undefined) {
        magnitude = latestGeometry.magnitudeValue;
        magnitudeUnit = 'acres';
        severity = getSeverityFromWildfire(magnitude);
      } else if (type === 'storm' && latestGeometry.magnitudeValue !== undefined) {
        magnitude = latestGeometry.magnitudeValue;
        magnitudeUnit = 'knots';
        severity = getSeverityFromStorm(magnitude);
      } else if (type === 'volcano') {
        severity = 'high'; // Volcanoes are inherently high severity
      }
      
      events.push({
        id: `eonet-${event.id}`,
        title: event.title || `${type.charAt(0).toUpperCase() + type.slice(1)} Event`,
        type,
        severity,
        coordinates: [coords[0], coords[1]],
        magnitude,
        magnitudeUnit,
        location: isLngLat(event.geometry[0]?.coordinates) ?
          `${coords[1].toFixed(4)}°N, ${coords[0].toFixed(4)}°W` : 'Unknown location',
        timestamp: latestGeometry.date || new Date().toISOString(),
        source: 'eonet',
        sourceUrl: event.link,
        details: event.description,
      });
    }
    
    return events;
  } catch (error) {
    console.error('Error fetching EONET events:', error);
    return [];
  }
}

// Fetch NWS Alerts
async function fetchNWSAlerts(): Promise<HazardEvent[]> {
  try {
    const response = await fetch(
      'https://api.weather.gov/alerts/active?status=actual&severity=extreme,severe',
      {
        cache: 'no-store',
        headers: {
          'User-Agent': '(AEGIS, hackathon@example.com)',
        },
      }
    );
    const data = await response.json() as { features?: NWSFeature[] };
    if (!Array.isArray(data.features)) return [];
    
    const events: HazardEvent[] = [];
    
    for (const feature of data.features) {
      const props = feature.properties;
      let severity: SeverityLevel = 'high';
      
      if (props.severity === 'Extreme') severity = 'critical';
      else if (props.severity === 'Severe') severity = 'high';
      
      // Try to extract coordinates from geometry
      let coords: [number, number] | null = null;
      
      if (feature.geometry && feature.geometry.coordinates) {
        // For polygon, calculate centroid
        const geom = feature.geometry;
        if (geom.type === 'Polygon') {
          const coordsArray = Array.isArray(geom.coordinates) ? geom.coordinates[0] : null;
          if (!isLinearRing(coordsArray)) continue;
          let sumLng = 0, sumLat = 0;
          for (const c of coordsArray) {
            sumLng += c[0];
            sumLat += c[1];
          }
          coords = [sumLng / coordsArray.length, sumLat / coordsArray.length];
        } else if (geom.type === 'Point' && isLngLat(geom.coordinates)) {
          coords = geom.coordinates;
        }
      }
      
      // If no geometry, try to parse from areaDesc (this is a simple heuristic)
      if (!coords && props.areaDesc) {
        // Skip if we can't get coordinates
        continue;
      }
      
      if (!coords) continue;
      
      events.push({
        id: `nws-${props.id}`,
        title: props.event || 'Severe Weather Alert',
        type: 'storm' as HazardType, // Most NWS alerts are weather-related
        severity,
        coordinates: coords,
        location: props.areaDesc || 'Unknown location',
        timestamp: props.onset || new Date().toISOString(),
        source: 'nws',
        sourceUrl: props.id ? `https://api.weather.gov/alerts/${props.id}` : undefined,
        details: props.description || props.headline || '',
      });
    }
    
    return events;
  } catch (error) {
    console.error('Error fetching NWS alerts:', error);
    return [];
  }
}

// Deduplicate events
function deduplicateEvents(events: HazardEvent[]): HazardEvent[] {
  const unique: HazardEvent[] = [];
  const seen = new Set<string>();
  
  for (const event of events) {
    const key = `${event.type}-${event.coordinates[0].toFixed(2)}-${event.coordinates[1].toFixed(2)}`;
    
    if (seen.has(key)) continue;
    seen.add(key);
    unique.push(event);
  }
  
  return unique;
}

// Sort events by severity (critical first) then timestamp (newest first)
function sortEvents(events: HazardEvent[]): HazardEvent[] {
  const severityOrder: Record<SeverityLevel, number> = {
    critical: 0,
    high: 1,
    moderate: 2,
    low: 3,
    info: 4,
  };
  
  return events.sort((a, b) => {
    const severityDiff = severityOrder[a.severity] - severityOrder[b.severity];
    if (severityDiff !== 0) return severityDiff;
    
    // Sort by timestamp (newest first)
    return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
  });
}

// Main function to fetch all hazards
export async function fetchAllHazards(): Promise<HazardEvent[]> {
  const results = await Promise.allSettled([
    fetchUSGSEarthquakes(),
    fetchEONETEvents(),
    fetchNWSAlerts(),
  ]);
  
  const allEvents: HazardEvent[] = [];
  
  for (const result of results) {
    if (result.status === 'fulfilled') {
      allEvents.push(...result.value);
    }
  }
  
  const deduplicated = deduplicateEvents(allEvents);
  const sorted = sortEvents(deduplicated);
  
  return sorted;
}
