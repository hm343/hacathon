/**
 * Financial Heartbeat Widget
 * Shows fund burn rate with anomaly detection
 * RED if Burn Rate < 20% but Time Elapsed > 50%
 */

import React, { useEffect, useState } from 'react';
import { AlertCircle, TrendingUp } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

interface FinancialMetrics {
  totalAllocated: number;
  totalExpended: number;
  burnRate: number;
  timeElapsedPercentage: number;
  isAnomaly: boolean;
  projectCount: number;
  lastUpdated: string;
}

export const FinancialHeartbeatWidget: React.FC<{ fiscalYear?: number }> = ({ 
  fiscalYear = new Date().getFullYear() 
}) => {
  const [metrics, setMetrics] = useState<FinancialMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchFinancialMetrics();
    // Refresh every 5 minutes
    const interval = setInterval(fetchFinancialMetrics, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, [fiscalYear]);

  const fetchFinancialMetrics = async () => {
    try {
      setLoading(true);

      // Fetch total allocations for the fiscal year
      const { data: allocationsData, error: allocError } = await supabase
        .from('allocations')
        .select('allocated_amount, allocation_date')
        .eq('fiscal_year', fiscalYear);

      if (allocError) throw allocError;

      // Fetch total expenditures for the fiscal year
      const { data: expendituresData, error: expError } = await supabase
        .from('expenditures')
        .select('amount, expense_date')
        .gte(
          'expense_date',
          `${fiscalYear}-04-01`
        )
        .lte('expense_date', `${fiscalYear + 1}-03-31`);

      if (expError) throw expError;

      const totalAllocated = allocationsData?.reduce(
        (sum, a) => sum + parseFloat(a.allocated_amount.toString()),
        0
      ) || 0;

      const totalExpended = expendituresData?.reduce(
        (sum, e) => sum + parseFloat(e.amount.toString()),
        0
      ) || 0;

      // Calculate burn rate percentage
      const burnRate = totalAllocated > 0 ? (totalExpended / totalAllocated) * 100 : 0;

      // Calculate fiscal year progress
      // Fiscal year in India: April 1 to March 31
      const fiscalYearStart = new Date(fiscalYear, 3, 1); // April 1
      const fiscalYearEnd = new Date(fiscalYear + 1, 2, 31); // March 31
      const today = new Date();

      const totalDays = Math.floor(
        (fiscalYearEnd.getTime() - fiscalYearStart.getTime()) / (1000 * 60 * 60 * 24)
      );
      const elapsedDays = Math.floor(
        (today.getTime() - fiscalYearStart.getTime()) / (1000 * 60 * 60 * 24)
      );
      const timeElapsedPercentage = (elapsedDays / totalDays) * 100;

      // Anomaly Detection: Burn Rate < 20% but Time Elapsed > 50%
      const isAnomaly = burnRate < 20 && timeElapsedPercentage > 50;

      setMetrics({
        totalAllocated,
        totalExpended,
        burnRate: Math.round(burnRate * 100) / 100,
        timeElapsedPercentage: Math.round(timeElapsedPercentage * 100) / 100,
        isAnomaly,
        projectCount: allocationsData?.length || 0,
        lastUpdated: new Date().toLocaleTimeString('en-IN')
      });

      // If anomaly detected, create a record
      if (isAnomaly) {
        await supabase
          .from('anomaly_records')
          .insert({
            anomaly_type: 'low_burn_rate',
            burn_rate_percentage: burnRate,
            time_elapsed_percentage: timeElapsedPercentage,
            funds_expended: totalExpended,
            allocated_budget: totalAllocated,
            severity: 'high',
            notes: `Fiscal year ${fiscalYear}: Only ${burnRate.toFixed(2)}% funds burnt with ${timeElapsedPercentage.toFixed(2)}% time elapsed`
          });
      }

      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch metrics');
      console.error('Financial metrics error:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-lg p-6 flex items-center justify-center h-72">
        <div className="animate-pulse text-slate-400">Loading Financial Data...</div>
      </div>
    );
  }

  if (error || !metrics) {
    return (
      <div className="bg-gradient-to-br from-red-900/20 to-red-800/20 rounded-lg p-6 border border-red-500/30 h-72 flex items-center justify-center">
        <div className="text-red-400 text-sm">{error || 'Failed to load metrics'}</div>
      </div>
    );
  }

  const strokeDasharray = 2 * Math.PI * 45;
  const strokeDashoffset = strokeDasharray * (1 - metrics.burnRate / 100);

  const burnRateColor = metrics.isAnomaly ? 'text-red-500' : metrics.burnRate > 50 ? 'text-green-500' : 'text-yellow-500';
  const bgColor = metrics.isAnomaly ? 'bg-red-500/10 border-red-500/30' : 'bg-slate-700/50 border-slate-600/30';
  const pulseColor = metrics.isAnomaly ? 'bg-red-500' : 'bg-blue-500';

  return (
    <div className={`rounded-lg p-6 border transition-all duration-300 ${bgColor} h-full flex flex-col`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-lg font-semibold text-white">Financial Heartbeat</h3>
          <p className="text-xs text-slate-400">Fund Burn Rate Monitor</p>
        </div>
        <div className={`p-2 rounded-lg ${metrics.isAnomaly ? 'bg-red-500/20' : 'bg-blue-500/20'}`}>
          <TrendingUp className={`w-5 h-5 ${burnRateColor}`} />
        </div>
      </div>

      {/* Anomaly Alert */}
      {metrics.isAnomaly && (
        <div className="mb-4 p-3 bg-red-500/20 border border-red-500/50 rounded-lg flex items-start gap-2">
          <AlertCircle className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
          <div className="text-xs text-red-300">
            <p className="font-semibold">⚠️ CRITICAL ANOMALY</p>
            <p>Only {metrics.burnRate.toFixed(1)}% funds burnt with {metrics.timeElapsedPercentage.toFixed(1)}% time elapsed</p>
          </div>
        </div>
      )}

      {/* Progress Ring */}
      <div className="flex items-center justify-center flex-1 my-2">
        <div className="relative w-40 h-40">
          {/* Background Circle */}
          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
            <circle
              cx="50"
              cy="50"
              r="45"
              fill="none"
              stroke="rgba(148, 163, 184, 0.2)"
              strokeWidth="6"
            />
            {/* Progress Circle */}
            <circle
              cx="50"
              cy="50"
              r="45"
              fill="none"
              stroke={
                metrics.isAnomaly
                  ? '#ef4444'
                  : metrics.burnRate > 50
                  ? '#22c55e'
                  : '#eab308'
              }
              strokeWidth="6"
              strokeDasharray={strokeDasharray}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              className="transition-all duration-1000"
              style={{
                filter: 'drop-shadow(0 0 8px currentColor)'
              }}
            />
            {/* Pulsing dot */}
            <circle
              cx="95"
              cy="50"
              r="3"
              fill={metrics.isAnomaly ? '#ef4444' : '#3b82f6'}
              className={metrics.isAnomaly ? 'animate-pulse' : 'opacity-60'}
            />
          </svg>

          {/* Center Text */}
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <div className={`text-4xl font-bold ${burnRateColor}`}>
              {metrics.burnRate.toFixed(1)}%
            </div>
            <div className="text-xs text-slate-400">Burn Rate</div>
          </div>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 gap-3 mt-4 pt-4 border-t border-slate-700/50">
        <div>
          <p className="text-xs text-slate-400">Total Allocated</p>
          <p className="text-lg font-bold text-blue-400">
            ₹{(metrics.totalAllocated / 10000000).toFixed(1)}Cr
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-400">Total Expended</p>
          <p className="text-lg font-bold text-green-400">
            ₹{(metrics.totalExpended / 10000000).toFixed(1)}Cr
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-400">Projects</p>
          <p className="text-lg font-bold text-white">{metrics.projectCount}</p>
        </div>
        <div>
          <p className="text-xs text-slate-400">Time Elapsed</p>
          <p className="text-lg font-bold text-slate-300">{metrics.timeElapsedPercentage.toFixed(0)}%</p>
        </div>
      </div>

      {/* Last Updated */}
      <div className="mt-4 text-xs text-slate-500 text-center">
        Updated: {metrics.lastUpdated}
      </div>
    </div>
  );
};
