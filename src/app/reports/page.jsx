'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/services/api';
// استيراد مكونات الرسوم البيانية
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';

// ألوان للرسم البياني الدائري
const PIE_COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

export default function Reports() {
  const [daily, setDaily] = useState(null);
  const [monthly, setMonthly] = useState(null);
  const [loading, setLoading] = useState(true);

  const router = useRouter();

  const fetchReports = useCallback(async () => {
    try {
      const [dailyResponse, monthlyResponse] = await Promise.all([
        api.get('/dashboard/reports/daily'),
        api.get('/dashboard/reports/monthly'),
      ]);

      setDaily(dailyResponse.data.data);
      setMonthly(monthlyResponse.data.data);
    } catch (error) {
      console.error('Error fetching reports:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const role = localStorage.getItem('role');

    if (role !== 'Admin') {
      router.push('/');
      return;
    }

    fetchReports();
  }, [fetchReports, router]);

  if (loading) {
    return <div className="mt-20 text-center text-xl">Loading Reports...</div>;
  }

  if (!daily || !monthly) {
    return null;
  }

  return (
    <div className="container mx-auto p-6">
      <h1 className="mb-8 text-3xl font-bold text-gray-800">Sales Reports 📊</h1>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        
        {/* === التقرير اليومي === */}
        <div className="rounded-xl border-t-4 border-blue-500 bg-white p-6 shadow-md">
          <h2 className="mb-6 text-2xl font-bold text-blue-600">Daily Report (Today)</h2>

          <div className="mb-6 grid grid-cols-2 gap-4">
            <div className="rounded-lg bg-blue-50 p-4">
              <p className="text-sm text-gray-500">Total Revenue</p>
              <p className="text-2xl font-bold text-blue-700">{daily.summary.totalRevenue || 0} EGP</p>
            </div>
            <div className="rounded-lg bg-blue-50 p-4">
              <p className="text-sm text-gray-500">Total Orders</p>
              <p className="text-2xl font-bold text-blue-700">{daily.summary.totalOrders || 0}</p>
            </div>
          </div>

          <h3 className="mb-4 font-bold">Top Selling Products (Bar Chart)</h3>
          
          {/* الرسم البياني الشريطي */}
          {daily.topProducts.length === 0 ? (
            <p className="text-gray-400 text-center py-10">No sales today.</p>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={daily.topProducts}>
                <XAxis dataKey="name" stroke="#8884d8" />
                <YAxis />
                <Tooltip cursor={{ fill: 'transparent' }} />
                <Bar dataKey="totalSold" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* === التقرير الشهري === */}
        <div className="rounded-xl border-t-4 border-green-500 bg-white p-6 shadow-md">
          <h2 className="mb-6 text-2xl font-bold text-green-600">Monthly Report (This Month)</h2>

          <div className="mb-6 grid grid-cols-3 gap-4">
            <div className="rounded-lg bg-green-50 p-4 text-center">
              <p className="text-xs text-gray-500">Revenue</p>
              <p className="text-xl font-bold text-green-700">{monthly.summary.totalRevenue || 0} EGP</p>
            </div>
            <div className="rounded-lg bg-green-50 p-4 text-center">
              <p className="text-xs text-gray-500">Orders</p>
              <p className="text-xl font-bold text-green-700">{monthly.summary.totalOrders || 0}</p>
            </div>
            <div className="rounded-lg bg-green-50 p-4 text-center">
              <p className="text-xs text-gray-500">Avg Order</p>
              <p className="text-xl font-bold text-green-700">{monthly.avgOrderValue.toFixed(2)} EGP</p>
            </div>
          </div>

          <h3 className="mb-4 font-bold">Top Selling Products (Pie Chart)</h3>

          {/* الرسم البياني الدائري */}
          {monthly.topProducts.length === 0 ? (
            <p className="text-gray-400 text-center py-10">No sales this month.</p>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie 
                  data={monthly.topProducts} 
                  dataKey="totalSold" 
                  nameKey="name" 
                  cx="50%" 
                  cy="50%" 
                  outerRadius={80} 
                  label
                >
                  {monthly.topProducts.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

      </div>
    </div>
  );
}