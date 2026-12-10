import React, { useMemo, useRef, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertTriangle,
  Droplets,
  Heart,
  Share2,
  SunMedium,
  Thermometer,
  TrendingUp,
  ScanLine,
  Upload,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { WorkspaceShell } from '../components/WorkspaceShell';
import { HealthLabel } from '../components/HealthLabel';
import { ResilientImage } from '../components/ResilientImage';
import { processImageFiles } from '../utils/imageUpload';

export function TreeProfilePage() {
  const { trees, selectedTreeId, setSelectedTreeId, adoptTree, irrigateTree, addTreePhotos, setRoute, t, showToast } = useApp();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [uploadCaption, setUploadCaption] = useState('');
  const [uploadHeight, setUploadHeight] = useState('');
  const [stagedPhotos, setStagedPhotos] = useState<string[]>([]);
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);

  const tree = trees.find((tr) => tr.id === selectedTreeId) ?? trees[0];

  const offsetForecast = useMemo(() => {
    if (!tree) return [];
    const annual = tree.annualCo2Kg;
    return [
      { horizon: 'Year 1', projectedKg: Number((annual * 0.9).toFixed(0)) },
      { horizon: '5 Years', projectedKg: Number((annual * 4.8).toFixed(0)) },
      { horizon: '10 Years', projectedKg: Number((annual * 10.6).toFixed(0)) },
      { horizon: '20 Years', projectedKg: Number((annual * 22.4).toFixed(0)) },
    ];
  }, [tree]);

  if (!tree) {
    return (
      <WorkspaceShell title={t('treeTwinTitle')} breadcrumb="GreenTrack 360 / Tree Twin">
        <p className="text-sm text-[#5A6B5D]">No tree selected.</p>
      </WorkspaceShell>
    );
  }

  const handleDownloadImpactCard = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = 1080;
    canvas.height = 600;

    // Botanical dark green gradient background
    const grad = ctx.createLinearGradient(0, 0, 1080, 600);
    grad.addColorStop(0, '#143D18');
    grad.addColorStop(1, '#1B5E20');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1080, 600);

    // Subtle accent border
    ctx.strokeStyle = '#84CC16';
    ctx.lineWidth = 6;
    ctx.strokeRect(28, 28, 1024, 544);

    ctx.fillStyle = '#A3E635';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText('GREENTRACK 360 · VERIFIED TREE DIGITAL TWIN', 68, 92);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 54px sans-serif';
    ctx.fillText(tree.speciesName, 68, 174);

    ctx.fillStyle = '#D5E5D7';
    ctx.font = 'italic 26px sans-serif';
    ctx.fillText(`${tree.scientificName} · ${tree.siteName}`, 68, 218);

    // Metrics blocks
    const metrics = [
      { label: 'DIGITAL TWIN ID', val: tree.id },
      { label: 'CO₂ ABSORBED TO DATE', val: `${tree.co2AbsorbedKg} kg` },
      { label: 'HEALTH SCORE', val: `${tree.healthScore} / 100` },
    ];
    metrics.forEach((m, idx) => {
      const x = 68 + idx * 325;
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      ctx.fillRect(x, 278, 300, 140);
      ctx.fillStyle = '#A3E635';
      ctx.font = 'bold 18px sans-serif';
      ctx.fillText(m.label, x + 22, 322);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 30px sans-serif';
      ctx.fillText(m.val, x + 22, 376);
    });

    ctx.fillStyle = '#D5E5D7';
    ctx.font = '20px sans-serif';
    ctx.fillText(
      `Steward: ${tree.planterName}  |  GPS: ${tree.lat.toFixed(4)}, ${tree.lng.toFixed(4)}  |  Planted: ${tree.plantedDate}`,
      68,
      504
    );

    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `greentrack-${tree.id}.png`;
    a.click();
    showToast('Shareable impact card PNG downloaded');
  };

  return (
    <WorkspaceShell title={t('treeTwinTitle')} breadcrumb={`GreenTrack 360 / Tree Twin / ${tree.id}`}>
      {/* Hidden canvas for shareable social impact card PNG export */}
      <canvas ref={canvasRef} className="hidden" />

      {/* Tree Switcher Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <label htmlFor="tree-selector" className="text-xs font-medium text-[#5A6B5D] dark:text-[#9CB0A1]">
            Inspect Tree Twin:
          </label>
          <select
            id="tree-selector"
            value={tree.id}
            onChange={(e) => setSelectedTreeId(e.target.value)}
            className="px-3 py-2 rounded-lg border border-[#D4DDD0] dark:border-[#2B3F31] bg-[#FFFFFF] dark:bg-[#121C15] text-xs font-medium text-[#141F16] dark:text-[#F2F6F3]"
          >
            {trees.map((item) => (
              <option key={item.id} value={item.id}>
                {item.id} — {item.speciesName} ({item.siteName})
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => adoptTree(tree.id)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer min-h-[38px] ${
              tree.adoptedByUser
                ? 'bg-[#1B5E20] text-white dark:bg-[#84CC16] dark:text-[#0B120D]'
                : 'border border-[#1B5E20] dark:border-[#84CC16] text-[#1B5E20] dark:text-[#A3E635]'
            }`}
          >
            <Heart className="w-3.5 h-3.5" fill={tree.adoptedByUser ? 'currentColor' : 'none'} />
            <span>{tree.adoptedByUser ? 'Adopted (Updates Active)' : 'Adopt This Tree'}</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadImpactCard}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E2E7DD] dark:border-[#243529] bg-[#FFFFFF] dark:bg-[#121C15] text-xs font-semibold text-[#141F16] dark:text-[#F2F6F3] hover:bg-[#F1F4EE] dark:hover:bg-[#18251C] cursor-pointer min-h-[38px]"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>Download Share Card</span>
          </button>

          <button
            type="button"
            onClick={() => setRoute('scanner')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E2E7DD] dark:border-[#243529] bg-[#FFFFFF] dark:bg-[#121C15] text-xs font-semibold text-[#141F16] dark:text-[#F2F6F3] hover:bg-[#F1F4EE] dark:hover:bg-[#18251C] cursor-pointer min-h-[38px]"
          >
            <ScanLine className="w-3.5 h-3.5 text-[#1B5E20] dark:text-[#A3E635]" />
            <span>Scan Check-up</span>
          </button>
        </div>
      </div>

      {/* Low Soil Moisture Alert Banner */}
      {tree.iot.soilMoisturePct < 32 && (
        <div
          role="alert"
          className="rounded-2xl border border-[#D97706]/40 bg-[#FEF3C7] dark:bg-[#451A03]/40 p-4 flex flex-wrap items-center justify-between gap-4"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-[#B45309] dark:text-[#FBBF24] shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-bold text-[#92400E] dark:text-[#FDE68A]">
                Irrigation Recommended: Soil Moisture at {tree.iot.soilMoisturePct}%
              </p>
              <p className="text-xs text-[#92400E]/90 dark:text-[#FDE68A]/85">
                Sensor node detected moisture below the 32% survival threshold for {tree.speciesName}.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => irrigateTree(tree.id)}
            className="px-4 py-2 rounded-lg bg-[#B45309] hover:bg-[#92400E] text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
          >
            Dispatch Irrigation Crew
          </button>
        </div>
      )}

      {/* Digital Twin Identity & QR Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 rounded-2xl border border-[#E2E7DD] dark:border-[#243529] bg-[#FFFFFF] dark:bg-[#121C15] p-6 grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
          <div className="sm:col-span-5 aspect-[4/3] rounded-xl overflow-hidden border border-[#E2E7DD] dark:border-[#243529]">
            <ResilientImage
              src={tree.photoTimeline[0]?.imageUrl ?? '/src/assets/images/tree_sapling_timeline_1796910430231.jpg'}
              alt={`${tree.speciesName} field verification photo`}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="sm:col-span-7 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-xs text-[#5A6B5D] dark:text-[#9CB0A1]">{tree.id}</span>
              <HealthLabel status={tree.healthStatus} score={tree.healthScore} />
            </div>
            <div>
              <h2 className="font-display text-2xl font-bold text-[#141F16] dark:text-[#F2F6F3]">
                {tree.speciesName}
              </h2>
              <p className="text-sm italic text-[#5A6B5D] dark:text-[#9CB0A1]">{tree.scientificName}</p>
            </div>

            <div className="grid grid-cols-2 gap-x-4 gap-y-2 pt-3 border-t border-[#E2E7DD] dark:border-[#243529] text-xs">
              <div>
                <span className="text-[#5A6B5D] dark:text-[#9CB0A1] block">Plantation Site</span>
                <span className="font-medium text-[#141F16] dark:text-[#F2F6F3]">{tree.siteName}</span>
              </div>
              <div>
                <span className="text-[#5A6B5D] dark:text-[#9CB0A1] block">Planted Date</span>
                <span className="font-mono tabular-nums">{tree.plantedDate}</span>
              </div>
              <div>
                <span className="text-[#5A6B5D] dark:text-[#9CB0A1] block">Current Height</span>
                <span className="font-mono font-semibold tabular-nums">{tree.heightCm} cm</span>
              </div>
              <div>
                <span className="text-[#5A6B5D] dark:text-[#9CB0A1] block">CO₂ Absorbed to Date</span>
                <span className="font-mono font-semibold tabular-nums text-[#1B5E20] dark:text-[#A3E635]">
                  {tree.co2AbsorbedKg} kg
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* QR Code & Health Score Card */}
        <div className="lg:col-span-4 rounded-2xl border border-[#E2E7DD] dark:border-[#243529] bg-[#FFFFFF] dark:bg-[#121C15] p-6 flex flex-col items-center justify-center text-center space-y-3">
          <div className="p-3 rounded-xl bg-white border border-[#E2E7DD]">
            <QRCodeSVG
              value={`https://greentrack360.app/tree/${tree.id}`}
              size={112}
              fgColor="#1B5E20"
              level="M"
            />
          </div>
          <div>
            <p className="font-display text-sm font-bold text-[#141F16] dark:text-[#F2F6F3]">
              Tree Health Score: {tree.healthScore} / 100
            </p>
            <p className="text-xs font-mono text-[#5A6B5D] dark:text-[#9CB0A1] mt-0.5">
              GPS {tree.lat.toFixed(4)}, {tree.lng.toFixed(4)}
            </p>
          </div>
        </div>
      </div>

      {/* Simulated IoT Sensor Telemetry Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-[#E2E7DD] dark:border-[#243529] bg-[#FFFFFF] dark:bg-[#121C15] p-5">
          <p className="text-xs text-[#5A6B5D] dark:text-[#9CB0A1] flex items-center gap-1.5">
            <Droplets className="w-3.5 h-3.5" /> Soil Moisture
          </p>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-[#141F16] dark:text-[#F2F6F3]">
            {tree.iot.soilMoisturePct}%
          </p>
          <p className="mt-1 text-xs text-[#5A6B5D] dark:text-[#9CB0A1]">Synced {tree.iot.lastSyncedAt}</p>
        </div>

        <div className="rounded-2xl border border-[#E2E7DD] dark:border-[#243529] bg-[#FFFFFF] dark:bg-[#121C15] p-5">
          <p className="text-xs text-[#5A6B5D] dark:text-[#9CB0A1] flex items-center gap-1.5">
            <Thermometer className="w-3.5 h-3.5" /> Soil / Ambient Temp
          </p>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-[#141F16] dark:text-[#F2F6F3]">
            {tree.iot.soilTempC}°C / {tree.iot.ambientTempC}°C
          </p>
          <p className="mt-1 text-xs text-[#5A6B5D] dark:text-[#9CB0A1]">Root-zone thermistor</p>
        </div>

        <div className="rounded-2xl border border-[#E2E7DD] dark:border-[#243529] bg-[#FFFFFF] dark:bg-[#121C15] p-5">
          <p className="text-xs text-[#5A6B5D] dark:text-[#9CB0A1] flex items-center gap-1.5">
            <SunMedium className="w-3.5 h-3.5" /> Canopy Sunlight (PAR)
          </p>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-[#141F16] dark:text-[#F2F6F3]">
            {tree.iot.sunlightPar} µmol
          </p>
          <p className="mt-1 text-xs text-[#5A6B5D] dark:text-[#9CB0A1]">Node battery {tree.iot.batteryPct}%</p>
        </div>

        <div className="rounded-2xl border border-[#E2E7DD] dark:border-[#243529] bg-[#FFFFFF] dark:bg-[#121C15] p-5">
          <p className="text-xs text-[#5A6B5D] dark:text-[#9CB0A1] flex items-center gap-1.5">
            <TrendingUp className="w-3.5 h-3.5" /> Monthly Growth Rate
          </p>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-[#1B5E20] dark:text-[#A3E635]">
            +{tree.iot.monthlyGrowthCm} cm
          </p>
          <p className="mt-1 text-xs text-[#5A6B5D] dark:text-[#9CB0A1]">Ultrasonic dendrometer</p>
        </div>
      </div>

      {/* Growth Chart & 5/10/20 Year Offset Forecast */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-[#E2E7DD] dark:border-[#243529] bg-[#FFFFFF] dark:bg-[#121C15] p-6">
          <h3 className="font-display text-lg font-bold text-[#141F16] dark:text-[#F2F6F3] mb-1">
            Height & Growth Curve
          </h3>
          <p className="text-xs text-[#5A6B5D] dark:text-[#9CB0A1] mb-4">
            Measured stem height (cm) from planting date
          </p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={tree.growthHistory} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#DCE3D7" opacity={0.4} />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} stroke="#6B7D6F" />
                <YAxis tick={{ fontSize: 11 }} stroke="#6B7D6F" />
                <Tooltip contentStyle={{ borderRadius: '12px', fontSize: '12px' }} />
                <Line
                  type="monotone"
                  dataKey="heightCm"
                  name="Height (cm)"
                  stroke="#1B5E20"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: '#84CC16' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-[#E2E7DD] dark:border-[#243529] bg-[#FFFFFF] dark:bg-[#121C15] p-6">
          <h3 className="font-display text-lg font-bold text-[#141F16] dark:text-[#F2F6F3] mb-1">
            5, 10 & 20-Year Carbon Offset Forecast
          </h3>
          <p className="text-xs text-[#5A6B5D] dark:text-[#9CB0A1] mb-4">
            Projected cumulative CO₂ sequestration (kg) for {tree.speciesName}
          </p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={offsetForecast} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#DCE3D7" opacity={0.4} />
                <XAxis dataKey="horizon" tick={{ fontSize: 11 }} stroke="#6B7D6F" />
                <YAxis tick={{ fontSize: 11 }} stroke="#6B7D6F" />
                <Tooltip contentStyle={{ borderRadius: '12px', fontSize: '12px' }} />
                <Bar dataKey="projectedKg" name="Projected CO₂ (kg)" fill="#65A30D" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Photo Timeline + Verification Hash Chain */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-[#E2E7DD] dark:border-[#243529] bg-[#FFFFFF] dark:bg-[#121C15] p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-display text-lg font-bold text-[#141F16] dark:text-[#F2F6F3]">
              Photo Verification Timeline
            </h3>
            <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#1B5E20] dark:border-[#84CC16] text-xs font-semibold text-[#1B5E20] dark:text-[#A3E635] hover:bg-[#1B5E20]/5 cursor-pointer">
              <Upload className="w-3.5 h-3.5" />
              <span>Upload Photos</span>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={async (e) => {
                  const files = e.target.files;
                  if (!files?.length) return;
                  try {
                    const processed = await processImageFiles(files);
                    setStagedPhotos((prev) => [...prev, ...processed.map((p) => p.dataUrl)]);
                  } catch (err: unknown) {
                    showToast(err instanceof Error ? err.message : 'Could not process uploaded photo.');
                  } finally {
                    e.target.value = '';
                  }
                }}
                className="hidden"
              />
            </label>
          </div>

          {/* Staged Photos Upload Drawer */}
          {stagedPhotos.length > 0 && (
            <div className="p-4 rounded-xl border border-[#1B5E20]/25 dark:border-[#84CC16]/30 bg-[#F7F8F5] dark:bg-[#18251C] space-y-3">
              <div className="flex flex-wrap gap-2">
                {stagedPhotos.map((src, idx) => (
                  <div key={idx} className="relative w-16 h-16 rounded-lg overflow-hidden border border-[#D4DDD0] dark:border-[#2B3F31]">
                    <img src={src} alt={`Staged tree upload ${idx + 1}`} className="w-full h-full object-cover" />
                    <button
                      type="button"
                      aria-label="Remove staged photo"
                      onClick={() => setStagedPhotos((prev) => prev.filter((_, i) => i !== idx))}
                      className="absolute top-0.5 right-0.5 p-0.5 rounded bg-black/70 text-white cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                <input
                  type="text"
                  placeholder="Field note (e.g. New spring leaves observed)"
                  value={uploadCaption}
                  onChange={(e) => setUploadCaption(e.target.value)}
                  className="sm:col-span-8 px-3 py-2 rounded-lg border border-[#D4DDD0] dark:border-[#2B3F31] bg-white dark:bg-[#121C15] text-xs"
                />
                <input
                  type="number"
                  min={10}
                  placeholder={`Height (${tree.heightCm} cm)`}
                  value={uploadHeight}
                  onChange={(e) => setUploadHeight(e.target.value)}
                  className="sm:col-span-4 px-3 py-2 rounded-lg border border-[#D4DDD0] dark:border-[#2B3F31] bg-white dark:bg-[#121C15] text-xs font-mono"
                />
              </div>
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setStagedPhotos([])}
                  className="px-3 py-1.5 text-xs text-[#5A6B5D] hover:underline cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    addTreePhotos({
                      treeId: tree.id,
                      photos: stagedPhotos,
                      caption: uploadCaption,
                      heightCm: uploadHeight ? Number(uploadHeight) : undefined,
                    });
                    setStagedPhotos([]);
                    setUploadCaption('');
                    setUploadHeight('');
                  }}
                  className="px-3.5 py-1.5 rounded-lg bg-[#1B5E20] text-white dark:bg-[#84CC16] dark:text-[#0B120D] text-xs font-semibold cursor-pointer"
                >
                  Save {stagedPhotos.length} {stagedPhotos.length === 1 ? 'Photo' : 'Photos'} to Timeline
                </button>
              </div>
            </div>
          )}

          <div className="space-y-4">
            {tree.photoTimeline.map((photo) => (
              <div
                key={photo.id}
                className="flex items-start gap-4 pb-4 border-b last:border-b-0 last:pb-0 border-[#E2E7DD] dark:border-[#243529]"
              >
                <button
                  type="button"
                  onClick={() => setLightboxUrl(photo.imageUrl)}
                  className="w-24 h-20 rounded-xl overflow-hidden shrink-0 border border-[#E2E7DD] dark:border-[#243529] cursor-pointer"
                >
                  <ResilientImage src={photo.imageUrl} alt={photo.caption} className="w-full h-full object-cover" />
                </button>
                <div className="space-y-1">
                  <p className="text-xs font-mono text-[#5A6B5D] dark:text-[#9CB0A1]">
                    {photo.date} · {photo.heightCm} cm · {photo.recordedBy}
                  </p>
                  <p className="text-sm text-[#141F16] dark:text-[#F2F6F3]">{photo.caption}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-[#E2E7DD] dark:border-[#243529] bg-[#FFFFFF] dark:bg-[#121C15] p-6 space-y-4">
          <h3 className="font-display text-lg font-bold text-[#141F16] dark:text-[#F2F6F3]">
            Tamper-Evident Audit Chain
          </h3>
          <div className="space-y-3">
            {tree.verificationLog.map((entry) => (
              <div
                key={entry.id}
                className="pb-3 border-b last:border-b-0 last:pb-0 border-[#E2E7DD] dark:border-[#243529] space-y-1"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#1B5E20] dark:text-[#A3E635]">{entry.eventType}</span>
                  <span className="font-mono text-[#5A6B5D] dark:text-[#9CB0A1]">{entry.timestamp}</span>
                </div>
                <p className="text-xs text-[#141F16] dark:text-[#F2F6F3]">{entry.summary}</p>
                <p className="text-[11px] font-mono text-[#5A6B5D] dark:text-[#9CB0A1] break-all">
                  Hash: {entry.hash}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Photo Lightbox Modal */}
      {lightboxUrl && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxUrl(null)}
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
        >
          <div className="relative max-w-3xl w-full" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              aria-label="Close photo preview"
              onClick={() => setLightboxUrl(null)}
              className="absolute -top-10 right-0 p-2 rounded-lg text-white hover:bg-white/10 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <img src={lightboxUrl} alt="Enlarged tree verification photo" className="w-full max-h-[80vh] object-contain rounded-xl" />
          </div>
        </div>
      )}
    </WorkspaceShell>
  );
}
