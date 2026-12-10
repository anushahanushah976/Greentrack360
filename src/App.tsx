/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { ForestryAssistantDrawer } from './components/ForestryAssistantDrawer';
import { LandingPage } from './pages/LandingPage';
import { DashboardPage } from './pages/DashboardPage';
import { LiveMapPage } from './pages/LiveMapPage';
import { TreeProfilePage } from './pages/TreeProfilePage';
import { ScannerPage } from './pages/ScannerPage';
import { PlantTreePage } from './pages/PlantTreePage';
import { CalculatorPage } from './pages/CalculatorPage';
import { CommunityPage } from './pages/CommunityPage';
import { ReportsPage } from './pages/ReportsPage';
import { AboutPage, AuthPage } from './pages/AboutAuthPage';

function GreenTrackShell() {
  const { route, toastMessage } = useApp();

  const renderPage = () => {
    switch (route) {
      case 'landing':
        return <LandingPage />;
      case 'dashboard':
        return <DashboardPage />;
      case 'map':
        return <LiveMapPage />;
      case 'tree-profile':
        return <TreeProfilePage />;
      case 'scanner':
        return <ScannerPage />;
      case 'plant':
        return <PlantTreePage />;
      case 'calculator':
        return <CalculatorPage />;
      case 'community':
        return <CommunityPage />;
      case 'reports':
        return <ReportsPage />;
      case 'about':
        return <AboutPage />;
      case 'auth':
        return <AuthPage />;
      default:
        return <LandingPage />;
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F8F5] dark:bg-[#0B120D] text-[#141F16] dark:text-[#F2F6F3] transition-colors">
      <Navbar />
      {renderPage()}
      <ForestryAssistantDrawer />

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="no-print fixed bottom-5 right-5 z-50 max-w-sm rounded-xl bg-[#141F16] dark:bg-[#F2F6F3] text-white dark:text-[#0B120D] px-4 py-3 text-xs font-medium shadow-lg"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <GreenTrackShell />
    </AppProvider>
  );
}
