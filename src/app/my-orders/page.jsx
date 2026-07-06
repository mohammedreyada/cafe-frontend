'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/services/api';

const statusColors = {
  Pending: 'bg-yellow-100 text-yellow-700',
  Preparing: 'bg-blue-100 text-blue-700',
  Ready: 'bg-green-100 text-green-700',
  Completed: 'bg-gray-100 text-gray-700',
  Cancelled: 'bg-red-100 text-red-700',
};

export default function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const router = useRouter();

  const fetchOrders = useCallback(async () => {
    try {
      const response = await api.get('/orders');
      setOrders(response.data.data.orders);
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
      return;
    }
    fetchOrders();
  }, [fetchOrders, router]);

  if (loading) {
    return <div className="mt-20 text-center text-xl">Loading Orders...</div>;
  }

  return (
    <div className="container mx-auto p-6">
      <h1 className="mb-8 text-3xl font-bold text-gray-800">My Orders 📦</h1>

      <div className="space-y-6">
        {orders.length === 0 ? (
          <p className="text-center text-lg text-gray-500">
            You haven't placed any orders yet.
          </p>
        ) : (
          orders.map((order) => {
            // فصل اسم العميل ورقم الطاولة من حقل الملاحظات
            let customerName = '';
            let tableNumber = '';
            if (order.notes) {
              const parts = order.notes.split('|');
              customerName = parts[0]?.replace('Customer:', '').trim() || '';
              tableNumber = parts[1]?.replace('Table:', '').trim() || '';
            }

            return (
              <div key={order._id} className="rounded-xl border bg-white p-6 shadow-md">
                <div className="mb-4 flex items-center justify-between border-b pb-3">
                  <span className="text-sm text-gray-500">
                    Order #{order._id.substring(0, 8)}
                  </span>
                  <span className={`rounded-full px-3 py-1 text-sm font-semibold ${statusColors[order.status]}`}>
                    {order.status}
                  </span>
                </div>

                {/* ====== قسم عرض بيانات العميل والطاولة ====== */}
                {(customerName || tableNumber) && (
                  <div className="mb-3 flex flex-wrap gap-4 bg-gray-50 p-3 rounded-md text-sm text-gray-600">
                    {customerName && (
                      <span className="font-medium">👤 {customerName}</span>
                    )}
                    {tableNumber && (
                      <span className="font-medium">🪑 Table: {tableNumber}</span>
                    )}
                  </div>
                )}
                {/* ============================================== */}

                <div className="space-y-2">
                  {order.items.map((item, index) => (
                    <div key={index} className="flex justify-between">
                      <span>
                        {item.quantity}x{' '}
                        {item.product?.name || 'Deleted Product'}
                      </span>
                      <span className="text-gray-500">
                        {item.price * item.quantity} EGP
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-4 flex justify-between border-t pt-3 font-bold">
                  <span>Total</span>
                  <span className="text-green-600">{order.totalPrice} EGP</span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}