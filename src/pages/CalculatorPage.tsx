import React, { useMemo, useState } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { ArrowRight, Check } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { WorkspaceShell } from '../components/WorkspaceShell';

export function CalculatorPage() {
  const { setAnnualFootprintTons, setPrefillPlantCount, setRoute, showToast, t } = useApp();

  const [weeklyKm, setWeeklyKm] = useState(140);
  const [fuelType, setFuelType] = useState<'gasoline' | 'hybrid' | 'ev' | 'transit'>('gasoline');
  const [monthlyKwh, setMonthlyKwh] = useState(280);
  const [gridType, setGridType] = useState<'standard' | 'mixed' | 'solar'>('standard');
  const [diet, setDiet] = useState<'vegan' | 'vegetarian' | 'balanced' | 'meat'>('balanced');
  const [shortFlights, setShortFlights] = useState(2);
  const [longFlights, setLongFlights] = useState(1);
  const [savedFlag, setSavedFlag] = useState(false);

  const calculation = useMemo(() => {
    const travelFactor = { gasoline: 0.19, hybrid: 0.11, ev: 0.05, transit: 0.04 }[fuelType];
    const travelTons = (weeklyKm * 52 * travelFactor) / 1000;

    const gridFactor = { standard: 0.52, mixed: 0.28, solar: 0.05 }[gridType];
    const electricityTons = (monthlyKwh * 12 * gridFactor) / 1000;

    const dietTons = { vegan: 1.1, vegetarian: 1.5, balanced: 2.1, meat: 3.1 }[diet];

    const flightTons = shortFlights * 0.25 + longFlights * 1.15;

    const totalTons = Number((travelTons + electricityTons + dietTons + flightTons).toFixed(2));
    // Each mature native tree offsets ~24.5 kg/yr (~0.098 t over 4-year active establishment horizon)
    const treesNeededAnnual = Math.max(1, Math.ceil((totalTons * 1000) / 24.5));

    return {
      travelTons: Number(travelTons.toFixed(2)),
      electricityTons: Number(electricityTons.toFixed(2)),
      dietTons: Number(dietTons.toFixed(2)),
      flightTons: Number(flightTons.toFixed(2)),
      totalTons,
      treesNeededAnnual,
      breakdown: [
        { category: 'Travel', tons: Number(travelTons.toFixed(2)) },
        { category: 'Electricity', tons: Number(electricityTons.toFixed(2)) },
        { category: 'Diet', tons: Number(dietTons.toFixed(2)) },
        { category: 'Flights', tons: Number(flightTons.toFixed(2)) },
      ],
    };
  }, [weeklyKm, fuelType, monthlyKwh, gridType, diet, shortFlights, longFlights]);

  const handleSaveToBudget = () => {
    setAnnualFootprintTons(calculation.totalTons);
    setSavedFlag(true);
    showToast(`Carbon Budget Meter updated to ${calculation.totalTons} t/yr`);
    window.setTimeout(() => setSavedFlag(false), 2000);
  };

  return (
    <WorkspaceShell title={t('calculatorTitle')} breadcrumb="GreenTrack 360 / Carbon Calculator">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Inputs Panel */}
        <div className="lg:col-span-7 rounded-2xl border border-[#E2E7DD] dark:border-[#243529] bg-[#FFFFFF] dark:bg-[#121C15] p-6 space-y-6">
          {/* Travel */}
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <label htmlFor="calc-km" className="text-sm font-semibold text-[#141F16] dark:text-[#F2F6F3]">
                Weekly Commute & Driving Distance
              </label>
              <span className="font-mono text-sm font-bold tabular-nums text-[#1B5E20] dark:text-[#A3E635]">
                {weeklyKm} km/week
              </span>
            </div>
            <input
              id="calc-km"
              type="range"
              min={0}
              max={600}
              step={10}
              value={weeklyKm}
              onChange={(e) => setWeeklyKm(Number(e.target.value))}
              className="w-full accent-[#1B5E20] dark:accent-[#84CC16] cursor-pointer"
            />
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(
                [
                  { id: 'gasoline', label: 'Gasoline Car' },
                  { id: 'hybrid', label: 'Hybrid' },
                  { id: 'ev', label: 'Electric EV' },
                  { id: 'transit', label: 'Public Transit' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setFuelType(opt.id)}
                  className={`py-2 px-3 rounded-lg text-xs font-medium cursor-pointer ${
                    fuelType === opt.id
                      ? 'bg-[#1B5E20] text-white dark:bg-[#84CC16] dark:text-[#0B120D]'
                      : 'border border-[#E2E7DD] dark:border-[#243529] hover:bg-[#F1F4EE] dark:hover:bg-[#18251C]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Electricity */}
          <div className="pt-5 border-t border-[#E2E7DD] dark:border-[#243529] space-y-3">
            <div className="flex justify-between items-center">
              <label htmlFor="calc-kwh" className="text-sm font-semibold text-[#141F16] dark:text-[#F2F6F3]">
                Monthly Household Electricity
              </label>
              <span className="font-mono text-sm font-bold tabular-nums text-[#1B5E20] dark:text-[#A3E635]">
                {monthlyKwh} kWh/mo
              </span>
            </div>
            <input
              id="calc-kwh"
              type="range"
              min={50}
              max={1200}
              step={10}
              value={monthlyKwh}
              onChange={(e) => setMonthlyKwh(Number(e.target.value))}
              className="w-full accent-[#1B5E20] dark:accent-[#84CC16] cursor-pointer"
            />
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'standard', label: 'Standard Grid' },
                  { id: 'mixed', label: 'Mixed Clean' },
                  { id: 'solar', label: 'Rooftop Solar' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setGridType(opt.id)}
                  className={`py-2 px-3 rounded-lg text-xs font-medium cursor-pointer ${
                    gridType === opt.id
                      ? 'bg-[#1B5E20] text-white dark:bg-[#84CC16] dark:text-[#0B120D]'
                      : 'border border-[#E2E7DD] dark:border-[#243529] hover:bg-[#F1F4EE] dark:hover:bg-[#18251C]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Diet */}
          <div className="pt-5 border-t border-[#E2E7DD] dark:border-[#243529] space-y-3">
            <p className="text-sm font-semibold text-[#141F16] dark:text-[#F2F6F3]">Daily Diet Pattern</p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(
                [
                  { id: 'vegan', label: 'Plant-Based' },
                  { id: 'vegetarian', label: 'Vegetarian' },
                  { id: 'balanced', label: 'Balanced' },
                  { id: 'meat', label: 'High-Meat' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setDiet(opt.id)}
                  className={`py-2 px-3 rounded-lg text-xs font-medium cursor-pointer ${
                    diet === opt.id
                      ? 'bg-[#1B5E20] text-white dark:bg-[#84CC16] dark:text-[#0B120D]'
                      : 'border border-[#E2E7DD] dark:border-[#243529] hover:bg-[#F1F4EE] dark:hover:bg-[#18251C]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Flights */}
          <div className="pt-5 border-t border-[#E2E7DD] dark:border-[#243529] grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="short-flights" className="block text-xs font-medium text-[#5A6B5D] dark:text-[#9CB0A1] mb-1">
                Short-Haul Flights / Year (&lt; 3 hrs)
              </label>
              <input
                id="short-flights"
                type="number"
                min={0}
                max={40}
                value={shortFlights}
                onChange={(e) => setShortFlights(Math.max(0, Number(e.target.value)))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DDD0] dark:border-[#2B3F31] bg-[#F7F8F5] dark:bg-[#18251C] text-sm font-mono tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="long-flights" className="block text-xs font-medium text-[#5A6B5D] dark:text-[#9CB0A1] mb-1">
                Long-Haul Flights / Year (&gt; 3 hrs)
              </label>
              <input
                id="long-flights"
                type="number"
                min={0}
                max={30}
                value={longFlights}
                onChange={(e) => setLongFlights(Math.max(0, Number(e.target.value)))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DDD0] dark:border-[#2B3F31] bg-[#F7F8F5] dark:bg-[#18251C] text-sm font-mono tabular-nums"
              />
            </div>
          </div>
        </div>

        {/* Output & Offset Recommendation Panel */}
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-2xl border border-[#E2E7DD] dark:border-[#243529] bg-[#FFFFFF] dark:bg-[#121C15] p-6 space-y-5">
            <div>
              <p className="text-xs font-medium text-[#5A6B5D] dark:text-[#9CB0A1]">Estimated Annual Footprint</p>
              <p className="mt-1 font-display text-4xl font-bold tabular-nums text-[#141F16] dark:text-[#F2F6F3]">
                {calculation.totalTons} <span className="text-lg font-medium">tons CO₂/yr</span>
              </p>
            </div>

            <div className="p-4 rounded-xl bg-[#1B5E20]/8 dark:bg-[#84CC16]/12 border border-[#1B5E20]/20 dark:border-[#84CC16]/25">
              <p className="text-xs font-medium text-[#1B5E20] dark:text-[#A3E635]">
                Trees Needed for Annual Neutrality
              </p>
              <p className="mt-1 font-display text-3xl font-bold tabular-nums text-[#141F16] dark:text-[#F2F6F3]">
                {calculation.treesNeededAnnual} native trees
              </p>
              <p className="mt-1 text-xs text-[#4B5B4E] dark:text-[#B0C1B4]">
                Based on verified 24.5 kg/yr average absorption at maturity
              </p>
            </div>

            <div className="h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={calculation.breakdown} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#DCE3D7" opacity={0.4} />
                  <XAxis dataKey="category" tick={{ fontSize: 11 }} stroke="#6B7D6F" />
                  <YAxis tick={{ fontSize: 11 }} stroke="#6B7D6F" />
                  <Tooltip contentStyle={{ borderRadius: '12px', fontSize: '12px' }} />
                  <Bar dataKey="tons" name="Tons CO₂/yr" fill="#1B5E20" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="space-y-2.5 pt-2">
              <button
                type="button"
                onClick={handleSaveToBudget}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-[#1B5E20] dark:border-[#84CC16] text-[#1B5E20] dark:text-[#A3E635] text-xs font-semibold cursor-pointer min-h-[42px]"
              >
                {savedFlag ? <Check className="w-4 h-4" /> : null}
                <span>{savedFlag ? 'Saved to Carbon Budget Meter' : 'Save Footprint to Dashboard Meter'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setAnnualFootprintTons(calculation.totalTons);
                  setPrefillPlantCount(Math.min(1000, calculation.treesNeededAnnual));
                  setRoute('plant');
                }}
                className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#1B5E20] hover:bg-[#144718] text-white dark:bg-[#84CC16] dark:hover:bg-[#A3E635] dark:text-[#0B120D] text-xs font-semibold cursor-pointer min-h-[44px]"
              >
                <span>Plant {calculation.treesNeededAnnual} Trees to Offset</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </WorkspaceShell>
  );
}
