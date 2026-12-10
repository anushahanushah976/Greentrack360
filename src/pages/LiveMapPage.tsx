import React, { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import { Droplets, Layers, Thermometer, ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { WorkspaceShell } from '../components/WorkspaceShell';
import { HealthLabel } from '../components/HealthLabel';
import type { HealthStatus } from '../types/greentrack';

export function LiveMapPage() {
  const { trees, sites, theme, openTreeProfile, irrigateTree, t } = useApp();
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);

  const [healthFilter, setHealthFilter] = useState<'all' | HealthStatus>('all');
  const [selectedSiteFilter, setSelectedSiteFilter] = useState<string>('all');
  const [showNdviLayer, setShowNdviLayer] = useState<boolean>(true);
  const [focusedTreeId, setFocusedTreeId] = useState<string>(trees[0]?.id ?? '');

  const filteredTrees = useMemo(() => {
    return trees.filter((tr) => {
      if (healthFilter !== 'all' && tr.healthStatus !== healthFilter) return false;
      if (selectedSiteFilter !== 'all' && tr.siteId !== selectedSiteFilter) return false;
      return true;
    });
  }, [trees, healthFilter, selectedSiteFilter]);

  const focusedTree =
    trees.find((tr) => tr.id === focusedTreeId) ?? filteredTrees[0] ?? trees[0];

  // Mount Leaflet map once
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [16.5, 62.0],
      zoom: 3,
      scrollWheelZoom: true,
    });

    const layerGroup = L.layerGroup().addTo(map);
    mapInstanceRef.current = map;
    layerGroupRef.current = layerGroup;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
      layerGroupRef.current = null;
    };
  }, []);

  // Sync tile layer with Light / Dark mode
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    map.eachLayer((layer) => {
      if (layer instanceof L.TileLayer) {
        map.removeLayer(layer);
      }
    });

    const tileUrl =
      theme === 'dark'
        ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
        : 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png';

    L.tileLayer(tileUrl, {
      attribution: '&copy; OpenStreetMap contributors &copy; CARTO',
      maxZoom: 18,
    }).addTo(map);
  }, [theme]);

  // Render site clusters, NDVI circles, and color-coded tree markers
  useEffect(() => {
    const map = mapInstanceRef.current;
    const group = layerGroupRef.current;
    if (!map || !group) return;

    group.clearLayers();

    // Optional NDVI simulated canopy density overlays per site
    if (showNdviLayer) {
      sites.forEach((site) => {
        if (selectedSiteFilter !== 'all' && site.id !== selectedSiteFilter) return;
        const latestNdvi = site.ndviTimeline[site.ndviTimeline.length - 1];
        L.circle([site.lat, site.lng], {
          radius: 1800,
          color: '#1B5E20',
          weight: 1.5,
          fillColor: '#65A30D',
          fillOpacity: Math.min(0.45, latestNdvi.ndvi * 0.45),
        })
          .bindPopup(
            `<div style="font-size:12px;"><strong>${site.name}</strong><br/>NDVI Index: ${latestNdvi.ndvi} · Canopy: ${latestNdvi.canopyCoverPct}%<br/>Cluster: ${site.totalTrees.toLocaleString()} trees</div>`
          )
          .addTo(group);
      });
    }

    // Individual monitored tree digital twin markers
    filteredTrees.forEach((tree) => {
      const color =
        tree.healthStatus === 'healthy'
          ? '#16A34A'
          : tree.healthStatus === 'needs_care'
          ? '#D97706'
          : '#DC2626';

      const marker = L.circleMarker([tree.lat, tree.lng], {
        radius: 9,
        color: '#FFFFFF',
        weight: 2,
        fillColor: color,
        fillOpacity: 0.95,
      });

      marker.on('click', () => {
        setFocusedTreeId(tree.id);
      });

      marker.bindTooltip(`${tree.speciesName} (${tree.tagCode}) · ${tree.healthScore}/100`, {
        direction: 'top',
      });

      marker.addTo(group);
    });
  }, [filteredTrees, sites, selectedSiteFilter, showNdviLayer]);

  const handleJumpToSite = (siteId: string) => {
    setSelectedSiteFilter(siteId);
    const map = mapInstanceRef.current;
    if (!map) return;
    if (siteId === 'all') {
      map.setView([16.5, 62.0], 3, { animate: true });
      return;
    }
    const site = sites.find((s) => s.id === siteId);
    if (site) {
      map.setView([site.lat, site.lng], 13, { animate: true });
    }
  };

  return (
    <WorkspaceShell title={t('mapTitle')} breadcrumb="GreenTrack 360 / Live GIS Map">
      {/* Map Filter & Site Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#EEF2EB] dark:bg-[#18251C]">
          {(
            [
              { id: 'all', label: `All (${trees.length})` },
              { id: 'healthy', label: 'Healthy' },
              { id: 'needs_care', label: 'Needs Care' },
              { id: 'at_risk', label: 'At Risk' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setHealthFilter(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                healthFilter === tab.id
                  ? 'bg-white dark:bg-[#121C15] text-[#141F16] dark:text-[#F2F6F3] shadow-sm'
                  : 'text-[#546557] dark:text-[#9CB0A1]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter plantation corridor"
            value={selectedSiteFilter}
            onChange={(e) => handleJumpToSite(e.target.value)}
            className="px-3 py-2 rounded-lg border border-[#D4DDD0] dark:border-[#2B3F31] bg-[#FFFFFF] dark:bg-[#121C15] text-xs font-medium text-[#141F16] dark:text-[#F2F6F3]"
          >
            <option value="all">All Global Corridors</option>
            {sites.map((site) => (
              <option key={site.id} value={site.id}>
                {site.name} ({site.totalTrees.toLocaleString()} trees)
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setShowNdviLayer((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-semibold cursor-pointer ${
              showNdviLayer
                ? 'border-[#1B5E20] bg-[#1B5E20]/10 text-[#1B5E20] dark:border-[#84CC16] dark:bg-[#84CC16]/15 dark:text-[#A3E635]'
                : 'border-[#E2E7DD] dark:border-[#243529] bg-[#FFFFFF] dark:bg-[#121C15] text-[#546557] dark:text-[#9CB0A1]'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>NDVI Canopy Layer</span>
          </button>
        </div>
      </div>

      {/* Map Viewport + Selected Tree Detail Drawer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 rounded-2xl border border-[#E2E7DD] dark:border-[#243529] overflow-hidden bg-[#FFFFFF] dark:bg-[#121C15]">
          <div ref={mapContainerRef} className="w-full h-[460px]" aria-label="Interactive tree plantation map" />
          <div className="px-4 py-3 border-t border-[#E2E7DD] dark:border-[#243529] flex flex-wrap items-center justify-between gap-3 text-xs text-[#5A6B5D] dark:text-[#9CB0A1]">
            <div className="flex flex-wrap items-center gap-4">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#16A34A]" aria-hidden="true" /> Healthy
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#D97706]" aria-hidden="true" /> Needs Care
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#DC2626]" aria-hidden="true" /> At Risk
              </span>
            </div>
            <span>Select a corridor above to zoom into field clusters</span>
          </div>
        </div>

        {/* Inspection Panel */}
        <div className="lg:col-span-4 rounded-2xl border border-[#E2E7DD] dark:border-[#243529] bg-[#FFFFFF] dark:bg-[#121C15] p-6 flex flex-col justify-between space-y-5">
          {focusedTree ? (
            <>
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-mono text-[#5A6B5D] dark:text-[#9CB0A1]">{focusedTree.id}</p>
                    <h2 className="font-display text-xl font-bold text-[#141F16] dark:text-[#F2F6F3] mt-0.5">
                      {focusedTree.speciesName}
                    </h2>
                    <p className="text-xs italic text-[#5A6B5D] dark:text-[#9CB0A1]">
                      {focusedTree.scientificName}
                    </p>
                  </div>
                  <HealthLabel status={focusedTree.healthStatus} score={focusedTree.healthScore} />
                </div>

                <div className="pt-4 border-t border-[#E2E7DD] dark:border-[#243529] grid grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-[#F7F8F5] dark:bg-[#18251C]">
                    <span className="text-[#5A6B5D] dark:text-[#9CB0A1] flex items-center gap-1">
                      <Droplets className="w-3.5 h-3.5" /> Soil Moisture
                    </span>
                    <span className="mt-1 block font-mono text-base font-bold tabular-nums text-[#141F16] dark:text-[#F2F6F3]">
                      {focusedTree.iot.soilMoisturePct}%
                    </span>
                  </div>
                  <div className="p-3 rounded-xl bg-[#F7F8F5] dark:bg-[#18251C]">
                    <span className="text-[#5A6B5D] dark:text-[#9CB0A1] flex items-center gap-1">
                      <Thermometer className="w-3.5 h-3.5" /> Soil Temp
                    </span>
                    <span className="mt-1 block font-mono text-base font-bold tabular-nums text-[#141F16] dark:text-[#F2F6F3]">
                      {focusedTree.iot.soilTempC}°C
                    </span>
                  </div>
                </div>

                <div className="space-y-1.5 text-xs text-[#4B5B4E] dark:text-[#B0C1B4]">
                  <div className="flex justify-between">
                    <span>Site</span>
                    <span className="font-medium text-[#141F16] dark:text-[#F2F6F3]">{focusedTree.siteName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>GPS Coordinates</span>
                    <span className="font-mono tabular-nums">
                      {focusedTree.lat.toFixed(4)}, {focusedTree.lng.toFixed(4)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>CO₂ Absorbed</span>
                    <span className="font-mono font-semibold tabular-nums text-[#1B5E20] dark:text-[#A3E635]">
                      {focusedTree.co2AbsorbedKg} kg
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-2.5 pt-4 border-t border-[#E2E7DD] dark:border-[#243529]">
                {focusedTree.iot.soilMoisturePct < 32 && (
                  <button
                    type="button"
                    onClick={() => irrigateTree(focusedTree.id)}
                    className="w-full py-2.5 px-4 rounded-xl bg-[#D97706] hover:bg-[#B45309] text-white text-xs font-semibold cursor-pointer"
                  >
                    Dispatch Irrigation Crew (Low Moisture)
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => openTreeProfile(focusedTree.id)}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#1B5E20] hover:bg-[#144718] text-white dark:bg-[#84CC16] dark:text-[#0B120D] text-xs font-semibold cursor-pointer"
                >
                  <span>Open Tree Digital Twin</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </>
          ) : (
            <p className="text-sm text-[#5A6B5D]">No trees match the current filter.</p>
          )}
        </div>
      </div>

      {/* Quick Corridor Jump Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {sites.map((site) => (
          <button
            key={site.id}
            type="button"
            onClick={() => handleJumpToSite(site.id)}
            className={`text-left rounded-2xl border p-4 transition-colors cursor-pointer ${
              selectedSiteFilter === site.id
                ? 'border-[#1B5E20] dark:border-[#84CC16] bg-[#1B5E20]/5 dark:bg-[#84CC16]/10'
                : 'border-[#E2E7DD] dark:border-[#243529] bg-[#FFFFFF] dark:bg-[#121C15] hover:bg-[#F7F8F5] dark:hover:bg-[#18251C]'
            }`}
          >
            <p className="text-xs text-[#5A6B5D] dark:text-[#9CB0A1]">{site.region}</p>
            <p className="font-display font-bold text-sm text-[#141F16] dark:text-[#F2F6F3] mt-0.5 truncate">
              {site.name}
            </p>
            <p className="mt-2 font-mono text-xs tabular-nums text-[#1B5E20] dark:text-[#A3E635]">
              {site.totalTrees.toLocaleString()} trees · Biodiversity {site.biodiversityIndex}/10
            </p>
          </button>
        ))}
      </div>
    </WorkspaceShell>
  );
}
