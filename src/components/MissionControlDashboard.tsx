/**
 * Mission Control Dashboard
 * Bento Grid Layout for all smart widgets
 * Responsive design with customizable widget positioning
 */

import React, { useState } from 'react';
import { Settings, RefreshCw } from 'lucide-react';
import { FinancialHeartbeatWidget } from './widgets/FinancialHeartbeatWidget';
import { ConstructionWeatherWidget } from './widgets/ConstructionWeatherWidget';
import { FieldVisionWidget } from './widgets/FieldVisionWidget';
import { NewsAndPolicyWidget } from './widgets/NewsAndPolicyWidget';

// Available districts in Gujarat
const GUJARATI_DISTRICTS = [
  'Rajkot',
  'Ahmedabad',
  'Surat',
  'Vadodara',
  'Jamnagar',
  'Bhavnagar',
  'Gandhinagar',
  'Anand',
  'Baroda',
  'Kheda'
];

const FISCAL_YEARS = [
  2024,
  2025,
  2026
];

interface DashboardSettings {
  selectedDistrict: string;
  fiscalYear: number;
  refreshInterval: number;
  autoRefresh: boolean;
}

export const MissionControlDashboard: React.FC = () => {
  const [settings, setSettings] = useState<DashboardSettings>({
    selectedDistrict: 'Rajkot',
    fiscalYear: 2025,
    refreshInterval: 5,
    autoRefresh: true
  });

  const [showSettings, setShowSettings] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const handleRefreshDashboard = async () => {
    setRefreshing(true);
    // Trigger widget refreshes
    setTimeout(() => setRefreshing(false), 1000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6">
      {/* Dashboard Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-3 h-3 rounded-full bg-green-500 animate-pulse" />
              <h1 className="text-4xl font-bold text-white">
                🎛️ Mission Control
              </h1>
            </div>
            <p className="text-slate-400">
              NHM Fund Monitor • Real-time Health Infrastructure Tracking
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleRefreshDashboard}
              disabled={refreshing}
              className="p-3 rounded-lg bg-slate-800 hover:bg-slate-700 transition-colors disabled:opacity-50"
              title="Refresh all widgets"
            >
              <RefreshCw className={`w-5 h-5 text-slate-300 ${refreshing ? 'animate-spin' : ''}`} />
            </button>
            <button
              onClick={() => setShowSettings(!showSettings)}
              className="p-3 rounded-lg bg-slate-800 hover:bg-slate-700 transition-colors"
              title="Dashboard settings"
            >
              <Settings className="w-5 h-5 text-slate-300" />
            </button>
          </div>
        </div>

        {/* Controls Panel */}
        <div className="flex flex-wrap gap-4 bg-slate-800/30 border border-slate-700/50 rounded-lg p-4 backdrop-blur-sm">
          {/* District Selector */}
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-2">
              DISTRICT
            </label>
            <select
              value={settings.selectedDistrict}
              onChange={(e) =>
                setSettings({ ...settings, selectedDistrict: e.target.value })
              }
              className="px-3 py-2 rounded bg-slate-700 border border-slate-600 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {GUJARATI_DISTRICTS.map((district) => (
                <option key={district} value={district}>
                  {district}
                </option>
              ))}
            </select>
          </div>

          {/* Fiscal Year Selector */}
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-2">
              FISCAL YEAR
            </label>
            <select
              value={settings.fiscalYear}
              onChange={(e) =>
                setSettings({ ...settings, fiscalYear: parseInt(e.target.value) })
              }
              className="px-3 py-2 rounded bg-slate-700 border border-slate-600 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {FISCAL_YEARS.map((year) => (
                <option key={year} value={year}>
                  {year}-{year + 1}
                </option>
              ))}
            </select>
          </div>

          {/* Auto-Refresh Toggle */}
          <div className="flex items-end gap-2">
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-2">
                AUTO-REFRESH
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.autoRefresh}
                  onChange={(e) =>
                    setSettings({ ...settings, autoRefresh: e.target.checked })
                  }
                  className="w-4 h-4"
                />
                <span className="text-sm text-slate-300">
                  Every {settings.refreshInterval}m
                </span>
              </label>
            </div>
          </div>

          {/* Settings Panel (Hidden by default) */}
          {showSettings && (
            <div className="w-full mt-4 pt-4 border-t border-slate-700/50">
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-2">
                  REFRESH INTERVAL (Minutes)
                </label>
                <input
                  type="range"
                  min="1"
                  max="60"
                  value={settings.refreshInterval}
                  onChange={(e) =>
                    setSettings({ ...settings, refreshInterval: parseInt(e.target.value) })
                  }
                  className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
                />
                <p className="text-xs text-slate-400 mt-1">{settings.refreshInterval} minute(s)</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bento Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 auto-rows-max">
        {/* Row 1: Financial Heartbeat (2x span) + Weather Widget (2x span) */}
        <div className="lg:col-span-2 min-h-96">
          <FinancialHeartbeatWidget fiscalYear={settings.fiscalYear} />
        </div>
        <div className="lg:col-span-2 min-h-96">
          <ConstructionWeatherWidget selectedDistrict={settings.selectedDistrict} />
        </div>

        {/* Row 2: Field Vision Map (4x span on lg) */}
        <div className="lg:col-span-4 min-h-96">
          <FieldVisionWidget selectedDistrict={settings.selectedDistrict} />
        </div>

        {/* Row 3: News & Policy (4x span on lg) */}
        <div className="lg:col-span-4 min-h-96">
          <NewsAndPolicyWidget />
        </div>
      </div>

      {/* Footer */}
      <footer className="mt-12 pt-6 border-t border-slate-700/50 text-center text-sm text-slate-500">
        <p>
          NHM Fund Monitor • Mission Control Dashboard • Last updated:{' '}
          {new Date().toLocaleTimeString('en-IN')}
        </p>
        <p className="mt-2 text-xs">
          💡 Powered by Supabase, OpenMeteo, Leaflet & Real-time Data Sync
        </p>
      </footer>
    </div>
  );
};
