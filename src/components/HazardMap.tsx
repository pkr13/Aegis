'use client';

import { useEffect, useRef } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { HazardEvent, HazardType } from '@/lib/types';

interface HazardMapProps {
  hazards: HazardEvent[];
  selectedEvent: HazardEvent | null;
  onSelectEvent: (event: HazardEvent) => void;
}

const typeIcons: Record<HazardType, string> = {
  earthquake: '🌍',
  wildfire: '🔥',
  storm: '🌀',
  volcano: '🌋',
  flood: '🌊',
  other: '⚠️',
};

const severityColors: Record<string, string> = {
  critical: '#ef4444',
  high: '#f97316',
  moderate: '#eab308',
  low: '#22c55e',
  info: '#3b82f6',
};

export function HazardMap({ hazards, selectedEvent, onSelectEvent }: HazardMapProps) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const markersRef = useRef<mapboxgl.Marker[]>([]);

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

    return () => {
      map.remove();
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    // Remove existing markers
    markersRef.current.forEach((marker) => marker.remove());
    markersRef.current = [];

    // Add new markers
    hazards.forEach((hazard) => {
      const color = severityColors[hazard.severity];
      const icon = typeIcons[hazard.type] || '⚠️';
      const isSelected = selectedEvent?.id === hazard.id;

      // Create custom marker element
      const el = document.createElement('div');
      el.className = 'marker';
      el.style.cssText = `
        width: ${isSelected ? '32px' : '24px'};
        height: ${isSelected ? '32px' : '24px'};
        background: ${color};
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: ${isSelected ? '16px' : '12px'};
        cursor: pointer;
        border: 2px solid rgba(255, 255, 255, 0.3);
        box-shadow: 0 0 ${hazard.severity === 'critical' ? '20px' : '10px'} ${color}40;
        transition: all 0.2s ease;
        ${hazard.severity === 'critical' ? 'animation: pulse-critical 2s ease-in-out infinite;' : ''}
      `;

      el.innerHTML = icon;

      // Click handler
      el.addEventListener('click', () => {
        onSelectEvent(hazard);
        map.flyTo({
          center: hazard.coordinates,
          zoom: 6,
          duration: 1500,
        });
      });

      // Hover popup
      const popup = new mapboxgl.Popup({
        closeButton: false,
        closeOnClick: false,
        offset: 15,
      }).setHTML(`
        <div style="
          background: var(--bg-surface);
          color: var(--text-primary);
          padding: 8px 12px;
          border-radius: 4px;
          font-size: 12px;
          border: 1px solid var(--border-subtle);
        ">
          <div style="font-weight: 600; margin-bottom: 4px;">${hazard.title}</div>
          <div style="color: var(--text-secondary);">${hazard.severity.toUpperCase()}</div>
          ${hazard.magnitude ? `<div style="color: var(--text-muted); font-family: monospace;">Mag ${hazard.magnitude.toFixed(1)}</div>` : ''}
        </div>
      `);

      el.addEventListener('mouseenter', () => popup.addTo(map));
      el.addEventListener('mouseleave', () => popup.remove());

      const marker = new mapboxgl.Marker(el)
        .setLngLat(hazard.coordinates)
        .addTo(map);

      markersRef.current.push(marker);
    });
  }, [hazards, selectedEvent, onSelectEvent]);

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
    <div className="flex-1 h-full" style={{ background: 'var(--bg-primary)' }}>
      <div ref={mapContainer} className="w-full h-full" />
    </div>
  );
}
