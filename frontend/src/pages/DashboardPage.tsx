import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { analyticsApi } from '@/api/analytics';
import { applicationApi } from '@/api/applications';
import { interviewApi } from '@/api/interviews';
import { reminderApi } from '@/api/reminders';
import {
  Briefcase,
  Clock,
  Calendar,
  Award,
  AlertCircle,
  XCircle,
  TrendingUp,
  ArrowRight,
  Plus,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { StatusBadge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { CardSkeleton } from '@/components/ui/LoadingSkeleton';
import { formatDate, formatDateTime } from '@/utils/formatters';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

const STATUS_COLORS: Record<string, string> = {
  INTERESTED: '#a855f7',
  APPLIED: '#3b82f6',
  ASSESSMENT: '#f59e0b',
  INTERVIEW: '#6366f1',
  OFFER: '#10b981',
  REJECTED: '#f43f5e',
  WITHDRAWN: '#9ca3af',
};

export const DashboardPage: React.FC = () => {
  const { data: summaryData, isLoading: summaryLoading } = useQuery({
    queryKey: ['dashboardSummary'],
    queryFn: () => analyticsApi.getSummary(),
  });

  const { data: distributionData } = useQuery({
    queryKey: ['statusDistribution'],
    queryFn: () => analyticsApi.getStatusDistribution(),
  });

  const { data: trendsData } = useQuery({
    queryKey: ['applicationTrends'],
    queryFn: () => analyticsApi.getApplicationTrends(30),
  });

  const { data: recentAppsData } = useQuery({
    queryKey: ['recentApplications'],
    queryFn: () => applicationApi.getApplications({ page: 0, size: 5, sortBy: 'createdAt', sortDir: 'desc' }),
  });

  const { data: upcomingInterviewsData } = useQuery({
    queryKey: ['upcomingInterviews'],
    queryFn: () => interviewApi.getUpcomingInterviews(),
  });

  const { data: overdueRemindersData } = useQuery({
    queryKey: ['overdueReminders'],
    queryFn: () => reminderApi.getUserReminders('PENDING'),
  });

  const summary = summaryData?.data;
  const recentApps = recentAppsData?.data?.content || [];
  const upcomingInterviews = upcomingInterviewsData?.data || [];
  const overdueReminders = (overdueRemindersData?.data || []).filter(
    (r) => new Date(r.dueAt) < new Date()
  );

  return (
    <div className="space-y-8">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-gray-900">Dashboard</h2>
          <p className="text-sm text-gray-500 mt-1">
            Real-time overview of your career search pipeline and upcoming milestones.
          </p>
        </div>
        <div className="flex gap-3">
          <Link to="/applications">
            <Button variant="outline" size="sm">
              View All Applications
            </Button>
          </Link>
          <Link to="/applications?new=true">
            <Button size="sm" icon={<Plus className="w-4 h-4" />}>
              Add Application
            </Button>
          </Link>
        </div>
      </div>

      {/* Overdue Reminders Notice Banner */}
      {overdueReminders.length > 0 && (
        <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" />
            <div>
              <p className="text-sm font-semibold text-amber-900">
                You have {overdueReminders.length} overdue follow-up reminder{overdueReminders.length > 1 ? 's' : ''}
              </p>
              <p className="text-xs text-amber-700 mt-0.5">
                Next action: {overdueReminders[0].title}
              </p>
            </div>
          </div>
          <Link to="/reminders">
            <Button size="sm" variant="outline" className="bg-white border-amber-300 text-amber-900 text-xs">
              Review Reminders
            </Button>
          </Link>
        </div>
      )}

      {/* KPI Cards Row */}
      {summaryLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-gray-200/80 shadow-sm">
            <div className="flex items-center justify-between text-gray-500 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Total</span>
              <Briefcase className="w-4 h-4 text-brand-600" />
            </div>
            <p className="text-2xl font-bold text-gray-900">{summary?.totalApplications || 0}</p>
            <span className="text-[11px] text-gray-500 mt-1 block">Active repository</span>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-gray-200/80 shadow-sm">
            <div className="flex items-center justify-between text-gray-500 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">In Progress</span>
              <Clock className="w-4 h-4 text-amber-500" />
            </div>
            <p className="text-2xl font-bold text-gray-900">{summary?.inProgressApplications || 0}</p>
            <span className="text-[11px] text-amber-600 font-medium mt-1 block">Active pipeline</span>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-gray-200/80 shadow-sm">
            <div className="flex items-center justify-between text-gray-500 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Interviews</span>
              <Calendar className="w-4 h-4 text-indigo-500" />
            </div>
            <p className="text-2xl font-bold text-gray-900">{summary?.upcomingInterviews || 0}</p>
            <span className="text-[11px] text-indigo-600 font-medium mt-1 block">Scheduled</span>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-gray-200/80 shadow-sm">
            <div className="flex items-center justify-between text-gray-500 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Offers</span>
              <Award className="w-4 h-4 text-emerald-500" />
            </div>
            <p className="text-2xl font-bold text-emerald-600">{summary?.totalOffers || 0}</p>
            <span className="text-[11px] text-emerald-600 font-medium mt-1 block">Received offers</span>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-gray-200/80 shadow-sm">
            <div className="flex items-center justify-between text-gray-500 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Follow-Ups</span>
              <AlertCircle className="w-4 h-4 text-blue-500" />
            </div>
            <p className="text-2xl font-bold text-gray-900">{summary?.pendingReminders || 0}</p>
            <span className="text-[11px] text-gray-500 mt-1 block">Pending tasks</span>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-gray-200/80 shadow-sm">
            <div className="flex items-center justify-between text-gray-500 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Rejections</span>
              <XCircle className="w-4 h-4 text-rose-500" />
            </div>
            <p className="text-2xl font-bold text-gray-900">{summary?.rejectedApplications || 0}</p>
            <span className="text-[11px] text-gray-500 mt-1 block">Closed</span>
          </div>
        </div>
      )}

      {/* Analytics Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Application Velocity / Trends Area Chart */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-gray-200/80 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-base font-bold text-gray-900">Application Velocity</h3>
              <p className="text-xs text-gray-500 mt-0.5">Application count over the last 30 days</p>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">
              <TrendingUp className="w-3.5 h-3.5" /> 30-Day Trend
            </span>
          </div>

          <div className="h-64 w-full">
            {trendsData?.data && trendsData.data.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trendsData.data}>
                  <defs>
                    <linearGradient id="appGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0c8ce9" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#0c8ce9" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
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
                  <Area
                    type="monotone"
                    dataKey="count"
                    stroke="#0c8ce9"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#appGradient)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-xs text-gray-400">
                No trend data recorded yet
              </div>
            )}
          </div>
        </div>

        {/* Status Distribution Pie / Donut Chart */}
        <div className="bg-white p-6 rounded-2xl border border-gray-200/80 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-gray-900">Status Distribution</h3>
            <p className="text-xs text-gray-500 mt-0.5">Pipeline stage breakdown</p>
          </div>

          <div className="h-48 w-full my-4">
            {distributionData?.data && distributionData.data.some((d) => d.count > 0) ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={distributionData.data.filter((d) => d.count > 0)}
                    dataKey="count"
                    nameKey="status"
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={75}
                    paddingAngle={3}
                  >
                    {distributionData.data.map((entry) => (
                      <Cell key={entry.status} fill={STATUS_COLORS[entry.status] || '#9ca3af'} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ borderRadius: '12px', border: '1px solid #e5e7eb', fontSize: '12px' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-xs text-gray-400">
                No applications added yet
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            {(distributionData?.data || []).slice(0, 6).map((item) => (
              <div key={item.status} className="flex items-center justify-between p-1.5 rounded-lg bg-gray-50">
                <span className="flex items-center gap-1.5 text-gray-600 truncate">
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: STATUS_COLORS[item.status] || '#9ca3af' }}
                  />
                  <span className="truncate capitalize">{item.status.toLowerCase()}</span>
                </span>
                <span className="font-semibold text-gray-900">{item.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Two Column Section: Recent Applications & Upcoming Interviews */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Applications Table (2 cols) */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-200/80 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-gray-100 flex items-center justify-between">
            <h3 className="text-base font-bold text-gray-900">Recent Applications</h3>
            <Link
              to="/applications"
              className="text-xs font-semibold text-brand-600 hover:text-brand-700 flex items-center gap-1"
            >
              View all <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            {recentApps.length > 0 ? (
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-50/50 text-xs text-gray-500 uppercase tracking-wider border-b border-gray-100">
                  <tr>
                    <th className="px-6 py-3.5 font-medium">Company & Role</th>
                    <th className="px-6 py-3.5 font-medium">Status</th>
                    <th className="px-6 py-3.5 font-medium">Mode</th>
                    <th className="px-6 py-3.5 font-medium">Applied</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {recentApps.map((app) => (
                    <tr key={app.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-6 py-4">
                        <Link to={`/applications/${app.id}`} className="block group">
                          <p className="font-semibold text-gray-900 group-hover:text-brand-600 transition-colors">
                            {app.companyName}
                          </p>
                          <p className="text-xs text-gray-500">{app.jobTitle}</p>
                        </Link>
                      </td>
                      <td className="px-6 py-4">
                        <StatusBadge status={app.status} size="sm" />
                      </td>
                      <td className="px-6 py-4 text-xs text-gray-600 capitalize">
                        {app.workMode ? app.workMode.toLowerCase().replace('_', ' ') : '—'}
                      </td>
                      <td className="px-6 py-4 text-xs text-gray-500">
                        {formatDate(app.appliedDate || app.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="p-12 text-center text-xs text-gray-400">
                No job applications tracked yet. Click "Add Application" to get started.
              </div>
            )}
          </div>
        </div>

        {/* Upcoming Interviews Panel (1 col) */}
        <div className="bg-white rounded-2xl border border-gray-200/80 shadow-sm p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-gray-900">Upcoming Interviews</h3>
              <Link
                to="/interviews"
                className="text-xs font-semibold text-brand-600 hover:text-brand-700 flex items-center gap-1"
              >
                Schedule <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="space-y-3">
              {upcomingInterviews.length > 0 ? (
                upcomingInterviews.slice(0, 4).map((interview) => (
                  <div
                    key={interview.id}
                    className="p-3.5 rounded-xl border border-gray-100 bg-gray-50/50 hover:bg-white hover:border-brand-200 transition-all"
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-semibold text-xs text-gray-900">{interview.companyName}</span>
                      <span className="text-[10px] font-semibold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-full">
                        {interview.interviewType}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500">{interview.jobTitle}</p>
                    <div className="flex items-center gap-1.5 text-[11px] text-gray-500 mt-2">
                      <Calendar className="w-3 h-3 text-gray-400" />
                      {formatDateTime(interview.scheduledAt)}
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-8 text-center text-xs text-gray-400">
                  No upcoming interviews scheduled.
                </div>
              )}
            </div>
          </div>

          <Link to="/interviews" className="mt-4 block">
            <Button variant="outline" size="sm" className="w-full text-xs">
              Open Interview Calendar
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};
