import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Check,
  Copy,
  Download,
  Droplets,
  RefreshCw,
  Satellite,
  Sparkles,
  Trees,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { WorkspaceShell } from '../components/WorkspaceShell';
import { HealthLabel } from '../components/HealthLabel';

export function DashboardPage() {
  const {
    t,
    workspaceMode,
    setWorkspaceMode,
    sites,
    trees,
    monthlyImpact,
    corporateDepartments,
    annualFootprintTons,
    userOffsetTons,
    userPlantedCount,
    openTreeProfile,
    setPrefillPlantCount,
    setRoute,
    refreshIoTReadings,
    showToast,
  } = useApp();

  const [loading, setLoading] = useState(true);
  const [selectedSiteId, setSelectedSiteId] = useState(sites[0].id);
  const [ndviYear, setNdviYear] = useState(2026);
  const [copiedHash, setCopiedHash] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => setLoading(false), 240);
    return () => window.clearTimeout(timer);
  }, []);

  const selectedSite = sites.find((s) => s.id === selectedSiteId) ?? sites[0];
  const ndviPoint =
    selectedSite.ndviTimeline.find((p) => p.year === ndviYear) ??
    selectedSite.ndviTimeline[selectedSite.ndviTimeline.length - 1];

  const alertTrees = trees.filter((tr) => tr.healthStatus !== 'healthy' || tr.iot.soilMoisturePct < 32);
  const totalTrackedTrees =
    workspaceMode === 'corporate'
      ? corporateDepartments.reduce((sum, d) => sum + d.treesPlanted, 0) + userPlantedCount
      : trees.length + userPlantedCount;

  const avgSurvival =
    workspaceMode === 'corporate'
      ? 94.8
      : Number((sites.reduce((s, x) => s + x.survivalRate, 0) / sites.length).toFixed(1));

  const displayCo2Tons =
    workspaceMode === 'corporate'
      ? Number(
          (corporateDepartments.reduce((sum, d) => sum + d.co2OffsetTons, 0) + userOffsetTons).toFixed(1)
        )
      : userOffsetTons;

  const neutralPct = Math.min(100, Math.round((userOffsetTons / Math.max(0.5, annualFootprintTons)) * 100));
  const isCarbonNeutral = userOffsetTons >= annualFootprintTons;
  const deficitTons = Math.max(0, annualFootprintTons - userOffsetTons);
  const treesToNeutral = Math.ceil((deficitTons * 1000) / (24.5 * 4));

  // Build deterministic 8x8 satellite greenery grid cells based on NDVI value
  const ndviCells = useMemo(() => {
    const density = ndviPoint.canopyCoverPct / 100;
    return Array.from({ length: 64 }, (_, idx) => {
      const hashVal = ((idx * 37 + ndviYear * 13 + selectedSite.name.length * 7) % 100) / 100;
      const isVegetated = hashVal < density;
      const intensity = isVegetated ? (hashVal < density * 0.65 ? 'dense' : 'moderate') : 'sparse';
      return { id: idx, intensity };
    });
  }, [ndviPoint.canopyCoverPct, ndviYear, selectedSite.name.length]);

  const recentVerifications = useMemo(() => {
    return trees
      .flatMap((tr) =>
        tr.verificationLog.map((entry) => ({
          ...entry,
          treeId: tr.id,
          speciesName: tr.speciesName,
        }))
      )
      .sort((a, b) => b.timestamp.localeCompare(a.timestamp))
      .slice(0, 6);
  }, [trees]);

  const handleCopyHash = (hash: string) => {
    navigator.clipboard?.writeText(hash);
    setCopiedHash(hash);
    showToast('Verification hash copied');
    window.setTimeout(() => setCopiedHash(null), 1800);
  };

  const handleExportEsgCsv = () => {
    const headers = ['Department,Trees Planted,CO2 Offset (tons),Participants,Annual Target (tons)'];
    const rows = corporateDepartments.map(
      (d) => `"${d.department}",${d.treesPlanted},${d.co2OffsetTons},${d.participants},${d.targetTons}`
    );
    const blob = new Blob([[...headers, ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'greentrack360-esg-report.csv';
    link.click();
    URL.revokeObjectURL(url);
    showToast('Corporate ESG CSV downloaded');
  };

  return (
    <WorkspaceShell
      title={workspaceMode === 'corporate' ? 'Corporate ESG & Team Impact' : t('dashboardTitle')}
      breadcrumb={`GreenTrack 360 / ${workspaceMode === 'corporate' ? 'Corporate ESG' : 'Dashboard'}`}
    >
      {/* Mode & Live Sync Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#EEF2EB] dark:bg-[#18251C]">
          <button
            type="button"
            onClick={() => setWorkspaceMode('individual')}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              workspaceMode === 'individual'
                ? 'bg-white dark:bg-[#121C15] text-[#141F16] dark:text-[#F2F6F3] shadow-sm'
                : 'text-[#546557] dark:text-[#9CB0A1]'
            }`}
          >
            {t('modeIndividual')}
          </button>
          <button
            type="button"
            onClick={() => setWorkspaceMode('corporate')}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              workspaceMode === 'corporate'
                ? 'bg-white dark:bg-[#121C15] text-[#141F16] dark:text-[#F2F6F3] shadow-sm'
                : 'text-[#546557] dark:text-[#9CB0A1]'
            }`}
          >
            {t('modeCorporate')}
          </button>
        </div>

        <div className="flex items-center gap-2">
          {workspaceMode === 'corporate' && (
            <button
              type="button"
              onClick={handleExportEsgCsv}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1B5E20] hover:bg-[#144718] text-white dark:bg-[#84CC16] dark:text-[#0B120D] text-xs font-semibold cursor-pointer min-h-[38px]"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export ESG CSV</span>
            </button>
          )}
          <button
            type="button"
            onClick={refreshIoTReadings}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E2E7DD] dark:border-[#243529] bg-[#FFFFFF] dark:bg-[#121C15] text-xs font-medium text-[#3B4A3E] dark:text-[#D1DFD4] hover:bg-[#F1F4EE] dark:hover:bg-[#18251C] cursor-pointer min-h-[38px]"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Sync IoT Sensors</span>
          </button>
        </div>
      </div>

      {/* KPI Row with Skeleton State */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-28 rounded-2xl border border-[#E2E7DD] dark:border-[#243529] bg-[#FFFFFF] dark:bg-[#121C15] p-5 animate-pulse"
            >
              <div className="h-3 w-24 bg-[#E2E7DD] dark:bg-[#243529] rounded mb-4" />
              <div className="h-7 w-28 bg-[#E2E7DD] dark:bg-[#243529] rounded" />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <div className="rounded-2xl border border-[#E2E7DD] dark:border-[#243529] bg-[#FFFFFF] dark:bg-[#121C15] p-5">
            <p className="text-xs font-medium text-[#5A6B5D] dark:text-[#9CB0A1]">{t('totalTreesLabel')}</p>
            <p className="mt-2 font-display text-2xl sm:text-3xl font-bold tabular-nums text-[#141F16] dark:text-[#F2F6F3]">
              {totalTrackedTrees.toLocaleString()}
            </p>
            <p className="mt-1 text-xs text-[#15803D] dark:text-[#4ADE80]">
              +{userPlantedCount} planted this cycle
            </p>
          </div>

          <div className="rounded-2xl border border-[#E2E7DD] dark:border-[#243529] bg-[#FFFFFF] dark:bg-[#121C15] p-5">
            <p className="text-xs font-medium text-[#5A6B5D] dark:text-[#9CB0A1]">{t('survivalRateLabel')}</p>
            <p className="mt-2 font-display text-2xl sm:text-3xl font-bold tabular-nums text-[#141F16] dark:text-[#F2F6F3]">
              {avgSurvival}%
            </p>
            <p className="mt-1 text-xs text-[#5A6B5D] dark:text-[#9CB0A1]">Verified across 4 corridors</p>
          </div>

          <div className="rounded-2xl border border-[#E2E7DD] dark:border-[#243529] bg-[#FFFFFF] dark:bg-[#121C15] p-5">
            <p className="text-xs font-medium text-[#5A6B5D] dark:text-[#9CB0A1]">{t('co2OffsetLabel')}</p>
            <p className="mt-2 font-display text-2xl sm:text-3xl font-bold tabular-nums text-[#1B5E20] dark:text-[#A3E635]">
              {displayCo2Tons.toLocaleString()} t
            </p>
            <p className="mt-1 text-xs font-mono tabular-nums text-[#5A6B5D] dark:text-[#9CB0A1]">
              {(displayCo2Tons * 1000).toLocaleString()} kg CO₂e
            </p>
          </div>

          <div className="rounded-2xl border border-[#E2E7DD] dark:border-[#243529] bg-[#FFFFFF] dark:bg-[#121C15] p-5">
            <p className="text-xs font-medium text-[#5A6B5D] dark:text-[#9CB0A1]">{t('iotAlertsLabel')}</p>
            <p className="mt-2 font-display text-2xl sm:text-3xl font-bold tabular-nums text-[#B45309] dark:text-[#FBBF24]">
              {alertTrees.length}
            </p>
            <p className="mt-1 text-xs text-[#5A6B5D] dark:text-[#9CB0A1]">
              {alertTrees.length > 0 ? 'Moisture below 32% threshold' : 'All nodes nominal'}
            </p>
          </div>
        </div>
      )}

      {/* Main Analytics Row: Impact Over Time + Personal Carbon Budget Meter (or ESG Dept Breakdown) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-7 rounded-2xl border border-[#E2E7DD] dark:border-[#243529] bg-[#FFFFFF] dark:bg-[#121C15] p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
            <div>
              <h2 className="font-display text-lg font-bold text-[#141F16] dark:text-[#F2F6F3]">
                {workspaceMode === 'corporate'
                  ? 'Corporate Carbon Offset by Department'
                  : 'Verified CO₂ Offset Over Time'}
              </h2>
              <p className="text-xs text-[#5A6B5D] dark:text-[#9CB0A1]">
                {workspaceMode === 'corporate'
                  ? 'Tons sequestered vs. department sustainability targets'
                  : 'Cumulative metric kg of CO₂ absorbed across active sites'}
              </p>
            </div>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              {workspaceMode === 'corporate' ? (
                <BarChart data={corporateDepartments} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#DCE3D7" opacity={0.4} />
                  <XAxis dataKey="department" tick={{ fontSize: 11 }} stroke="#6B7D6F" />
                  <YAxis tick={{ fontSize: 11 }} stroke="#6B7D6F" />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '12px',
                      border: '1px solid #D4DDD0',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="co2OffsetTons" name="Offset (t)" fill="#1B5E20" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="targetTons" name="Target (t)" fill="#84CC16" radius={[6, 6, 0, 0]} />
                </BarChart>
              ) : (
                <AreaChart data={monthlyImpact} margin={{ top: 10, right: 12, left: -10, bottom: 0 }}>
                  <defs>
                    <linearGradient id="co2Grad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#1B5E20" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#84CC16" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#DCE3D7" opacity={0.4} />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="#6B7D6F" />
                  <YAxis tick={{ fontSize: 11 }} stroke="#6B7D6F" />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '12px',
                      border: '1px solid #D4DDD0',
                      fontSize: '12px',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="co2OffsetKg"
                    name="CO₂ Sequestered (kg)"
                    stroke="#1B5E20"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#co2Grad)"
                  />
                </AreaChart>
              )}
            </ResponsiveContainer>
          </div>
        </div>

        {/* Personal Carbon Budget Meter */}
        <div className="xl:col-span-5 rounded-2xl border border-[#E2E7DD] dark:border-[#243529] bg-[#FFFFFF] dark:bg-[#121C15] p-6 flex flex-col justify-between">
          <div>
            <h2 className="font-display text-lg font-bold text-[#141F16] dark:text-[#F2F6F3]">
              {t('carbonBudgetTitle')}
            </h2>
            <p className="text-xs text-[#5A6B5D] dark:text-[#9CB0A1] mt-0.5">
              Annual footprint vs. verified tree carbon offset
            </p>
          </div>

          <div className="my-6 flex flex-col items-center text-center">
            <div className="relative w-52 h-28 overflow-hidden">
              <svg viewBox="0 0 200 110" className="w-full h-full">
                <path
                  d="M 20 100 A 80 80 0 0 1 180 100"
                  fill="none"
                  stroke="currentColor"
                  className="text-[#E2E7DD] dark:text-[#243529]"
                  strokeWidth="16"
                  strokeLinecap="round"
                />
                <motion.path
                  d="M 20 100 A 80 80 0 0 1 180 100"
                  fill="none"
                  stroke={isCarbonNeutral ? '#65A30D' : '#1B5E20'}
                  strokeWidth="16"
                  strokeLinecap="round"
                  strokeDasharray={251.2}
                  initial={{ strokeDashoffset: 251.2 }}
                  animate={{ strokeDashoffset: 251.2 * (1 - neutralPct / 100) }}
                  transition={{ duration: 0.7, ease: 'easeOut' }}
                />
              </svg>
              <div className="absolute inset-x-0 bottom-0 text-center">
                <span className="font-display text-3xl font-bold tabular-nums text-[#141F16] dark:text-[#F2F6F3]">
                  {neutralPct}%
                </span>
              </div>
            </div>

            {isCarbonNeutral ? (
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 260, damping: 20 }}
                className="mt-4 inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#84CC16]/20 text-[#1B5E20] dark:text-[#A3E635] text-xs font-bold"
              >
                <Sparkles className="w-4 h-4" />
                <span>Carbon Neutral Milestone Achieved</span>
              </motion.div>
            ) : (
              <p className="mt-3 text-xs text-[#5A6B5D] dark:text-[#9CB0A1]">
                {deficitTons.toFixed(2)} t CO₂ remaining to reach annual neutrality
              </p>
            )}
          </div>

          <div className="pt-4 border-t border-[#E2E7DD] dark:border-[#243529] space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#5A6B5D] dark:text-[#9CB0A1]">Annual Footprint</span>
              <span className="font-mono font-semibold tabular-nums">{annualFootprintTons.toFixed(2)} t/yr</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#5A6B5D] dark:text-[#9CB0A1]">Verified Portfolio Offset</span>
              <span className="font-mono font-semibold tabular-nums text-[#1B5E20] dark:text-[#A3E635]">
                {userOffsetTons.toFixed(2)} t
              </span>
            </div>

            {!isCarbonNeutral && (
              <button
                type="button"
                onClick={() => {
                  setPrefillPlantCount(Math.max(1, treesToNeutral));
                  setRoute('plant');
                }}
                className="w-full py-2.5 px-4 rounded-xl bg-[#1B5E20] hover:bg-[#144718] text-white dark:bg-[#84CC16] dark:text-[#0B120D] text-xs font-semibold cursor-pointer transition-colors"
              >
                Plant {treesToNeutral} Trees to Reach Carbon Neutral
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Satellite NDVI Greenery Simulator + IoT Moisture Alerts */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-6 rounded-2xl border border-[#E2E7DD] dark:border-[#243529] bg-[#FFFFFF] dark:bg-[#121C15] p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Satellite className="w-4 h-4 text-[#1B5E20] dark:text-[#A3E635]" aria-hidden="true" />
              <h2 className="font-display text-lg font-bold text-[#141F16] dark:text-[#F2F6F3]">
                {t('ndviTitle')}
              </h2>
            </div>

            <select
              aria-label="Select plantation site for NDVI view"
              value={selectedSiteId}
              onChange={(e) => setSelectedSiteId(e.target.value)}
              className="px-3 py-1.5 rounded-lg border border-[#D4DDD0] dark:border-[#2B3F31] bg-[#F7F8F5] dark:bg-[#18251C] text-xs font-medium text-[#141F16] dark:text-[#F2F6F3]"
            >
              {sites.map((site) => (
                <option key={site.id} value={site.id}>
                  {site.name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
            <div className="sm:col-span-6 aspect-square max-w-[240px] mx-auto w-full rounded-xl border border-[#D4DDD0] dark:border-[#2B3F31] p-2 bg-[#0F1B12] grid grid-cols-8 gap-1">
              {ndviCells.map((cell) => (
                <div
                  key={cell.id}
                  className={`rounded-[3px] transition-colors duration-300 ${
                    cell.intensity === 'dense'
                      ? 'bg-[#22C55E]'
                      : cell.intensity === 'moderate'
                      ? 'bg-[#65A30D]'
                      : 'bg-[#3F2E21]'
                  }`}
                />
              ))}
            </div>

            <div className="sm:col-span-6 space-y-4">
              <div className="space-y-1">
                <p className="text-xs text-[#5A6B5D] dark:text-[#9CB0A1]">Selected Pass Year: {ndviYear}</p>
                <p className="font-display text-3xl font-bold tabular-nums text-[#1B5E20] dark:text-[#A3E635]">
                  NDVI {ndviPoint.ndvi.toFixed(2)}
                </p>
                <p className="text-xs font-mono tabular-nums text-[#4B5B4E] dark:text-[#B0C1B4]">
                  Canopy Cover: {ndviPoint.canopyCoverPct}% · Biodiversity {selectedSite.biodiversityIndex}/10
                </p>
              </div>

              <div className="space-y-2">
                <label htmlFor="ndvi-slider" className="block text-xs font-medium text-[#3B4A3E] dark:text-[#D1DFD4]">
                  Scrub Satellite Timeline (2022–2026)
                </label>
                <input
                  id="ndvi-slider"
                  type="range"
                  min={2022}
                  max={2026}
                  step={1}
                  value={ndviYear}
                  onChange={(e) => setNdviYear(Number(e.target.value))}
                  className="w-full accent-[#1B5E20] dark:accent-[#84CC16] cursor-pointer"
                />
                <div className="flex justify-between text-[11px] font-mono tabular-nums text-[#5A6B5D] dark:text-[#9CB0A1]">
                  <span>2022</span>
                  <span>2023</span>
                  <span>2024</span>
                  <span>2025</span>
                  <span>2026</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Live IoT Alerts & Field Queue */}
        <div className="xl:col-span-6 rounded-2xl border border-[#E2E7DD] dark:border-[#243529] bg-[#FFFFFF] dark:bg-[#121C15] p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Droplets className="w-4 h-4 text-[#B45309] dark:text-[#FBBF24]" aria-hidden="true" />
              <h2 className="font-display text-lg font-bold text-[#141F16] dark:text-[#F2F6F3]">
                Tree Health & Moisture Watchlist
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setRoute('map')}
              className="text-xs font-semibold text-[#1B5E20] dark:text-[#A3E635] hover:underline cursor-pointer"
            >
              Open GIS Map →
            </button>
          </div>

          <div className="divide-y divide-[#E2E7DD] dark:divide-[#243529]">
            {trees.slice(0, 5).map((tree) => (
              <div key={tree.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <button
                    type="button"
                    onClick={() => openTreeProfile(tree.id)}
                    className="text-sm font-semibold text-[#141F16] dark:text-[#F2F6F3] hover:text-[#1B5E20] dark:hover:text-[#A3E635] cursor-pointer truncate block"
                  >
                    {tree.speciesName} · {tree.tagCode}
                  </button>
                  <p className="text-xs text-[#5A6B5D] dark:text-[#9CB0A1]">
                    {tree.siteName} · Moisture {tree.iot.soilMoisturePct}% · {tree.iot.soilTempC}°C
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <HealthLabel status={tree.healthStatus} score={tree.healthScore} />
                  <button
                    type="button"
                    onClick={() => openTreeProfile(tree.id)}
                    className="px-2.5 py-1.5 rounded-lg border border-[#E2E7DD] dark:border-[#243529] text-xs font-medium hover:bg-[#F1F4EE] dark:hover:bg-[#18251C] cursor-pointer"
                  >
                    Inspect
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Corporate Team Table (visible in Corporate ESG Mode) */}
      {workspaceMode === 'corporate' && (
        <div className="rounded-2xl border border-[#E2E7DD] dark:border-[#243529] bg-[#FFFFFF] dark:bg-[#121C15] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-[#141F16] dark:text-[#F2F6F3]">
              Department Contributions & Scope 3 Progress
            </h2>
            <span className="text-xs text-[#5A6B5D] dark:text-[#9CB0A1]">FY 2026 Verified</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#E2E7DD] dark:border-[#243529] text-xs text-[#5A6B5D] dark:text-[#9CB0A1]">
                  <th className="py-2.5 pr-4 font-medium">Department</th>
                  <th className="py-2.5 px-4 font-medium text-right">Participants</th>
                  <th className="py-2.5 px-4 font-medium text-right">Trees Planted</th>
                  <th className="py-2.5 px-4 font-medium text-right">Verified Offset</th>
                  <th className="py-2.5 pl-4 font-medium text-right">Target Progress</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E7DD] dark:divide-[#243529]">
                {corporateDepartments.map((dept) => {
                  const pct = Math.round((dept.co2OffsetTons / dept.targetTons) * 100);
                  return (
                    <tr key={dept.department} className="hover:bg-[#F7F8F5] dark:hover:bg-[#18251C]">
                      <td className="py-3 pr-4 font-medium text-[#141F16] dark:text-[#F2F6F3]">{dept.department}</td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums">{dept.participants}</td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums">{dept.treesPlanted.toLocaleString()}</td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-[#1B5E20] dark:text-[#A3E635]">
                        {dept.co2OffsetTons} t
                      </td>
                      <td className="py-3 pl-4 text-right font-mono tabular-nums">{pct}%</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Transparent Verification Log */}
      <div className="rounded-2xl border border-[#E2E7DD] dark:border-[#243529] bg-[#FFFFFF] dark:bg-[#121C15] p-6 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Trees className="w-4 h-4 text-[#1B5E20] dark:text-[#A3E635]" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold text-[#141F16] dark:text-[#F2F6F3]">
              {t('verificationLedgerTitle')}
            </h2>
          </div>
          <span className="text-xs text-[#5A6B5D] dark:text-[#9CB0A1]">Tamper-evident hash chain</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#E2E7DD] dark:border-[#243529] text-xs text-[#5A6B5D] dark:text-[#9CB0A1]">
                <th className="py-2.5 pr-4 font-medium">Timestamp</th>
                <th className="py-2.5 px-4 font-medium">Tree Twin</th>
                <th className="py-2.5 px-4 font-medium">Event</th>
                <th className="py-2.5 pl-4 font-medium text-right">Ledger Hash</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E7DD] dark:divide-[#243529]">
              {recentVerifications.map((log) => (
                <tr key={log.id} className="hover:bg-[#F7F8F5] dark:hover:bg-[#18251C]">
                  <td className="py-3 pr-4 text-xs font-mono tabular-nums text-[#5A6B5D] dark:text-[#9CB0A1] whitespace-nowrap">
                    {log.timestamp}
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => openTreeProfile(log.treeId)}
                      className="text-xs font-semibold text-[#1B5E20] dark:text-[#A3E635] hover:underline cursor-pointer"
                    >
                      {log.treeId}
                    </button>
                  </td>
                  <td className="py-3 px-4 text-xs text-[#3B4A3E] dark:text-[#D1DFD4]">{log.summary}</td>
                  <td className="py-3 pl-4 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => handleCopyHash(log.hash)}
                      className="inline-flex items-center gap-1.5 text-xs font-mono text-[#5A6B5D] dark:text-[#9CB0A1] hover:text-[#141F16] dark:hover:text-[#F2F6F3] cursor-pointer"
                    >
                      <span>
                        {log.hash.slice(0, 10)}...{log.hash.slice(-6)}
                      </span>
                      {copiedHash === log.hash ? (
                        <Check className="w-3.5 h-3.5 text-[#16A34A]" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </WorkspaceShell>
  );
}
