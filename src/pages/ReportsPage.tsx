import React from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Download, Printer, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { WorkspaceShell } from '../components/WorkspaceShell';

export function ReportsPage() {
  const { user, userPlantedCount, userOffsetTons, sites, monthlyImpact, showToast, t } = useApp();

  const certId = `GT360-CERT-2026-${user.name.slice(0, 3).toUpperCase()}-8841`;

  const handleDownloadMonthlyCsv = () => {
    const header = ['Month,Trees Planted,CO2 Offset (kg),Survival Rate (%)'];
    const rows = monthlyImpact.map(
      (m) => `${m.month},${m.treesPlanted},${m.co2OffsetKg},${m.survivalRate}`
    );
    const blob = new Blob([[...header, ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'greentrack360-monthly-impact-2026.csv';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Monthly impact CSV downloaded');
  };

  return (
    <WorkspaceShell title={t('reportsTitle')} breadcrumb="GreenTrack 360 / Reports & Certificates">
      {/* Action Bar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-[#4B5B4E] dark:text-[#B0C1B4]">
          Print or export official carbon offset certificates and monthly corridor telemetry reports.
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1B5E20] hover:bg-[#144718] text-white dark:bg-[#84CC16] dark:text-[#0B120D] text-xs font-semibold cursor-pointer min-h-[40px]"
          >
            <Printer className="w-4 h-4" />
            <span>Download / Print PDF Certificate</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadMonthlyCsv}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#E2E7DD] dark:border-[#243529] bg-[#FFFFFF] dark:bg-[#121C15] text-xs font-semibold cursor-pointer min-h-[40px]"
          >
            <Download className="w-4 h-4" />
            <span>Export Monthly CSV</span>
          </button>
        </div>
      </div>

      {/* Printable PDF-Style Offset Certificate */}
      <section className="print-certificate rounded-2xl border-2 border-[#1B5E20]/30 dark:border-[#84CC16]/35 bg-[#FFFFFF] dark:bg-[#121C15] p-8 sm:p-10 space-y-8">
        <div className="flex flex-wrap items-start justify-between gap-6 pb-6 border-b border-[#E2E7DD] dark:border-[#243529]">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-[#1B5E20] dark:text-[#A3E635] font-display font-bold text-lg">
              <ShieldCheck className="w-5 h-5" />
              <span>GreenTrack 360 Verified Carbon Registry</span>
            </div>
            <p className="text-xs font-mono text-[#5A6B5D] dark:text-[#9CB0A1]">
              Certificate Serial: {certId}
            </p>
          </div>
          <div className="p-2 bg-white rounded-lg border border-[#E2E7DD]">
            <QRCodeSVG value={`https://greentrack360.app/verify/${certId}`} size={76} fgColor="#1B5E20" />
          </div>
        </div>

        <div className="space-y-3 max-w-2xl">
          <p className="text-xs font-medium text-[#5A6B5D] dark:text-[#9CB0A1]">
            Certificate of Verified Reforestation & Carbon Sequestration
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#141F16] dark:text-[#F2F6F3]">
            {user.name}
          </h2>
          <p className="text-sm text-[#4B5B4E] dark:text-[#B0C1B4]">
            Organization: <span className="font-semibold text-[#141F16] dark:text-[#F2F6F3]">{user.organization}</span> · Role: {user.role}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 py-6 border-y border-[#E2E7DD] dark:border-[#243529]">
          <div>
            <p className="text-xs text-[#5A6B5D] dark:text-[#9CB0A1]">Verified Trees Sponsored</p>
            <p className="mt-1 font-display text-2xl font-bold tabular-nums text-[#141F16] dark:text-[#F2F6F3]">
              {userPlantedCount} Native Saplings
            </p>
          </div>
          <div>
            <p className="text-xs text-[#5A6B5D] dark:text-[#9CB0A1]">Verified CO₂ Offset Portfolio</p>
            <p className="mt-1 font-display text-2xl font-bold tabular-nums text-[#1B5E20] dark:text-[#A3E635]">
              {userOffsetTons} Metric Tons
            </p>
          </div>
          <div>
            <p className="text-xs text-[#5A6B5D] dark:text-[#9CB0A1]">Verification Standard</p>
            <p className="mt-1 font-display text-lg font-bold text-[#141F16] dark:text-[#F2F6F3]">
              IoT + Sentinel-2 NDVI
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 text-xs text-[#5A6B5D] dark:text-[#9CB0A1]">
          <span>Issued: December 10, 2026</span>
          <span className="font-mono">Ledger Proof: 0x9f4a2d7c81e53b0a6f19c4d8e2b7a105f3c8e621</span>
        </div>
      </section>

      {/* Monthly Impact Report Table */}
      <section className="no-print rounded-2xl border border-[#E2E7DD] dark:border-[#243529] bg-[#FFFFFF] dark:bg-[#121C15] p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-lg font-bold text-[#141F16] dark:text-[#F2F6F3]">
            Annual Corridor Impact & Biodiversity Summary
          </h3>
          <span className="text-xs text-[#5A6B5D] dark:text-[#9CB0A1]">2026 Audit Cycle</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#E2E7DD] dark:border-[#243529] text-xs text-[#5A6B5D] dark:text-[#9CB0A1]">
                <th className="py-2.5 pr-4 font-medium">Restoration Corridor</th>
                <th className="py-2.5 px-4 font-medium">Climate Zone</th>
                <th className="py-2.5 px-4 font-medium text-right">Trees</th>
                <th className="py-2.5 px-4 font-medium text-right">Survival</th>
                <th className="py-2.5 pl-4 font-medium text-right">Biodiversity Index</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E7DD] dark:divide-[#243529]">
              {sites.map((s) => (
                <tr key={s.id} className="hover:bg-[#F7F8F5] dark:hover:bg-[#18251C]">
                  <td className="py-3 pr-4 font-semibold text-[#141F16] dark:text-[#F2F6F3]">{s.name}</td>
                  <td className="py-3 px-4 text-xs text-[#5A6B5D] dark:text-[#9CB0A1]">{s.climateZone}</td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums">{s.totalTrees.toLocaleString()}</td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums">{s.survivalRate}%</td>
                  <td className="py-3 pl-4 text-right font-mono tabular-nums text-[#1B5E20] dark:text-[#A3E635]">
                    {s.biodiversityIndex} / 10
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </WorkspaceShell>
  );
}
