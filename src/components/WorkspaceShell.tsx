import React from 'react';
import {
  LayoutDashboard,
  MapPin,
  TreePine,
  Sprout,
  Calculator,
  Trophy,
  FileCheck2,
  Info,
  UserCircle2,
  Sun,
  Moon,
  Languages,
  Bot,
  Building2,
  User,
  ScanLine,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { AppRoute } from '../types/greentrack';

interface WorkspaceShellProps {
  title: string;
  breadcrumb: string;
  children: React.ReactNode;
}

export function WorkspaceShell({ title, breadcrumb, children }: WorkspaceShellProps) {
  const {
    route,
    setRoute,
    t,
    theme,
    toggleTheme,
    language,
    toggleLanguage,
    workspaceMode,
    setWorkspaceMode,
    setAssistantOpen,
    user,
  } = useApp();

  const sidebarItems: Array<{ route: AppRoute; label: string; Icon: React.ElementType }> = [
    { route: 'dashboard', label: t('navDashboard'), Icon: LayoutDashboard },
    { route: 'map', label: t('navMap'), Icon: MapPin },
    { route: 'tree-profile', label: t('navTreeProfile'), Icon: TreePine },
    { route: 'scanner', label: t('navScanner'), Icon: ScanLine },
    { route: 'plant', label: t('navPlant'), Icon: Sprout },
    { route: 'calculator', label: t('navCalculator'), Icon: Calculator },
    { route: 'community', label: t('navCommunity'), Icon: Trophy },
    { route: 'reports', label: t('navReports'), Icon: FileCheck2 },
    { route: 'about', label: t('navAbout'), Icon: Info },
    { route: 'auth', label: user.signedIn ? user.name : t('navSignIn'), Icon: UserCircle2 },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
      <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 items-start">
        {/* Sidebar Navigation (240px on desktop) */}
        <aside className="no-print w-full lg:w-60 shrink-0 rounded-2xl border border-[#E2E7DD] dark:border-[#243529] bg-[#FFFFFF] dark:bg-[#121C15] p-3">
          <nav aria-label="Workspace Navigation" className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-1 gap-1">
            {sidebarItems.map((item) => {
              const Icon = item.Icon;
              const active = route === item.route;
              return (
                <button
                  key={item.route}
                  type="button"
                  onClick={() => {
                    setRoute(item.route);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer min-h-[42px] text-left ${
                    active
                      ? 'bg-[#1B5E20] text-white dark:bg-[#84CC16] dark:text-[#0B120D]'
                      : 'text-[#3B4A3E] dark:text-[#B4C4B8] hover:bg-[#F1F4EE] dark:hover:bg-[#18251C]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="mt-4 pt-4 border-t border-[#E2E7DD] dark:border-[#243529] space-y-2">
            {/* Workspace mode switch (Individual vs Corporate ESG) */}
            <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#F1F4EE] dark:bg-[#18251C]">
              <button
                type="button"
                onClick={() => setWorkspaceMode('individual')}
                className={`flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  workspaceMode === 'individual'
                    ? 'bg-white dark:bg-[#121C15] text-[#141F16] dark:text-[#F2F6F3] shadow-sm'
                    : 'text-[#546557] dark:text-[#9BB0A0]'
                }`}
              >
                <User className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Personal</span>
              </button>
              <button
                type="button"
                onClick={() => setWorkspaceMode('corporate')}
                className={`flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  workspaceMode === 'corporate'
                    ? 'bg-white dark:bg-[#121C15] text-[#141F16] dark:text-[#F2F6F3] shadow-sm'
                    : 'text-[#546557] dark:text-[#9BB0A0]'
                }`}
              >
                <Building2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>ESG</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => setAssistantOpen(true)}
              className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border border-[#1B5E20]/25 dark:border-[#84CC16]/30 text-sm font-semibold text-[#1B5E20] dark:text-[#A3E635] hover:bg-[#1B5E20]/5 dark:hover:bg-[#84CC16]/10 transition-colors cursor-pointer min-h-[42px]"
            >
              <Bot className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="truncate">{t('askAssistant')}</span>
            </button>
          </div>
        </aside>

        {/* Main Content Viewport */}
        <main className="flex-1 min-w-0 w-full space-y-6">
          {/* Workspace Context Bar */}
          <div className="no-print flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#E2E7DD] dark:border-[#243529]">
            <div>
              <p className="text-xs font-medium text-[#5A6B5D] dark:text-[#9CB0A1]">{breadcrumb}</p>
              <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#141F16] dark:text-[#F2F6F3]">
                {title}
              </h1>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={toggleTheme}
                aria-label="Toggle Light or Dark mode"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#E2E7DD] dark:border-[#243529] bg-[#FFFFFF] dark:bg-[#121C15] text-xs font-medium text-[#3B4A3E] dark:text-[#D1DFD4] hover:bg-[#F1F4EE] dark:hover:bg-[#18251C] cursor-pointer min-h-[40px] whitespace-nowrap"
              >
                {theme === 'light' ? (
                  <>
                    <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t('themeDark')}</span>
                  </>
                ) : (
                  <>
                    <Sun className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t('themeLight')}</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={toggleLanguage}
                aria-label="Switch Language"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#E2E7DD] dark:border-[#243529] bg-[#FFFFFF] dark:bg-[#121C15] text-xs font-medium text-[#3B4A3E] dark:text-[#D1DFD4] hover:bg-[#F1F4EE] dark:hover:bg-[#18251C] cursor-pointer min-h-[40px] whitespace-nowrap"
              >
                <Languages className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{language === 'en' ? 'हिन्दी' : 'English'}</span>
              </button>
            </div>
          </div>

          {children}
        </main>
      </div>
    </div>
  );
}
