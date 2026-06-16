import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
} from 'recharts';
import api from '../services/api';

const MaterialIcon = ({ name, className = '' }: { name: string; className?: string }) => (
  <span className={`material-symbols-outlined ${className}`}>{name}</span>
);

type RangeOption = 'today' | 'yesterday' | '7days' | '30days' | '90days' | 'custom';

interface Overview {
  pageViews: number;
  uniqueVisitors: number;
}

interface HourlyData {
  label: string;
  views: number;
  visitors: number;
}

interface TopPage {
  page: string;
  views: number;
}

interface DeviceStat {
  device: string;
  count: number;
}

interface BrowserStat {
  browser: string;
  count: number;
}

interface CountryStat {
  country: string;
  count: number;
}

interface VisitorRow {
  id: string;
  page: string;
  path: string;
  ipAddress: string | null;
  country: string | null;
  city: string | null;
  device: string;
  browser: string | null;
  os: string | null;
  referrer: string | null;
  createdAt: string;
}

interface Pagination {
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

const RANGE_OPTIONS: { value: RangeOption; label: string }[] = [
  { value: 'today', label: 'Hari Ini' },
  { value: 'yesterday', label: 'Kemarin' },
  { value: '7days', label: '7 Hari' },
  { value: '30days', label: '30 Hari' },
  { value: '90days', label: '90 Hari' },
  { value: 'custom', label: 'Custom' },
];

const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16'];

const formatNumber = (n: number) => {
  if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M';
  if (n >= 1000) return (n / 1000).toFixed(1) + 'K';
  return n.toString();
};

const formatDuration = (seconds: number) => {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}m ${s}s`;
};

const timeAgo = (dateStr: string) => {
  const now = new Date();
  const d = new Date(dateStr);
  const diff = Math.floor((now.getTime() - d.getTime()) / 1000);
  if (diff < 60) return `${diff}d yang lalu`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m yang lalu`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}j yang lalu`;
  return `${Math.floor(diff / 86400)}h yang lalu`;
};

const getDeviceIcon = (device: string) => {
  switch (device) {
    case 'mobile': return 'smartphone';
    case 'tablet': return 'tablet';
    default: return 'desktop_windows';
  }
};

export default function AnalyticsPage() {
  const [range, setRange] = useState<RangeOption>('30days');
  const [customFrom, setCustomFrom] = useState('');
  const [customTo, setCustomTo] = useState('');
  const [overview, setOverview] = useState<Overview>({ pageViews: 0, uniqueVisitors: 0 });
  const [chartData, setChartData] = useState<HourlyData[]>([]);
  const [topPages, setTopPages] = useState<TopPage[]>([]);
  const [deviceStats, setDeviceStats] = useState<DeviceStat[]>([]);
  const [browserStats, setBrowserStats] = useState<BrowserStat[]>([]);
  const [countryStats, setCountryStats] = useState<CountryStat[]>([]);
  const [visitors, setVisitors] = useState<VisitorRow[]>([]);
  const [pagination, setPagination] = useState<Pagination>({ total: 0, page: 1, pageSize: 20, totalPages: 0 });
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'chart' | 'table'>('chart');

  const buildParams = useCallback(() => {
    const params: Record<string, string> = { range };
    if (range === 'custom' && customFrom && customTo) {
      params.from = customFrom;
      params.to = customTo;
    }
    return params;
  }, [range, customFrom, customTo]);

  const fetchStats = useCallback(async () => {
    setLoading(true);
    try {
      const params = buildParams();
      const [statsRes, visitorsRes] = await Promise.all([
        api.get('/analytics/stats', { params }),
        api.get('/analytics/visitors', { params: { ...params, page: '1', pageSize: '20' } }),
      ]);

      const d = statsRes.data;
      setOverview(d.overview);
      setChartData(d.hourly || []);
      setTopPages(d.topPages || []);
      setDeviceStats(d.deviceStats || []);
      setBrowserStats(d.browserStats || []);
      setCountryStats(d.countryStats || []);
      setVisitors(visitorsRes.data.data || []);
      setPagination(visitorsRes.data.pagination);
    } catch (err) {
      console.error('Failed to fetch analytics:', err);
    } finally {
      setLoading(false);
    }
  }, [buildParams]);

  const fetchVisitors = useCallback(async (page: number) => {
    try {
      const params = buildParams();
      const res = await api.get('/analytics/visitors', { params: { ...params, page: String(page), pageSize: '20' } });
      setVisitors(res.data.data || []);
      setPagination(res.data.pagination);
    } catch (err) {
      console.error('Failed to fetch visitors:', err);
    }
  }, [buildParams]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  useEffect(() => {
    if (range === 'custom') return;
    fetchStats();
  }, [range, fetchStats]);

  const statCards = [
    { label: 'Page Views', value: overview.pageViews, icon: 'visibility', color: 'text-blue-600 dark:text-blue-400', bg: 'bg-blue-50 dark:bg-blue-900/20' },
    { label: 'Unique Visitors', value: overview.uniqueVisitors, icon: 'person', color: 'text-brand-600 dark:text-brand-400', bg: 'bg-brand-50 dark:bg-brand-900/20' },
  ];

  const totalDevice = deviceStats.reduce((s, d) => s + d.count, 0);
  const totalBrowser = browserStats.reduce((s, b) => s + b.count, 0);

  return (
    <div className="space-y-8 max-w-[1600px] mx-auto pb-20 font-body">
      {/* Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 bg-white dark:bg-brand-900/40 p-8 lg:p-10 rounded-3xl border border-slate-200 dark:border-brand-800/40 shadow-sm relative overflow-hidden">
        <div className="relative z-10">
          <h1 className="text-2xl lg:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">Analytics Pengunjung</h1>
          <p className="text-sm text-slate-500 dark:text-brand-400 font-medium mt-2">Pantau aktivitas pengunjung website Anda</p>
        </div>

        {/* Filter */}
        <div className="flex flex-wrap items-center gap-3 relative z-10">
          <div className="flex bg-slate-100 dark:bg-brand-800/40 rounded-xl p-1">
            {RANGE_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                onClick={() => setRange(opt.value)}
                className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all ${
                  range === opt.value
                    ? 'bg-white dark:bg-brand-700 text-brand-600 dark:text-white shadow-sm'
                    : 'text-slate-500 dark:text-brand-300/60 hover:text-slate-700 dark:hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
          {range === 'custom' && (
            <div className="flex items-center gap-2">
              <input
                type="date"
                value={customFrom}
                onChange={(e) => setCustomFrom(e.target.value)}
                className="admin-input py-2 text-xs"
              />
              <span className="text-slate-400 text-xs">-</span>
              <input
                type="date"
                value={customTo}
                onChange={(e) => setCustomTo(e.target.value)}
                className="admin-input py-2 text-xs"
              />
              <button onClick={fetchStats} className="admin-btn-primary py-2 px-4 text-xs">
                Terapkan
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((card, idx) => (
          <motion.div
            key={card.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05 }}
            className="admin-card p-6 lg:p-8 hover:border-brand-500/50 transition-all duration-300 group"
          >
            <div className="flex justify-between items-start mb-6">
              <div className={`w-12 h-12 rounded-xl ${card.bg} flex items-center justify-center ${card.color}`}>
                <MaterialIcon name={card.icon} className="text-2xl" />
              </div>
            </div>
            <p className="text-slate-500 dark:text-brand-400 text-xs font-semibold tracking-wide mb-1 uppercase">{card.label}</p>
            <h3 className="text-3xl lg:text-4xl font-bold tracking-tight text-slate-900 dark:text-white group-hover:translate-x-1 transition-transform duration-300">
              {loading ? '...' : formatNumber(card.value)}
            </h3>
          </motion.div>
        ))}
      </div>

      {/* Tab Toggle */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => setTab('chart')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
            tab === 'chart'
              ? 'bg-brand-600 text-white shadow-md shadow-brand-600/20'
              : 'bg-white dark:bg-brand-900/20 text-slate-500 dark:text-brand-300/60 hover:bg-slate-50 dark:hover:bg-brand-900/40 border border-slate-200 dark:border-brand-800/40'
          }`}
        >
          <MaterialIcon name="bar_chart" className="text-lg" />
          Grafik
        </button>
        <button
          onClick={() => setTab('table')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
            tab === 'table'
              ? 'bg-brand-600 text-white shadow-md shadow-brand-600/20'
              : 'bg-white dark:bg-brand-900/20 text-slate-500 dark:text-brand-300/60 hover:bg-slate-50 dark:hover:bg-brand-900/40 border border-slate-200 dark:border-brand-800/40'
          }`}
        >
          <MaterialIcon name="table_chart" className="text-lg" />
          Tabel Detail
        </button>
      </div>

      {/* Chart View */}
      {tab === 'chart' && (
        <div className="space-y-8">
          {/* Main Chart */}
          <div className="admin-card p-8 lg:p-10">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-10 h-10 rounded-xl bg-brand-50 dark:bg-brand-900/40 flex items-center justify-center text-brand-600 dark:text-brand-400">
                <MaterialIcon name="show_chart" />
              </div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">
                {range === 'today' || range === 'yesterday' ? 'Per Jam' : 'Per Hari'}
              </h2>
            </div>
            <div className="h-80 w-full">
              {loading ? (
                <div className="flex items-center justify-center h-full text-slate-400 dark:text-brand-500 text-sm font-medium">
                  Memuat data...
                </div>
              ) : chartData.length === 0 ? (
                <div className="flex items-center justify-center h-full text-slate-400 dark:text-brand-500 text-sm font-medium">
                  Tidak ada data untuk rentang ini
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorViews" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="colorVisitors" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                    <XAxis
                      dataKey="label"
                      tick={{ fontSize: 11, fill: '#94a3b8' }}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} tickLine={false} axisLine={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#fff',
                        border: '1px solid #e2e8f0',
                        borderRadius: '12px',
                        fontSize: '12px',
                        boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                      }}
                    />
                    <Area type="monotone" dataKey="views" stroke="#10b981" strokeWidth={2.5} fill="url(#colorViews)" name="Views" />
                    <Area type="monotone" dataKey="visitors" stroke="#3b82f6" strokeWidth={2.5} fill="url(#colorVisitors)" name="Visitors" />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* Donut Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Device Donut */}
            <div className="admin-card p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center text-blue-600 dark:text-blue-400">
                  <MaterialIcon name="devices" />
                </div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">Perangkat</h2>
              </div>
              {deviceStats.length === 0 ? (
                <div className="h-48 flex items-center justify-center text-slate-400 text-sm">Tidak ada data</div>
              ) : (
                <div className="flex items-center gap-6">
                  <div className="w-40 h-40 flex-shrink-0">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={deviceStats}
                          cx="50%"
                          cy="50%"
                          innerRadius={40}
                          outerRadius={65}
                          dataKey="count"
                          nameKey="device"
                          strokeWidth={0}
                        >
                          {deviceStats.map((_, i) => (
                            <Cell key={i} fill={COLORS[i % COLORS.length]} />
                          ))}
                        </Pie>
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="space-y-3 flex-1">
                    {deviceStats.map((d, i) => (
                      <div key={d.device} className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                          <span className="text-slate-600 dark:text-brand-100/70 capitalize">{d.device}</span>
                        </div>
                        <span className="font-bold text-slate-900 dark:text-white">{formatNumber(d.count)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Browser Donut */}
            <div className="admin-card p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-orange-50 dark:bg-orange-900/20 flex items-center justify-center text-orange-600 dark:text-orange-400">
                  <MaterialIcon name="language" />
                </div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">Browser</h2>
              </div>
              {browserStats.length === 0 ? (
                <div className="h-48 flex items-center justify-center text-slate-400 text-sm">Tidak ada data</div>
              ) : (
                <div className="flex items-center gap-6">
                  <div className="w-40 h-40 flex-shrink-0">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={browserStats}
                          cx="50%"
                          cy="50%"
                          innerRadius={40}
                          outerRadius={65}
                          dataKey="count"
                          nameKey="browser"
                          strokeWidth={0}
                        >
                          {browserStats.map((_, i) => (
                            <Cell key={i} fill={COLORS[i % COLORS.length]} />
                          ))}
                        </Pie>
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="space-y-3 flex-1">
                    {browserStats.map((b, i) => (
                      <div key={b.browser} className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                          <span className="text-slate-600 dark:text-brand-100/70">{b.browser || 'Unknown'}</span>
                        </div>
                        <span className="font-bold text-slate-900 dark:text-white">{formatNumber(b.count)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Top Countries */}
            <div className="admin-card p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-purple-50 dark:bg-purple-900/20 flex items-center justify-center text-purple-600 dark:text-purple-400">
                  <MaterialIcon name="public" />
                </div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">Negara</h2>
              </div>
              {countryStats.length === 0 ? (
                <div className="h-48 flex items-center justify-center text-slate-400 text-sm">Tidak ada data</div>
              ) : (
                <div className="space-y-3">
                  {countryStats.slice(0, 5).map((c, i) => {
                    const maxCount = countryStats[0]?.count || 1;
                    const pct = (c.count / maxCount) * 100;
                    return (
                      <div key={c.country} className="space-y-1.5">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-slate-600 dark:text-brand-100/70">{c.country || 'Unknown'}</span>
                          <span className="font-bold text-slate-900 dark:text-white">{formatNumber(c.count)}</span>
                        </div>
                        <div className="h-2 bg-slate-100 dark:bg-brand-800/30 rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-500"
                            style={{ width: `${pct}%`, backgroundColor: COLORS[i % COLORS.length] }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Top Pages Bar Chart */}
          {topPages.length > 0 && (
            <div className="admin-card p-8 lg:p-10">
              <div className="flex items-center gap-3 mb-8">
                <div className="w-10 h-10 rounded-xl bg-brand-50 dark:bg-brand-900/40 flex items-center justify-center text-brand-600 dark:text-brand-400">
                  <MaterialIcon name="trending_up" />
                </div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">Halaman Terpopuler</h2>
              </div>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={topPages} layout="vertical" margin={{ top: 0, right: 10, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
                    <XAxis type="number" tick={{ fontSize: 11, fill: '#94a3b8' }} tickLine={false} axisLine={false} />
                    <YAxis
                      type="category"
                      dataKey="page"
                      tick={{ fontSize: 11, fill: '#94a3b8' }}
                      tickLine={false}
                      axisLine={false}
                      width={150}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#fff',
                        border: '1px solid #e2e8f0',
                        borderRadius: '12px',
                        fontSize: '12px',
                      }}
                    />
                    <Bar dataKey="views" fill="#10b981" radius={[0, 6, 6, 0]} barSize={24} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Table View */}
      {tab === 'table' && (
        <div className="admin-table-container">
          <div className="p-6 lg:p-8 border-b border-slate-100 dark:border-brand-800/40 bg-slate-50/30 dark:bg-brand-950/20">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-brand-50 dark:bg-brand-900/40 flex items-center justify-center text-brand-600 dark:text-brand-400">
                <MaterialIcon name="table_chart" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">Detail Pengunjung</h2>
                <p className="text-xs text-slate-500 dark:text-brand-400 font-medium mt-0.5">
                  {pagination.total} total kunjungan
                </p>
              </div>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Halaman</th>
                  <th>IP Address</th>
                  <th>Negara</th>
                  <th>Perangkat</th>
                  <th>Browser</th>
                  <th>OS</th>
                  <th>Waktu</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={7} className="text-center py-12 text-slate-400 dark:text-brand-500 text-sm font-medium">
                      Memuat data...
                    </td>
                  </tr>
                ) : visitors.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-center py-12 text-slate-400 dark:text-brand-500 text-sm font-medium">
                      Tidak ada data pengunjung
                    </td>
                  </tr>
                ) : (
                  visitors.map((v) => (
                    <tr key={v.id} className="hover:bg-slate-50 dark:hover:bg-brand-900/20 transition-all">
                      <td>
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-brand-50 dark:bg-brand-900/40 flex items-center justify-center text-brand-600 dark:text-brand-400 flex-shrink-0">
                            <MaterialIcon name="insert_link" className="text-base" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-slate-900 dark:text-white truncate">{v.page}</p>
                            <p className="text-[11px] text-slate-400 dark:text-brand-500 truncate">{v.path}</p>
                          </div>
                        </div>
                      </td>
                      <td>
                        <code className="text-xs bg-slate-100 dark:bg-brand-800/40 px-2 py-1 rounded-md font-mono text-slate-600 dark:text-brand-200">
                          {v.ipAddress || '-'}
                        </code>
                      </td>
                      <td>
                        <span className="text-sm text-slate-600 dark:text-brand-100/70">{v.country || '-'}</span>
                      </td>
                      <td>
                        <div className="flex items-center gap-2">
                          <MaterialIcon name={getDeviceIcon(v.device)} className="text-lg text-slate-400 dark:text-brand-500" />
                          <span className="text-sm capitalize text-slate-600 dark:text-brand-100/70">{v.device}</span>
                        </div>
                      </td>
                      <td>
                        <span className="text-sm text-slate-600 dark:text-brand-100/70">{v.browser || '-'}</span>
                      </td>
                      <td>
                        <span className="text-sm text-slate-600 dark:text-brand-100/70">{v.os || '-'}</span>
                      </td>
                      <td>
                        <span className="text-xs text-slate-500 dark:text-brand-400 font-medium" title={new Date(v.createdAt).toLocaleString('id-ID')}>
                          {timeAgo(v.createdAt)}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="p-6 flex items-center justify-between border-t border-slate-100 dark:border-brand-800/40">
              <p className="text-xs text-slate-500 dark:text-brand-400 font-medium">
                Halaman {pagination.page} dari {pagination.totalPages}
              </p>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => fetchVisitors(pagination.page - 1)}
                  disabled={pagination.page <= 1}
                  className="admin-btn-secondary py-2 px-4 text-xs disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Sebelumnya
                </button>
                {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                  const start = Math.max(1, pagination.page - 2);
                  const p = start + i;
                  if (p > pagination.totalPages) return null;
                  return (
                    <button
                      key={p}
                      onClick={() => fetchVisitors(p)}
                      className={`w-8 h-8 rounded-lg text-xs font-bold transition-all ${
                        p === pagination.page
                          ? 'bg-brand-600 text-white'
                          : 'text-slate-500 dark:text-brand-300/60 hover:bg-slate-100 dark:hover:bg-brand-800/40'
                      }`}
                    >
                      {p}
                    </button>
                  );
                })}
                <button
                  onClick={() => fetchVisitors(pagination.page + 1)}
                  disabled={pagination.page >= pagination.totalPages}
                  className="admin-btn-secondary py-2 px-4 text-xs disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Selanjutnya
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
