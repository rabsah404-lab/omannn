import React, { useEffect, useRef } from 'react';
import L from 'leaflet';

export interface OmanMapMarker {
  id: string;
  title: string;
  subtitle: string;
  category: 'Destination' | 'Attraction' | 'Activity' | 'Accommodation';
  coordinates: [number, number];
  slugOrPath?: string;
  destinationId?: string;
}

interface OmanLeafletMapProps {
  markers: OmanMapMarker[];
  selectedMarkerId?: string | null;
  onSelectMarker?: (marker: OmanMapMarker) => void;
  routeCoordinates?: [number, number][];
  center?: [number, number];
  zoom?: number;
  className?: string;
}

export const OmanLeafletMap: React.FC<OmanLeafletMapProps> = ({
  markers,
  selectedMarkerId,
  onSelectMarker,
  routeCoordinates = [],
  center = [22.9, 57.8],
  zoom = 7,
  className = 'w-full h-[480px] rounded-xl',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center,
      zoom,
      scrollWheelZoom: false,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 18,
    }).addTo(map);

    const group = L.layerGroup().addTo(map);
    mapRef.current = map;
    layerGroupRef.current = group;

    return () => {
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const group = layerGroupRef.current;
    if (!map || !group) return;

    group.clearLayers();

    const getColorForCategory = (cat: OmanMapMarker['category'], isSelected: boolean) => {
      if (isSelected) return '#B8863B';
      switch (cat) {
        case 'Destination':
          return '#0B2538';
        case 'Attraction':
          return '#0F766E';
        case 'Activity':
          return '#1D4ED8';
        case 'Accommodation':
          return '#9A3412';
        default:
          return '#0B2538';
      }
    };

    markers.forEach((m) => {
      const isSelected = m.id === selectedMarkerId;
      const bg = getColorForCategory(m.category, isSelected);
      const size = isSelected ? 34 : 26;

      const icon = L.divIcon({
        className: 'custom-oman-marker',
        html: `<div style="
          width:${size}px;
          height:${size}px;
          border-radius:9999px;
          background:${bg};
          border:3px solid #F9F7F2;
          box-shadow:0 4px 12px rgba(11,37,56,0.35);
          display:flex;
          align-items:center;
          justify-content:center;
          color:#FFFFFF;
          font-size:11px;
          font-weight:700;
          transition:transform 0.2s ease;
        ">${m.category[0]}</div>`,
        iconSize: [size, size],
        iconAnchor: [size / 2, size / 2],
      });

      const markerInstance = L.marker(m.coordinates, { icon }).addTo(group);
      markerInstance.bindPopup(
        `<div style="font-family:'Plus Jakarta Sans',sans-serif;min-width:170px;">
          <div style="font-size:11px;color:#4E5D6C;margin-bottom:2px;">${m.category}</div>
          <div style="font-size:14px;font-weight:600;color:#0B2538;margin-bottom:4px;">${m.title}</div>
          <div style="font-size:12px;color:#4E5D6C;">${m.subtitle}</div>
        </div>`
      );

      markerInstance.on('click', () => {
        if (onSelectMarker) onSelectMarker(m);
      });

      if (isSelected) {
        markerInstance.openPopup();
      }
    });

    if (routeCoordinates.length >= 2) {
      L.polyline(routeCoordinates, {
        color: '#0F766E',
        weight: 3.5,
        dashArray: '8, 8',
        opacity: 0.9,
      }).addTo(group);
    }
  }, [markers, selectedMarkerId, routeCoordinates, onSelectMarker]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (selectedMarkerId) {
      const target = markers.find((m) => m.id === selectedMarkerId);
      if (target) {
        map.setView(target.coordinates, Math.max(map.getZoom(), 9), { animate: true });
      }
    }
  }, [selectedMarkerId, markers]);

  return (
    <div className="relative overflow-hidden border border-[#E2DBD0] bg-[#E8E2D5] rounded-xl">
      <div ref={containerRef} className={className} />
    </div>
  );
};
