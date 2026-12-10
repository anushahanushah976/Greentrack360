import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { AppRoute } from '../types/greentrack';

export function Navbar() {
  const { route, setRoute, t, theme, toggleTheme, language, toggleLanguage } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems: Array<{ route: AppRoute; label: string }> = [
    { route: 'landing', label: t('navOverview') },
    { route: 'dashboard', label: t('navDashboard') },
    { route: 'map', label: t('navMap') },
    { route: 'calculator', label: t('navCalculator') },
    { route: 'reports', label: t('navReports') },
  ];

  const handleNav = (target: AppRoute) => {
    setRoute(target);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="no-print sticky top-0 z-40 border-b border-[#E2E7DD] dark:border-[#243529] bg-[#F7F8F5]/95 dark:bg-[#0B120D]/95 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-element wordmark */}
        <button
          type="button"
          onClick={() => handleNav('landing')}
          className="font-display text-lg font-bold tracking-tight text-[#1B5E20] dark:text-[#A3E635] whitespace-nowrap shrink-0 cursor-pointer"
        >
          {t('brand')}
        </button>

        {/* Zone 2: 5 concise single-line navigation links */}
        <nav aria-label="Primary Navigation" className="hidden md:flex items-center gap-7">
          {navItems.map((item) => {
            const active = route === item.route;
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => handleNav(item.route)}
                className={`text-sm font-medium whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                  active
                    ? 'border-[#1B5E20] dark:border-[#84CC16] text-[#141F16] dark:text-[#F2F6F3]'
                    : 'border-transparent text-[#4B5B4E] dark:text-[#A7B8AC] hover:text-[#141F16] dark:hover:text-[#F2F6F3]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary CTA on desktop + mobile drawer button */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleNav('plant')}
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-sm font-semibold rounded-lg bg-[#1B5E20] hover:bg-[#144718] text-white dark:bg-[#84CC16] dark:hover:bg-[#A3E635] dark:text-[#0B120D] transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
          >
            {t('navPlant')}
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-[#E2E7DD] dark:border-[#243529] text-[#141F16] dark:text-[#F2F6F3]"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#E2E7DD] dark:border-[#243529] bg-[#FFFFFF] dark:bg-[#121C15] px-4 py-4 space-y-2">
          <div className="grid grid-cols-2 gap-2">
            {[
              ...navItems,
              { route: 'tree-profile' as AppRoute, label: t('navTreeProfile') },
              { route: 'scanner' as AppRoute, label: t('navScanner') },
              { route: 'community' as AppRoute, label: t('navCommunity') },
              { route: 'plant' as AppRoute, label: t('navPlant') },
              { route: 'about' as AppRoute, label: t('navAbout') },
              { route: 'auth' as AppRoute, label: t('navSignIn') },
            ].map((item) => (
              <button
                key={item.route}
                type="button"
                onClick={() => handleNav(item.route)}
                className={`text-left px-3 py-2.5 rounded-lg text-sm font-medium min-h-[44px] ${
                  route === item.route
                    ? 'bg-[#1B5E20]/10 text-[#1B5E20] dark:bg-[#84CC16]/15 dark:text-[#A3E635]'
                    : 'text-[#39483C] dark:text-[#B9C8BD] hover:bg-[#F1F4EE] dark:hover:bg-[#18251C]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
          <div className="pt-3 border-t border-[#E2E7DD] dark:border-[#243529] flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={toggleTheme}
              className="flex-1 px-3 py-2.5 rounded-lg border border-[#E2E7DD] dark:border-[#243529] text-sm font-medium text-[#141F16] dark:text-[#F2F6F3] min-h-[44px]"
            >
              {theme === 'light' ? 'Dark Mode' : 'Light Mode'}
            </button>
            <button
              type="button"
              onClick={toggleLanguage}
              className="flex-1 px-3 py-2.5 rounded-lg border border-[#E2E7DD] dark:border-[#243529] text-sm font-medium text-[#141F16] dark:text-[#F2F6F3] min-h-[44px]"
            >
              {language === 'en' ? 'हिन्दी (Hindi)' : 'English'}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
