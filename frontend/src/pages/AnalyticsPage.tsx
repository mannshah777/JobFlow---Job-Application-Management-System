import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { analyticsApi } from '@/api/analytics';
import { CardSkeleton } from '@/components/ui/LoadingSkeleton';
import { formatDate } from '@/utils/formatters';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from 'recharts';
import {
  TrendingUp,
  Percent,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Award,
  Zap,
} from 'lucide-react';

const STATUS_COLORS: Record<string, string> = {
  INTERESTED: '#a855f7',
  APPLIED: '#3b82f6',
  ASSESSMENT: '#f59e0b',
  INTERVIEW: '#6366f1',
  OFFER: '#10b981',
  REJECTED: '#f43f5e',
  WITHDRAWN: '#9ca3af',
};

export const AnalyticsPage: React.FC = () => {
  const [trendDays, setTrendDays] = useState(30);

  const { data: summaryData, isLoading: summaryLoading } = useQuery({
    queryKey: ['dashboardSummary'],
    queryFn: () => analyticsApi.getSummary(),
  });

  const { data: conversionData, isLoading: conversionLoading } = useQuery({
    queryKey: ['conversionRates'],
    queryFn: () => analyticsApi.getConversionRates(),
  });

  const { data: distributionData, isLoading: distLoading } = useQuery({
    queryKey: ['statusDistribution'],
    queryFn: () => analyticsApi.getStatusDistribution(),
  });

  const { data: trendsData, isLoading: trendsLoading } = useQuery({
    queryKey: ['applicationTrends', trendDays],
    queryFn: () => analyticsApi.getApplicationTrends(trendDays),
  });

  const rates = conversionData?.data;
  const distribution = distributionData?.data || [];
  const trends = trendsData?.data || [];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-gray-900">Analytics & Conversion Rates</h2>
          <p className="text-sm text-gray-500 mt-1">
            Data-driven insights and benchmark metrics calculated from your real applications.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {[7, 30, 90].map((d) => (
            <button
              key={d}
              onClick={() => setTrendDays(d)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                trendDays === d
                  ? 'bg-brand-600 text-white shadow-sm'
                  : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}
            >
              {d} Days
            </button>
          ))}
        </div>
      </div>

      {/* Conversion Rate KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-2xl border border-gray-200/80 shadow-sm">
          <div className="flex items-center justify-between text-gray-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Interview Rate</span>
            <Zap className="w-4 h-4 text-indigo-600" />
          </div>
          <p className="text-3xl font-extrabold text-indigo-600">
            {rates ? `${rates.interviewRate}%` : '0%'}
          </p>
          <span className="text-[11px] text-gray-400 mt-1 block">
            Interviews & Offers / Active Funnel
          </span>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-gray-200/80 shadow-sm">
          <div className="flex items-center justify-between text-gray-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Offer Rate</span>
            <Award className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-3xl font-extrabold text-emerald-600">
            {rates ? `${rates.offerRate}%` : '0%'}
          </p>
          <span className="text-[11px] text-gray-400 mt-1 block">
            Total Offers / Active Funnel
          </span>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-gray-200/80 shadow-sm">
          <div className="flex items-center justify-between text-gray-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Response Rate</span>
            <TrendingUp className="w-4 h-4 text-blue-600" />
          </div>
          <p className="text-3xl font-extrabold text-blue-600">
            {rates ? `${rates.responseRate}%` : '0%'}
          </p>
          <span className="text-[11px] text-gray-400 mt-1 block">
            Companies that responded back
          </span>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-gray-200/80 shadow-sm">
          <div className="flex items-center justify-between text-gray-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Rejection Rate</span>
            <XCircle className="w-4 h-4 text-rose-500" />
          </div>
          <p className="text-3xl font-extrabold text-rose-500">
            {rates ? `${rates.rejectionRate}%` : '0%'}
          </p>
          <span className="text-[11px] text-gray-400 mt-1 block">
            Rejections / Active Funnel
          </span>
        </div>
      </div>

      {/* Main Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Application Volume Over Time */}
        <div className="bg-white p-6 rounded-2xl border border-gray-200/80 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-base font-bold text-gray-900">Application Velocity Trend</h3>
              <p className="text-xs text-gray-500 mt-0.5">
                Applications submitted over the last {trendDays} days
              </p>
            </div>
          </div>

          <div className="h-72 w-full">
            {trends.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trends}>
                  <XAxis
                    dataKey="date"
                    tickFormatter={(val) => formatDate(val).slice(0, 6)}
                    tick={{ fontSize: 11, fill: '#6b7280' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 11, fill: '#6b7280' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    labelFormatter={(val) => formatDate(String(val))}
                    contentStyle={{ borderRadius: '12px', border: '1px solid #e5e7eb', fontSize: '12px' }}
                  />
                  <Line
                    type="monotone"
                    dataKey="count"
                    stroke="#026ec7"
                    strokeWidth={3}
                    dot={{ r: 3, fill: '#026ec7' }}
                    activeDot={{ r: 5 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-xs text-gray-400">
                No trend history recorded yet.
              </div>
            )}
          </div>
        </div>

        {/* Funnel Distribution Bar Chart */}
        <div className="bg-white p-6 rounded-2xl border border-gray-200/80 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-base font-bold text-gray-900">Stage Funnel Breakdown</h3>
              <p className="text-xs text-gray-500 mt-0.5">Application count by pipeline stage</p>
            </div>
          </div>

          <div className="h-72 w-full">
            {distribution.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={distribution}>
                  <XAxis
                    dataKey="status"
                    tickFormatter={(val) => val.slice(0, 4)}
                    tick={{ fontSize: 10, fill: '#6b7280' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 11, fill: '#6b7280' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{ borderRadius: '12px', border: '1px solid #e5e7eb', fontSize: '12px' }}
                  />
                  <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                    {distribution.map((entry) => (
                      <Cell key={entry.status} fill={STATUS_COLORS[entry.status] || '#9ca3af'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-xs text-gray-400">
                No stage data available yet.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Formula Documentation Card */}
      <div className="bg-white p-6 rounded-2xl border border-gray-200/80 shadow-sm">
        <h4 className="text-sm font-bold uppercase tracking-wider text-gray-700 mb-3 flex items-center gap-2">
          <HelpCircle className="w-4 h-4 text-brand-600" /> Metric Calculation Formulas
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-xs text-gray-600">
          <div className="p-3 rounded-xl bg-gray-50 border border-gray-100">
            <span className="font-semibold text-gray-900 block mb-1">Interview Rate</span>
            <code>(INTERVIEW + OFFER) ÷ (Total - INTERESTED) × 100</code>
          </div>
          <div className="p-3 rounded-xl bg-gray-50 border border-gray-100">
            <span className="font-semibold text-gray-900 block mb-1">Offer Rate</span>
            <code>OFFER ÷ (Total - INTERESTED) × 100</code>
          </div>
          <div className="p-3 rounded-xl bg-gray-50 border border-gray-100">
            <span className="font-semibold text-gray-900 block mb-1">Response Rate</span>
            <code>(Total - INTERESTED - APPLIED) ÷ (Total - INTERESTED) × 100</code>
          </div>
          <div className="p-3 rounded-xl bg-gray-50 border border-gray-100">
            <span className="font-semibold text-gray-900 block mb-1">Rejection Rate</span>
            <code>REJECTED ÷ (Total - INTERESTED) × 100</code>
          </div>
        </div>
      </div>
    </div>
  );
};
