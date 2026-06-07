'use client';

import { useEffect, useRef } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { HazardEvent } from '@/lib/types';

interface HazardMapProps {
  hazards: HazardEvent[];
  selectedEvent: HazardEvent | null;
  onSelectEvent: (event: HazardEvent) => void;
}

function createHazardFeatureCollection(hazards: HazardEvent[]) {
  return {
    type: 'FeatureCollection' as const,
    features: hazards.map((hazard) => ({
      type: 'Feature' as const,
      geometry: {
        type: 'Point' as const,
        coordinates: hazard.coordinates,
      },
      properties: {
        id: hazard.id,
        title: hazard.title,
        severity: hazard.severity,
        magnitude: hazard.magnitude ?? 2.5,
      },
    })),
  };
}

export function HazardMap({ hazards, selectedEvent, onSelectEvent }: HazardMapProps) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const isMapLoadedRef = useRef(false);
  const hazardsRef = useRef(hazards);
  const onSelectEventRef = useRef(onSelectEvent);

  useEffect(() => {
    onSelectEventRef.current = onSelectEvent;
  }, [onSelectEvent]);

  useEffect(() => {
    if (!mapContainer.current) return;

    mapboxgl.accessToken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN!;

    const map = new mapboxgl.Map({
      container: mapContainer.current,
      style: 'mapbox://styles/mapbox/dark-v11',
      center: [0, 20],
      zoom: 2,
      pitch: 0,
      bearing: 0,
    });

    mapRef.current = map;

    map.on('load', () => {
      isMapLoadedRef.current = true;

      map.addSource('hazards', {
        type: 'geojson',
        data: createHazardFeatureCollection(hazardsRef.current),
      });

      map.addLayer({
        id: 'hazard-circles',
        type: 'circle',
        source: 'hazards',
        paint: {
          'circle-radius': [
            'interpolate',
            ['linear'],
            ['get', 'magnitude'],
            2.5,
            6,
            5,
            12,
            7,
            20,
          ],
          'circle-color': [
            'match',
            ['get', 'severity'],
            'critical',
            '#ef4444',
            'high',
            '#f97316',
            'moderate',
            '#eab308',
            'low',
            '#22c55e',
            '#3b82f6',
          ],
          'circle-opacity': 0.85,
          'circle-stroke-width': 2,
          'circle-stroke-color': 'rgba(255,255,255,0.3)',
        },
      });

      map.on('click', 'hazard-circles', (e) => {
        const hazardId = e.features?.[0]?.properties?.id;
        const hazard = hazardsRef.current.find((event) => event.id === hazardId);
        if (!hazard) return;

        onSelectEventRef.current(hazard);
        map.flyTo({
          center: hazard.coordinates,
          zoom: 6,
          duration: 1500,
        });
      });

      map.on('mouseenter', 'hazard-circles', () => {
        map.getCanvas().style.cursor = 'pointer';
      });

      map.on('mouseleave', 'hazard-circles', () => {
        map.getCanvas().style.cursor = '';
      });
    });

    return () => {
      isMapLoadedRef.current = false;
      map.remove();
    };
  }, []);

  useEffect(() => {
    hazardsRef.current = hazards;

    const map = mapRef.current;
    if (!map || !isMapLoadedRef.current) return;

    const source = map.getSource('hazards') as mapboxgl.GeoJSONSource | undefined;
    source?.setData(createHazardFeatureCollection(hazards));
  }, [hazards]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selectedEvent) return;

    map.flyTo({
      center: selectedEvent.coordinates,
      zoom: 6,
      duration: 1500,
    });
  }, [selectedEvent]);

  return (
    <div className="flex-1 h-full bg-[#030712]">
      <div ref={mapContainer} className="w-full h-full" />
    </div>
  );
}
