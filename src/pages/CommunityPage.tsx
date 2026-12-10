import React, { useMemo, useState } from 'react';
import { Award, Flame, Search, Sprout, Trees, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { WorkspaceShell } from '../components/WorkspaceShell';

export function CommunityPage() {
  const { leaderboard, challenges, user, userPlantedCount, setRoute, t } = useApp();
  const [category, setCategory] = useState<'planter' | 'company' | 'campus'>('planter');
  const [search, setSearch] = useState('');

  const filteredBoard = useMemo(() => {
    const q = search.trim().toLowerCase();
    return leaderboard.filter((entry) => {
      if (entry.category !== category) return false;
      if (q && !entry.name.toLowerCase().includes(q) && !entry.location.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [leaderboard, category, search]);

  const badges = [
    {
      name: 'Seedling',
      requirement: 'Plant your first tree',
      unlocked: userPlantedCount >= 1,
      Icon: Sprout,
    },
    {
      name: 'Sapling',
      requirement: 'Plant 10 verified trees',
      unlocked: userPlantedCount >= 10,
      Icon: Trees,
    },
    {
      name: 'Canopy Steward',
      requirement: 'Maintain a 14-day climate streak',
      unlocked: user.streakDays >= 14,
      Icon: Award,
    },
    {
      name: 'Forest Guardian',
      requirement: 'Sponsor 25+ native trees',
      unlocked: userPlantedCount >= 25,
      Icon: ShieldCheck,
    },
  ];

  return (
    <WorkspaceShell title={t('communityTitle')} breadcrumb="GreenTrack 360 / Leaderboard & Gamification">
      {/* Streak & Badges Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 rounded-2xl border border-[#E2E7DD] dark:border-[#243529] bg-[#FFFFFF] dark:bg-[#121C15] p-6 flex flex-col justify-between space-y-4">
          <div>
            <p className="text-xs font-medium text-[#5A6B5D] dark:text-[#9CB0A1]">Active Climate Streak</p>
            <div className="mt-2 flex items-baseline gap-2">
              <Flame className="w-6 h-6 text-[#D97706]" aria-hidden="true" />
              <span className="font-display text-4xl font-bold tabular-nums text-[#141F16] dark:text-[#F2F6F3]">
                {user.streakDays}
              </span>
              <span className="text-sm text-[#5A6B5D] dark:text-[#9CB0A1]">days</span>
            </div>
            <p className="mt-2 text-xs text-[#4B5B4E] dark:text-[#B0C1B4]">
              You have planted {userPlantedCount} verified trees across active corridors.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setRoute('plant')}
            className="w-full py-2.5 px-4 rounded-xl bg-[#1B5E20] hover:bg-[#144718] text-white dark:bg-[#84CC16] dark:text-[#0B120D] text-xs font-semibold cursor-pointer"
          >
            Plant Trees to Extend Streak
          </button>
        </div>

        <div className="lg:col-span-8 rounded-2xl border border-[#E2E7DD] dark:border-[#243529] bg-[#FFFFFF] dark:bg-[#121C15] p-6 space-y-4">
          <h2 className="font-display text-lg font-bold text-[#141F16] dark:text-[#F2F6F3]">
            Earned Badges & Milestones
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {badges.map((b) => {
              const Icon = b.Icon;
              return (
                <div
                  key={b.name}
                  className={`p-4 rounded-xl border ${
                    b.unlocked
                      ? 'border-[#1B5E20]/35 dark:border-[#84CC16]/40 bg-[#1B5E20]/5 dark:bg-[#84CC16]/10'
                      : 'border-[#E2E7DD] dark:border-[#243529] opacity-60'
                  }`}
                >
                  <Icon
                    className={`w-5 h-5 ${
                      b.unlocked ? 'text-[#1B5E20] dark:text-[#A3E635]' : 'text-[#5A6B5D]'
                    }`}
                  />
                  <p className="mt-2 font-display text-sm font-bold text-[#141F16] dark:text-[#F2F6F3]">{b.name}</p>
                  <p className="text-xs text-[#5A6B5D] dark:text-[#9CB0A1] mt-0.5">{b.requirement}</p>
                  <p className="mt-2 text-[11px] font-semibold text-[#1B5E20] dark:text-[#A3E635]">
                    {b.unlocked ? 'Unlocked' : 'In Progress'}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Active Monthly Challenges */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {challenges.map((ch) => {
          const progress = Math.min(100, Math.round((userPlantedCount / ch.targetTrees) * 100));
          return (
            <div
              key={ch.id}
              className="rounded-2xl border border-[#E2E7DD] dark:border-[#243529] bg-[#FFFFFF] dark:bg-[#121C15] p-6 space-y-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-display text-base font-bold text-[#141F16] dark:text-[#F2F6F3]">{ch.title}</h3>
                  <p className="text-xs text-[#4B5B4E] dark:text-[#B0C1B4] mt-0.5">{ch.description}</p>
                </div>
                <span className="text-xs font-mono text-[#5A6B5D] dark:text-[#9CB0A1] whitespace-nowrap">
                  {ch.endsInDays}d left
                </span>
              </div>

              <div className="w-full h-2.5 rounded-full bg-[#EEF2EB] dark:bg-[#18251C] overflow-hidden">
                <div
                  className="h-full bg-[#1B5E20] dark:bg-[#84CC16] transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>

              <div className="flex justify-between text-xs font-mono tabular-nums text-[#5A6B5D] dark:text-[#9CB0A1]">
                <span>
                  {Math.min(userPlantedCount, ch.targetTrees)} / {ch.targetTrees} trees
                </span>
                <span>Reward: {ch.rewardBadge}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Leaderboard Table */}
      <div className="rounded-2xl border border-[#E2E7DD] dark:border-[#243529] bg-[#FFFFFF] dark:bg-[#121C15] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#EEF2EB] dark:bg-[#18251C]">
            {(
              [
                { id: 'planter', label: 'Top Planters' },
                { id: 'company', label: 'Companies' },
                { id: 'campus', label: 'Campuses' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCategory(tab.id)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  category === tab.id
                    ? 'bg-white dark:bg-[#121C15] text-[#141F16] dark:text-[#F2F6F3] shadow-sm'
                    : 'text-[#546557] dark:text-[#9CB0A1]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-[#5A6B5D] absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input
              type="search"
              aria-label="Filter leaderboard"
              placeholder="Search name or region..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-[#D4DDD0] dark:border-[#2B3F31] bg-[#F7F8F5] dark:bg-[#18251C] text-xs"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#E2E7DD] dark:border-[#243529] text-xs text-[#5A6B5D] dark:text-[#9CB0A1]">
                <th className="py-2.5 pr-4 font-medium">Rank</th>
                <th className="py-2.5 px-4 font-medium">Contributor</th>
                <th className="py-2.5 px-4 font-medium">Location</th>
                <th className="py-2.5 px-4 font-medium text-right">Trees</th>
                <th className="py-2.5 px-4 font-medium text-right">CO₂ Offset</th>
                <th className="py-2.5 pl-4 font-medium text-right">Badge</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E7DD] dark:divide-[#243529]">
              {filteredBoard.map((row) => (
                <tr key={row.id} className="hover:bg-[#F7F8F5] dark:hover:bg-[#18251C]">
                  <td className="py-3 pr-4 font-mono font-bold tabular-nums text-[#1B5E20] dark:text-[#A3E635]">
                    #{row.rank}
                  </td>
                  <td className="py-3 px-4 font-semibold text-[#141F16] dark:text-[#F2F6F3]">{row.name}</td>
                  <td className="py-3 px-4 text-xs text-[#5A6B5D] dark:text-[#9CB0A1]">{row.location}</td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums">{row.treesPlanted.toLocaleString()}</td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums text-[#1B5E20] dark:text-[#A3E635]">
                    {row.co2Tons} t
                  </td>
                  <td className="py-3 pl-4 text-right text-xs font-medium text-[#4B5B4E] dark:text-[#B0C1B4]">
                    {row.badge}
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
