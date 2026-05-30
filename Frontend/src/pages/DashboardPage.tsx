import { useState, useEffect } from 'react';
import {
  Package,
  AlertCircle,
  XCircle,
  CheckCircle,
  DollarSign,
  TrendingUp,
  FolderTree,
  Tag,
  Loader2,
} from 'lucide-react';
import { Layout } from '../components/Layout';
import { getDashboardStats } from '../api';
import { DashboardStats } from '../types';

export function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setIsLoading(true);
    setError('');

    getDashboardStats()
      .then(setStats)
      .catch((err: any) => setError(err?.message || 'Unable to load dashboard stats.'))
      .finally(() => setIsLoading(false));
  }, []);

  const statsItems = [
    {
      title: 'Total Items',
      value: stats?.total_items ?? 0,
      icon: Package,
      iconColor: 'text-blue-500',
      bg: 'bg-blue-500/10',
    },
    {
      title: 'In Stock',
      value: stats?.in_stock ?? 0,
      icon: CheckCircle,
      iconColor: 'text-emerald-500',
      bg: 'bg-emerald-500/10',
    },
    {
      title: 'Low Stock',
      value: stats?.low_stock ?? 0,
      icon: AlertCircle,
      iconColor: 'text-amber-500',
      bg: 'bg-amber-500/10',
    },
    {
      title: 'Out of Stock',
      value: stats?.out_of_stock ?? 0,
      icon: XCircle,
      iconColor: 'text-red-500',
      bg: 'bg-red-500/10',
    },
    {
      title: 'Total Value',
      value: `$${(stats?.total_value ?? 0).toLocaleString()}`,
      icon: DollarSign,
      iconColor: 'text-indigo-500',
      bg: 'bg-indigo-500/10',
    },
    {
      title: 'Total Cost',
      value: `$${(stats?.total_cost ?? 0).toLocaleString()}`,
      icon: TrendingUp,
      iconColor: 'text-cyan-500',
      bg: 'bg-cyan-500/10',
    },
    {
      title: 'Inventories',
      value: stats?.inventory_count ?? 0,
      icon: FolderTree,
      iconColor: 'text-violet-500',
      bg: 'bg-violet-500/10',
    },
    {
      title: 'Categories',
      value: stats?.category_count ?? 0,
      icon: Tag,
      iconColor: 'text-pink-500',
      bg: 'bg-pink-500/10',
    },
  ];

  return (
    <Layout title="Dashboard">
      {error ? (
        <div className="mb-6 rounded-xl bg-rose-500/10 border border-rose-500 p-4 text-rose-100">
          {error}
        </div>
      ) : null}

      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-white" />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {statsItems.map((stat) => (
            <div
              key={stat.title}
              className="bg-slate-900 border border-slate-800 rounded-xl p-6 hover:shadow-lg hover:shadow-slate-900/50 transition-shadow duration-200"
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`p-3 rounded-lg ${stat.bg}`}>
                  <stat.icon className={`w-6 h-6 ${stat.iconColor}`} />
                </div>
              </div>
              <p className="text-slate-400 text-sm mb-1">{stat.title}</p>
              <p className="text-2xl font-bold text-white">{stat.value}</p>
            </div>
          ))}
        </div>
      )}
    </Layout>
  );
}
