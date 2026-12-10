import React, { useEffect, useState } from 'react';
import { CheckCircle2, Sprout, ArrowRight, Upload, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { WorkspaceShell } from '../components/WorkspaceShell';
import { processImageFiles } from '../utils/imageUpload';
import type { TreeDigitalTwin } from '../types/greentrack';

export function PlantTreePage() {
  const {
    speciesList,
    sites,
    prefillPlantCount,
    setPrefillPlantCount,
    plantTrees,
    openTreeProfile,
    setRoute,
    t,
  } = useApp();

  const [speciesId, setSpeciesId] = useState<string>(speciesList[0].id);
  const [siteId, setSiteId] = useState<string>(sites[0].id);
  const [quantity, setQuantity] = useState<number>(prefillPlantCount ?? 10);
  const [dedication, setDedication] = useState<string>('');
  const [uploadedPhotos, setUploadedPhotos] = useState<string[]>([]);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [mintedTrees, setMintedTrees] = useState<TreeDigitalTwin[] | null>(null);

  useEffect(() => {
    if (prefillPlantCount && prefillPlantCount > 0) {
      setQuantity(prefillPlantCount);
      setPrefillPlantCount(null);
    }
  }, [prefillPlantCount, setPrefillPlantCount]);

  const selectedSpecies = speciesList.find((s) => s.id === speciesId) ?? speciesList[0];
  const selectedSite = sites.find((s) => s.id === siteId) ?? sites[0];

  const safeQty = Math.max(1, Math.min(1000, Number.isFinite(quantity) ? quantity : 1));
  const annualOffsetKg = Number((safeQty * selectedSpecies.annualCo2Kg).toFixed(1));
  const twentyYearOffsetTons = Number(((safeQty * selectedSpecies.twentyYearCo2Kg) / 1000).toFixed(2));
  const estimatedCost = Number((safeQty * selectedSpecies.costUsd).toFixed(2));

  const handleConfirmPlant = (e: React.FormEvent) => {
    e.preventDefault();
    const created = plantTrees({
      speciesId: selectedSpecies.id,
      siteId: selectedSite.id,
      quantity: safeQty,
      dedication,
      photos: uploadedPhotos,
    });
    setMintedTrees(created);
    setUploadedPhotos([]);
  };

  return (
    <WorkspaceShell title={t('plantTitle')} breadcrumb="GreenTrack 360 / Plant & Mint">
      {mintedTrees ? (
        <div className="rounded-2xl border border-[#1B5E20]/30 dark:border-[#84CC16]/30 bg-[#FFFFFF] dark:bg-[#121C15] p-6 sm:p-8 space-y-6">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-6 h-6 text-[#16A34A] shrink-0 mt-0.5" />
            <div>
              <h2 className="font-display text-2xl font-bold text-[#141F16] dark:text-[#F2F6F3]">
                {safeQty} {selectedSpecies.commonName} {safeQty === 1 ? 'Tree' : 'Trees'} Planted & Verified
              </h2>
              <p className="text-sm text-[#4B5B4E] dark:text-[#B0C1B4] mt-1">
                Digital Twin IDs and tamper-evident hashes have been registered at {selectedSite.name}.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-[#E2E7DD] dark:border-[#243529]">
            <div>
              <span className="text-xs text-[#5A6B5D] dark:text-[#9CB0A1] block">Lead Digital Twin ID</span>
              <span className="font-mono text-sm font-bold text-[#141F16] dark:text-[#F2F6F3]">
                {mintedTrees[0]?.id}
              </span>
            </div>
            <div>
              <span className="text-xs text-[#5A6B5D] dark:text-[#9CB0A1] block">20-Year Projected Offset</span>
              <span className="font-mono text-sm font-bold text-[#1B5E20] dark:text-[#A3E635]">
                {twentyYearOffsetTons} t CO₂
              </span>
            </div>
            <div>
              <span className="text-xs text-[#5A6B5D] dark:text-[#9CB0A1] block">Site Biodiversity Score</span>
              <span className="font-mono text-sm font-bold">{selectedSite.biodiversityIndex} / 10</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {mintedTrees[0] && (
              <button
                type="button"
                onClick={() => openTreeProfile(mintedTrees[0].id)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1B5E20] text-white dark:bg-[#84CC16] dark:text-[#0B120D] text-xs font-semibold cursor-pointer"
              >
                <span>Inspect Tree Digital Twin</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={() => setRoute('map')}
              className="px-4 py-2.5 rounded-xl border border-[#E2E7DD] dark:border-[#243529] text-xs font-semibold cursor-pointer"
            >
              Locate on Live Map
            </button>
            <button
              type="button"
              onClick={() => setMintedTrees(null)}
              className="px-4 py-2.5 rounded-xl text-xs font-medium text-[#5A6B5D] hover:underline cursor-pointer"
            >
              Plant Another Batch
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleConfirmPlant} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 space-y-6">
            {/* Step 1: Choose Native Species */}
            <div className="rounded-2xl border border-[#E2E7DD] dark:border-[#243529] bg-[#FFFFFF] dark:bg-[#121C15] p-6 space-y-4">
              <h2 className="font-display text-lg font-bold text-[#141F16] dark:text-[#F2F6F3]">
                1. Choose Native Species
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {speciesList.map((sp) => {
                  const active = sp.id === speciesId;
                  return (
                    <button
                      key={sp.id}
                      type="button"
                      onClick={() => setSpeciesId(sp.id)}
                      className={`text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                        active
                          ? 'border-[#1B5E20] dark:border-[#84CC16] bg-[#1B5E20]/5 dark:bg-[#84CC16]/10'
                          : 'border-[#E2E7DD] dark:border-[#243529] hover:bg-[#F7F8F5] dark:hover:bg-[#18251C]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display font-bold text-sm text-[#141F16] dark:text-[#F2F6F3]">
                          {sp.commonName}
                        </span>
                        <span className="font-mono text-xs font-semibold text-[#1B5E20] dark:text-[#A3E635]">
                          ${sp.costUsd.toFixed(2)}
                        </span>
                      </div>
                      <p className="text-xs italic text-[#5A6B5D] dark:text-[#9CB0A1]">{sp.scientificName}</p>
                      <p className="mt-2 text-xs text-[#4B5B4E] dark:text-[#B0C1B4]">{sp.ecologicalRole}</p>
                      <p className="mt-2 font-mono text-[11px] tabular-nums text-[#5A6B5D] dark:text-[#9CB0A1]">
                        {sp.annualCo2Kg} kg/yr · {sp.survivalRatePct}% survival
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 2: Choose Plantation Corridor */}
            <div className="rounded-2xl border border-[#E2E7DD] dark:border-[#243529] bg-[#FFFFFF] dark:bg-[#121C15] p-6 space-y-4">
              <h2 className="font-display text-lg font-bold text-[#141F16] dark:text-[#F2F6F3]">
                2. Select Restoration Corridor
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {sites.map((site) => {
                  const active = site.id === siteId;
                  return (
                    <button
                      key={site.id}
                      type="button"
                      onClick={() => setSiteId(site.id)}
                      className={`text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                        active
                          ? 'border-[#1B5E20] dark:border-[#84CC16] bg-[#1B5E20]/5 dark:bg-[#84CC16]/10'
                          : 'border-[#E2E7DD] dark:border-[#243529] hover:bg-[#F7F8F5] dark:hover:bg-[#18251C]'
                      }`}
                    >
                      <p className="font-display font-bold text-sm text-[#141F16] dark:text-[#F2F6F3]">
                        {site.name}
                      </p>
                      <p className="text-xs text-[#5A6B5D] dark:text-[#9CB0A1] mt-0.5">
                        {site.region}, {site.country} · {site.climateZone}
                      </p>
                      <p className="mt-2 font-mono text-xs tabular-nums text-[#1B5E20] dark:text-[#A3E635]">
                        Biodiversity Index {site.biodiversityIndex}/10 · {site.speciesCount} native species
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 3: Quantity & Dedication */}
            <div className="rounded-2xl border border-[#E2E7DD] dark:border-[#243529] bg-[#FFFFFF] dark:bg-[#121C15] p-6 space-y-4">
              <h2 className="font-display text-lg font-bold text-[#141F16] dark:text-[#F2F6F3]">
                3. Quantity & Dedication
              </h2>
              <div className="flex flex-wrap items-center gap-2">
                {[1, 5, 10, 25, 50, 100].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setQuantity(preset)}
                    className={`px-3.5 py-2 rounded-lg text-xs font-mono font-semibold cursor-pointer ${
                      safeQty === preset
                        ? 'bg-[#1B5E20] text-white dark:bg-[#84CC16] dark:text-[#0B120D]'
                        : 'border border-[#E2E7DD] dark:border-[#243529] hover:bg-[#F1F4EE] dark:hover:bg-[#18251C]'
                    }`}
                  >
                    {preset} {preset === 1 ? 'tree' : 'trees'}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div>
                  <label htmlFor="custom-qty" className="block text-xs font-medium text-[#5A6B5D] dark:text-[#9CB0A1] mb-1">
                    Custom Quantity (1–1,000)
                  </label>
                  <input
                    id="custom-qty"
                    type="number"
                    min={1}
                    max={1000}
                    value={quantity}
                    onChange={(e) => setQuantity(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DDD0] dark:border-[#2B3F31] bg-[#F7F8F5] dark:bg-[#18251C] text-sm font-mono tabular-nums"
                  />
                </div>
                <div>
                  <label htmlFor="dedication-note" className="block text-xs font-medium text-[#5A6B5D] dark:text-[#9CB0A1] mb-1">
                    Batch Dedication / Team Name (Optional)
                  </label>
                  <input
                    id="dedication-note"
                    type="text"
                    placeholder="e.g. Q4 Engineering Offset"
                    value={dedication}
                    onChange={(e) => setDedication(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DDD0] dark:border-[#2B3F31] bg-[#F7F8F5] dark:bg-[#18251C] text-sm"
                  />
                </div>
              </div>

              <div className="pt-2 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-medium text-[#5A6B5D] dark:text-[#9CB0A1]">
                    Attach Planting Photos (Optional)
                  </span>
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D4DDD0] dark:border-[#2B3F31] hover:bg-[#F1F4EE] dark:hover:bg-[#18251C] text-xs font-semibold cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload Photos</span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={async (e) => {
                        const files = e.target.files;
                        if (!files?.length) return;
                        setUploadError(null);
                        try {
                          const processed = await processImageFiles(files);
                          setUploadedPhotos((prev) => [...prev, ...processed.map((p) => p.dataUrl)]);
                        } catch (err: unknown) {
                          setUploadError(err instanceof Error ? err.message : 'Could not process uploaded photo.');
                        } finally {
                          e.target.value = '';
                        }
                      }}
                      className="hidden"
                    />
                  </label>
                </div>

                {uploadError && (
                  <p role="alert" className="text-xs text-[#B91C1C] dark:text-[#FCA5A5]">
                    {uploadError}
                  </p>
                )}

                {uploadedPhotos.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {uploadedPhotos.map((src, idx) => (
                      <div key={idx} className="relative w-16 h-16 rounded-lg overflow-hidden border border-[#D4DDD0] dark:border-[#2B3F31]">
                        <img src={src} alt={`Planting upload ${idx + 1}`} className="w-full h-full object-cover" />
                        <button
                          type="button"
                          aria-label="Remove uploaded planting photo"
                          onClick={() => setUploadedPhotos((prev) => prev.filter((_, i) => i !== idx))}
                          className="absolute top-0.5 right-0.5 p-0.5 rounded bg-black/70 text-white cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Summary Panel */}
          <div className="lg:col-span-4">
            <div className="sticky top-24 rounded-2xl border border-[#E2E7DD] dark:border-[#243529] bg-[#FFFFFF] dark:bg-[#121C15] p-6 space-y-5">
              <div className="flex items-center gap-2">
                <Sprout className="w-5 h-5 text-[#1B5E20] dark:text-[#A3E635]" />
                <h2 className="font-display text-lg font-bold text-[#141F16] dark:text-[#F2F6F3]">
                  Estimated Offset Summary
                </h2>
              </div>

              <div className="space-y-3 text-sm pt-3 border-t border-[#E2E7DD] dark:border-[#243529]">
                <div className="flex justify-between">
                  <span className="text-[#5A6B5D] dark:text-[#9CB0A1]">Species</span>
                  <span className="font-semibold">{selectedSpecies.commonName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5A6B5D] dark:text-[#9CB0A1]">Corridor</span>
                  <span className="font-semibold text-right">{selectedSite.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5A6B5D] dark:text-[#9CB0A1]">Quantity</span>
                  <span className="font-mono font-semibold tabular-nums">{safeQty}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5A6B5D] dark:text-[#9CB0A1]">Annual CO₂ Rate</span>
                  <span className="font-mono font-semibold tabular-nums">{annualOffsetKg} kg/yr</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5A6B5D] dark:text-[#9CB0A1]">20-Year Verified CO₂</span>
                  <span className="font-mono font-bold tabular-nums text-[#1B5E20] dark:text-[#A3E635]">
                    {twentyYearOffsetTons} tons
                  </span>
                </div>
              </div>

              <div className="pt-4 border-t border-[#E2E7DD] dark:border-[#243529] flex items-baseline justify-between">
                <span className="text-xs font-medium text-[#5A6B5D] dark:text-[#9CB0A1]">Sponsorship Total</span>
                <span className="font-display text-2xl font-bold tabular-nums text-[#141F16] dark:text-[#F2F6F3]">
                  ${estimatedCost.toFixed(2)}
                </span>
              </div>

              <button
                type="submit"
                className="w-full py-3 px-5 rounded-xl bg-[#1B5E20] hover:bg-[#144718] text-white dark:bg-[#84CC16] dark:hover:bg-[#A3E635] dark:text-[#0B120D] text-sm font-semibold cursor-pointer transition-colors min-h-[44px]"
              >
                Confirm Planting & Mint Digital Twins
              </button>

              <p className="text-[11px] text-[#5A6B5D] dark:text-[#9CB0A1] leading-relaxed">
                Includes GPS geotagging, 3-year survival monitoring, LoRaWAN site telemetry, and QR certificate.
              </p>
            </div>
          </div>
        </form>
      )}
    </WorkspaceShell>
  );
}
