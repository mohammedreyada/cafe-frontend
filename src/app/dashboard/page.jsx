'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/services/api';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem('token');
    const role = localStorage.getItem('role');

    if (!token || role !== 'Admin') {
      router.push('/');
      return;
    }

    const fetchStats = async () => {
      try {
        const response = await api.get('/dashboard/stats');
        setStats(response.data.data);
      } catch (error) {
        console.error('Error fetching dashboard statistics:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [router]);

  if (loading) {
    return (
      <div className="flex items-center justify-center mt-20">
        <p className="text-gray-400 text-base animate-pulse">Loading dashboard...</p>
      </div>
    );
  }

  if (!stats) return null;

  return (
    <div className="max-w-6xl mx-auto px-6 py-10">
      <h1 className="text-xl font-medium text-gray-800 mb-8 flex items-center gap-2">
        <span className="text-blue-500">⬡</span>
        Admin dashboard
      </h1>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 mb-8">
        <StatCard
          title="Revenue today"
          value={`${stats.todayRevenue} EGP`}
          accent="green"
          icon="💵"
        />
        <StatCard
          title="Orders today"
          value={stats.todayOrders}
          accent="blue"
          icon="🛍"
        />
        <StatCard
          title="Total products"
          value={stats.totalProducts}
          accent="purple"
          icon="📦"
        />
        <StatCard
          title="Total users"
          value={stats.totalUsers}
          accent="amber"
          icon="👥"
        />
      </div>

      {/* Low stock */}
      <div className="rounded-xl border border-red-200 bg-white p-6">
        <h2 className="text-sm font-medium text-red-600 mb-4 flex items-center gap-1.5">
          <span>⚠</span> Low stock alerts
        </h2>

        {stats.lowStockProducts.length === 0 ? (
          <p className="text-sm text-gray-400">All products are well stocked.</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-left text-xs uppercase tracking-wide text-gray-400 font-medium pb-2">
                  Product name
                </th>
                <th className="text-right text-xs uppercase tracking-wide text-gray-400 font-medium pb-2">
                  Qty remaining
                </th>
              </tr>
            </thead>
            <tbody>
              {stats.lowStockProducts.map((product) => (
                <tr key={product._id} className="border-b border-gray-50 last:border-none">
                  <td className="py-2.5 text-gray-700">{product.name}</td>
                  <td className="py-2.5 text-right">
                    <span className="inline-block bg-red-50 text-red-500 text-xs font-medium px-2 py-0.5 rounded">
                      {product.stockQuantity}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

const accentMap = {
  green:  { bar: 'bg-green-500',  text: 'text-green-500'  },
  blue:   { bar: 'bg-blue-500',   text: 'text-blue-500'   },
  purple: { bar: 'bg-purple-500', text: 'text-purple-500' },
  amber:  { bar: 'bg-amber-500',  text: 'text-amber-500'  },
};

function StatCard({ title, value, accent, icon }) {
  const { bar, text } = accentMap[accent];
  return (
    <div className="relative rounded-xl border border-gray-100 bg-white p-5 overflow-hidden">
      <div className={`absolute top-0 left-0 right-0 h-0.5 ${bar}`} />
      <p className="text-xs text-gray-400 mb-2">{title}</p>
      <p className={`text-2xl font-medium ${text}`}>{value}</p>
    </div>
  );
}