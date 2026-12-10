import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, MapPin, Sun, Moon, Languages, Bot, ShieldCheck, ScanLine } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ResilientImage } from '../components/ResilientImage';

function AnimatedCounter({ target, suffix = '', decimals = 0 }: { target: number; suffix?: string; decimals?: number }) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    let frameId: number;
    const duration = 900;
    const start = performance.now();

    const step = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(target * eased);
      if (progress < 1) {
        frameId = requestAnimationFrame(step);
      }
    };

    frameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frameId);
  }, [target]);

  return (
    <span className="font-display font-bold tabular-nums">
      {decimals > 0 ? value.toFixed(decimals) : Math.round(value).toLocaleString()}
      {suffix}
    </span>
  );
}

export function LandingPage() {
  const { setRoute, sites, trees, t, theme, toggleTheme, language, toggleLanguage, setAssistantOpen } = useApp();

  const totalTreesPlanted = sites.reduce((acc, s) => acc + s.totalTrees, 0) + trees.length;

  const steps = [
    { title: t('step1Title'), desc: t('step1Desc') },
    { title: t('step2Title'), desc: t('step2Desc') },
    { title: t('step3Title'), desc: t('step3Desc') },
    { title: t('step4Title'), desc: t('step4Desc') },
  ];

  const testimonials = [
    {
      quote:
        'Before GreenTrack 360, annual survival audits took four months of manual spreadsheets. With LoRaWAN moisture alerts and digital twin tags, our Kodagu watershed cohort improved third-year sapling survival from 76% to 95.4%.',
      name: 'Dr. Kavita Nair',
      role: 'Lead Watershed Ecologist',
      org: 'Sahyadri Restoration Trust',
      avatar: '/src/assets/images/planter_portrait_1796910432108.jpg',
    },
    {
      quote:
        'Our sustainability team needed verifiable Scope 3 offset records instead of generic bulk receipts. Every employee can scan their tree QR code, inspect growth curves, and export board-ready ESG statements.',
      name: 'Arjun Menon',
      role: 'VP of Sustainability',
      org: 'TerraPulse Labs',
      avatar: '',
    },
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Split */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-10 lg:pt-14 lg:pb-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="lg:col-span-6 flex flex-col justify-between py-2"
          >
            <div className="space-y-6">
              <p className="text-xs font-medium text-[#1B5E20] dark:text-[#A3E635]">
                Verified Reforestation · LoRaWAN Soil Telemetry · Satellite NDVI
              </p>
              <h1
                className="font-display font-bold tracking-tight text-[#141F16] dark:text-[#F2F6F3] leading-[1.08]"
                style={{ fontSize: 'clamp(2.25rem, 4vw, 3.75rem)', textWrap: 'balance' }}
              >
                {t('heroTitle')}
              </h1>
              <p className="text-base sm:text-lg text-[#435346] dark:text-[#B4C4B8] max-w-xl leading-relaxed">
                {t('heroSubtitle')}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setRoute('plant')}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#1B5E20] hover:bg-[#144718] text-white dark:bg-[#84CC16] dark:hover:bg-[#A3E635] dark:text-[#0B120D] text-sm font-semibold transition-colors cursor-pointer min-h-[44px] whitespace-nowrap"
                >
                  <span>{t('heroPrimaryCta')}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setRoute('map')}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-[#D4DDD0] dark:border-[#2B3F31] bg-[#FFFFFF] dark:bg-[#121C15] hover:bg-[#F1F4EE] dark:hover:bg-[#18251C] text-[#141F16] dark:text-[#F2F6F3] text-sm font-semibold transition-colors cursor-pointer min-h-[44px] whitespace-nowrap"
                >
                  <MapPin className="w-4 h-4 text-[#1B5E20] dark:text-[#84CC16]" aria-hidden="true" />
                  <span>{t('heroSecondaryCta')}</span>
                </button>
              </div>
            </div>

            {/* Hero Utility Controls below fold / actions */}
            <div className="mt-8 pt-6 border-t border-[#E2E7DD] dark:border-[#243529] flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={toggleTheme}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#E2E7DD] dark:border-[#243529] bg-[#FFFFFF] dark:bg-[#121C15] text-xs font-medium text-[#3B4A3E] dark:text-[#C5D4C9] cursor-pointer min-h-[38px]"
              >
                {theme === 'light' ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
                <span>{theme === 'light' ? 'Dark Mode' : 'Light Mode'}</span>
              </button>
              <button
                type="button"
                onClick={toggleLanguage}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#E2E7DD] dark:border-[#243529] bg-[#FFFFFF] dark:bg-[#121C15] text-xs font-medium text-[#3B4A3E] dark:text-[#C5D4C9] cursor-pointer min-h-[38px]"
              >
                <Languages className="w-3.5 h-3.5" />
                <span>{language === 'en' ? 'Switch to हिन्दी' : 'Switch to English'}</span>
              </button>
              <button
                type="button"
                onClick={() => setAssistantOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#1B5E20]/25 dark:border-[#84CC16]/30 bg-[#FFFFFF] dark:bg-[#121C15] text-xs font-semibold text-[#1B5E20] dark:text-[#A3E635] cursor-pointer min-h-[38px]"
              >
                <Bot className="w-3.5 h-3.5" />
                <span>{t('askAssistant')}</span>
              </button>
              <button
                type="button"
                onClick={() => setRoute('scanner')}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#E2E7DD] dark:border-[#243529] bg-[#FFFFFF] dark:bg-[#121C15] text-xs font-semibold text-[#141F16] dark:text-[#F2F6F3] cursor-pointer min-h-[38px]"
              >
                <ScanLine className="w-3.5 h-3.5 text-[#1B5E20] dark:text-[#A3E635]" />
                <span>{t('navScanner')}</span>
              </button>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.99 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-6 relative rounded-2xl overflow-hidden border border-[#E2E7DD] dark:border-[#243529] min-h-[280px] sm:min-h-[360px]"
          >
            <ResilientImage
              src="/src/assets/images/hero_forest_canopy_1796910428818.jpg"
              alt="Aerial view of a misty restored forest canopy monitored by GreenTrack 360"
              className="w-full h-full lg:h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent pointer-events-none" />
            <div className="absolute bottom-4 left-4 right-4 sm:bottom-6 sm:left-6 sm:right-6 flex flex-wrap items-end justify-between gap-4 text-white">
              <div>
                <p className="text-xs text-white/80">Live Watershed · Western Ghats</p>
                <p className="font-display text-lg font-semibold">NDVI Canopy Index 0.78 (+0.50 since 2022)</p>
              </div>
              <button
                type="button"
                onClick={() => setRoute('tree-profile')}
                className="px-3.5 py-2 rounded-lg bg-white/15 hover:bg-white/25 backdrop-blur-md text-xs font-semibold text-white border border-white/25 cursor-pointer whitespace-nowrap"
              >
                Inspect Sample Digital Twin
              </button>
            </div>
          </motion.div>
        </div>

        {/* Full-Width 4-Column Animated KPI Strip */}
        <div className="mt-10 grid grid-cols-2 lg:grid-cols-4 gap-4 border border-[#E2E7DD] dark:border-[#243529] rounded-2xl bg-[#FFFFFF] dark:bg-[#121C15] p-6">
          <div className="space-y-1">
            <p className="text-xs font-medium text-[#546557] dark:text-[#9CB0A1]">{t('kpiTrees')}</p>
            <p className="text-2xl sm:text-3xl text-[#141F16] dark:text-[#F2F6F3]">
              <AnimatedCounter target={totalTreesPlanted} suffix="+" />
            </p>
          </div>
          <div className="space-y-1">
            <p className="text-xs font-medium text-[#546557] dark:text-[#9CB0A1]">{t('kpiOffset')}</p>
            <p className="text-2xl sm:text-3xl text-[#1B5E20] dark:text-[#A3E635]">
              <AnimatedCounter target={3412} suffix=" t" />
            </p>
          </div>
          <div className="space-y-1">
            <p className="text-xs font-medium text-[#546557] dark:text-[#9CB0A1]">{t('kpiSurvival')}</p>
            <p className="text-2xl sm:text-3xl text-[#141F16] dark:text-[#F2F6F3]">
              <AnimatedCounter target={94.2} suffix="%" decimals={1} />
            </p>
          </div>
          <div className="space-y-1">
            <p className="text-xs font-medium text-[#546557] dark:text-[#9CB0A1]">{t('kpiPlanters')}</p>
            <p className="text-2xl sm:text-3xl text-[#141F16] dark:text-[#F2F6F3]">
              <AnimatedCounter target={4890} suffix="+" />
            </p>
          </div>
        </div>
      </section>

      {/* How It Works in 4 Steps */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 border-t border-[#E2E7DD] dark:border-[#243529]">
        <div className="max-w-2xl mb-8">
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#141F16] dark:text-[#F2F6F3]" style={{ textWrap: 'balance' }}>
            {t('howItWorksTitle')}
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {steps.map((step) => (
            <div
              key={step.title}
              className="rounded-2xl border border-[#E2E7DD] dark:border-[#243529] bg-[#FFFFFF] dark:bg-[#121C15] p-6 space-y-2.5"
            >
              <h3 className="font-display text-base font-bold text-[#1B5E20] dark:text-[#A3E635]">
                {step.title}
              </h3>
              <p className="text-sm text-[#4B5B4E] dark:text-[#B0C1B4] leading-relaxed">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Restoration Projects */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 border-t border-[#E2E7DD] dark:border-[#243529]">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#141F16] dark:text-[#F2F6F3]">
              {t('featuredProjects')}
            </h2>
            <p className="text-sm text-[#4B5B4E] dark:text-[#B0C1B4] mt-1">
              Every corridor combines native polyculture species, biodiversity scoring, and IoT ground telemetry.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setRoute('dashboard')}
            className="text-sm font-semibold text-[#1B5E20] dark:text-[#A3E635] hover:underline cursor-pointer"
          >
            Open Full Telemetry Dashboard →
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {sites.slice(0, 3).map((site) => (
            <article
              key={site.id}
              className="rounded-2xl border border-[#E2E7DD] dark:border-[#243529] bg-[#FFFFFF] dark:bg-[#121C15] overflow-hidden flex flex-col"
            >
              <div className="aspect-[4/3] w-full overflow-hidden">
                <ResilientImage
                  src={site.imageUrl}
                  alt={`${site.name} reforestation site in ${site.region}`}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <p className="text-xs font-medium text-[#5A6B5D] dark:text-[#9CB0A1]">
                    {site.region} · {site.climateZone}
                  </p>
                  <h3 className="font-display text-lg font-bold text-[#141F16] dark:text-[#F2F6F3]">
                    {site.name}
                  </h3>
                  <p className="text-sm text-[#4B5B4E] dark:text-[#B0C1B4] leading-relaxed">
                    {site.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-[#E2E7DD] dark:border-[#243529] flex items-center justify-between gap-4 text-xs">
                  <div className="space-y-0.5">
                    <span className="text-[#5A6B5D] dark:text-[#9CB0A1] block">Survival / Biodiversity</span>
                    <span className="font-mono font-semibold tabular-nums text-[#141F16] dark:text-[#F2F6F3]">
                      {site.survivalRate}% · {site.biodiversityIndex}/10
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setRoute('map')}
                    className="px-3 py-2 rounded-lg bg-[#F1F4EE] dark:bg-[#18251C] hover:bg-[#E2E7DD] dark:hover:bg-[#243529] text-[#141F16] dark:text-[#F2F6F3] font-semibold cursor-pointer whitespace-nowrap"
                  >
                    View on Map
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Testimonials & Proof */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 border-t border-[#E2E7DD] dark:border-[#243529]">
        <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#141F16] dark:text-[#F2F6F3] mb-8">
          {t('testimonialsTitle')}
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {testimonials.map((item) => (
            <blockquote
              key={item.name}
              className="rounded-2xl border border-[#E2E7DD] dark:border-[#243529] bg-[#FFFFFF] dark:bg-[#121C15] p-6 sm:p-8 flex flex-col justify-between space-y-6"
            >
              <p className="text-base text-[#27362A] dark:text-[#D5E1D8] leading-relaxed">
                “{item.quote}”
              </p>
              <footer className="flex items-center gap-3.5 pt-4 border-t border-[#E2E7DD] dark:border-[#243529]">
                {item.avatar ? (
                  <ResilientImage
                    src={item.avatar}
                    alt={`${item.name}, ${item.role}`}
                    className="w-11 h-11 rounded-full object-cover shrink-0"
                  />
                ) : (
                  <div className="w-11 h-11 rounded-full bg-[#1B5E20] text-white dark:bg-[#84CC16] dark:text-[#0B120D] flex items-center justify-center font-display font-bold text-sm shrink-0">
                    AM
                  </div>
                )}
                <div>
                  <div className="text-sm font-bold text-[#141F16] dark:text-[#F2F6F3]">{item.name}</div>
                  <div className="text-xs text-[#5A6B5D] dark:text-[#9CB0A1]">
                    {item.role} · {item.org}
                  </div>
                </div>
              </footer>
            </blockquote>
          ))}
        </div>
      </section>

      {/* Final CTA Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="rounded-2xl bg-[#1B5E20] dark:bg-[#152D19] border border-[#1B5E20] dark:border-[#284D2E] p-8 sm:p-12 text-white flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <h2 className="font-display text-2xl sm:text-3xl font-bold" style={{ textWrap: 'balance' }}>
              {t('ctaTitle')}
            </h2>
            <p className="text-sm sm:text-base text-white/85">{t('ctaBody')}</p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setRoute('calculator')}
              className="px-5 py-3 rounded-xl bg-white text-[#1B5E20] hover:bg-[#F1F4EE] text-sm font-semibold cursor-pointer min-h-[44px] whitespace-nowrap"
            >
              Calculate Footprint
            </button>
            <button
              type="button"
              onClick={() => setRoute('plant')}
              className="px-5 py-3 rounded-xl bg-[#84CC16] text-[#0B120D] hover:bg-[#A3E635] text-sm font-semibold cursor-pointer min-h-[44px] whitespace-nowrap"
            >
              {t('heroPrimaryCta')}
            </button>
          </div>
        </div>
      </section>

      {/* Quiet Site Footer */}
      <footer className="border-t border-[#E2E7DD] dark:border-[#243529] bg-[#FFFFFF] dark:bg-[#121C15]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-1">
            <div className="flex items-center gap-2 font-display font-bold text-[#1B5E20] dark:text-[#A3E635]">
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              <span>GreenTrack 360</span>
            </div>
            <p className="text-xs text-[#5A6B5D] dark:text-[#9CB0A1]">
              Audited tree digital twins, LoRaWAN sensor telemetry & transparent carbon accounting.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-sm text-[#4B5B4E] dark:text-[#B0C1B4]">
            <button type="button" onClick={() => setRoute('dashboard')} className="hover:underline cursor-pointer">
              Dashboard
            </button>
            <button type="button" onClick={() => setRoute('community')} className="hover:underline cursor-pointer">
              Leaderboard
            </button>
            <button type="button" onClick={() => setRoute('about')} className="hover:underline cursor-pointer">
              About & Architecture
            </button>
            <button type="button" onClick={() => setRoute('auth')} className="hover:underline cursor-pointer">
              Sign In / Account
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
