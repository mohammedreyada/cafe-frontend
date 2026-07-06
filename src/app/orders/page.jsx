'use client';
import { useState, useEffect } from 'react';
import api from '@/services/api';
import { useRouter } from 'next/navigation';

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const router = useRouter();

  useEffect(() => {
    const role = localStorage.getItem('role');
    if (role !== 'Admin') {
      router.push('/');
      return;
    }
    fetchOrders();

    // التحديث التلقائي كل 5 ثوانٍ لجلب الطلبات الجديدة
    const interval = setInterval(() => {
      fetchOrders();
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const fetchOrders = async () => {
    try {
      const res = await api.get('/orders/all');
      setOrders(res.data.data.orders);
    } catch (error) {
      console.error(error);
    }
  };

  const updateStatus = async (id, status) => {
    try {
      await api.patch(`/orders/${id}/status`, { status });
      fetchOrders(); // تحديث القائمة بعد التغيير
    } catch (error) {
      alert('Failed to update status');
    }
  };

  return (
    <div className="container mx-auto p-6">
      <h1 className="text-3xl font-bold text-gray-800 mb-8">Manage Orders 📦</h1>
      
      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead className="bg-gray-100 border-b">
            <tr>
              <th className="p-4">Order ID</th>
              <th className="p-4">Customer / Table</th> {/* العمود الجديد */}
              <th className="p-4">Items</th>
              <th className="p-4">Total</th>
              <th className="p-4">Status</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order._id} className="border-b hover:bg-gray-50">
                <td className="p-4 text-sm text-gray-500">#{order._id.substring(0, 8)}</td>
                
                {/* عرض بيانات العميل (الملاحظات) */}
                <td className="p-4 text-sm font-medium text-gray-700 whitespace-normal">
                  {order.notes || 'N/A'}
                </td>
                
                <td className="p-4">
                  {order.items.map((item, idx) => (
                    <div key={idx} className="text-sm">
                      {item.quantity}x {item.product?.name || 'Deleted Product'}
                    </div>
                  ))}
                </td>
                <td className="p-4 font-bold">{order.totalPrice} EGP</td>
                <td className="p-4">
                  <select 
                    value={order.status}
                    onChange={(e) => updateStatus(order._id, e.target.value)}
                    className="border rounded-md px-2 py-1 focus:outline-none focus:ring-2 focus:ring-green-500 text-sm"
                  >
                    <option value="Pending">Pending</option>
                    <option value="Preparing">Preparing</option>
                    <option value="Ready">Ready</option>
                    <option value="Completed">Completed</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {orders.length === 0 && <p className="p-4 text-center text-gray-500">No orders yet.</p>}
      </div>
    </div>
  );
}