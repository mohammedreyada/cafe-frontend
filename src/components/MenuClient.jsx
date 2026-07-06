'use client';

import { useMemo, useState } from 'react';
import api from '@/services/api';
import PrintReceipt from './PrintReceipt'; // استيراد مكون الفاتورة

export default function MenuClient({ menu }) {
  const [cart, setCart] = useState([]);
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [lastOrder, setLastOrder] = useState(null); // لحفظ بيانات آخر طلب للطباعة
  
  const [customerName, setCustomerName] = useState('');
  const [tableNumber, setTableNumber] = useState('');

  const addToCart = (product) => {
    setCart((prevCart) => {
      const existingItem = prevCart.find((item) => item.product === product._id);
      if (existingItem) {
        return prevCart.map((item) =>
          item.product === product._id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prevCart, { product: product._id, name: product.name, price: product.price, quantity: 1 }];
    });
    setOrderSuccess(false);
  };

  const updateCartQuantity = (productId, amount) => {
    setCart((prevCart) => {
      return prevCart
        .map((item) =>
          item.product === productId ? { ...item, quantity: item.quantity + amount } : item
        )
        .filter((item) => item.quantity > 0);
    });
  };

  const placeOrder = async () => {
    if (cart.length === 0) return alert('Cart is empty!');
    const token = localStorage.getItem('token');
    if (!token) return alert('Please login to place an order.');

    setLoading(true);
    try {
      const orderNotes = `Customer: ${customerName || 'N/A'} | Table: ${tableNumber || 'N/A'}`;
      
      const response = await api.post('/orders', { 
        items: cart,
        notes: orderNotes 
      });
      
      // حفظ بيانات الطلب الذي تم إنشاؤه للتو لاستخدامها في الفاتورة
      const orderData = {
        _id: response.data.data.order._id,
        items: cart,
        totalPrice: response.data.data.order.totalPrice,
        notes: orderNotes
      };
      
      setLastOrder(orderData);
      setCart([]);
      setCustomerName('');
      setTableNumber('');
      setOrderSuccess(true);

      // تشغيل نافذة الطباعة تلقائياً بعد ثانية من نجاح الطلب
      setTimeout(() => {
        window.print();
      }, 500);

    } catch (error) {
      alert(error.response?.data?.message || 'Failed to place order');
    } finally {
      setLoading(false);
    }
  };

  const totalPrice = useMemo(() => {
    return cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  }, [cart]);

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
      
      {/* === قسم المنيو === */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:col-span-2">
        {menu.map((category) => (
          <div key={category._id} className="rounded-xl border bg-white p-4 shadow-sm">
            <h2 className="mb-3 border-b pb-2 text-xl font-bold text-gray-800">{category.name}</h2>
            <div className="divide-y">
              {category.products.map((product) => (
                <div key={product._id} className="flex items-center justify-between py-3">
                  <div className="flex-1">
                    <h3 className="text-base font-bold text-gray-900">{product.name}</h3>
                    <p className="text-sm text-green-600 font-semibold">{product.price} EGP</p>
                  </div>
                  <div>
                    {product.stockQuantity === 0 ? (
                      <span className="text-xs text-red-600 font-bold bg-red-50 px-3 py-2 rounded-md cursor-not-allowed">Out of Stock</span>
                    ) : (
                      <button type="button" onClick={() => addToCart(product)} className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 text-sm font-bold transition shadow-sm">+ Add</button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* === قسم السلة === */}
      <div className="lg:col-span-1">
        <div className="sticky top-20 rounded-xl border bg-white p-6 shadow-md">
          <h2 className="mb-4 text-xl font-bold text-gray-800 border-b pb-3">Your Order 🧾</h2>

          {orderSuccess && (
            <div className="mb-4 rounded bg-green-50 p-3 text-green-700 font-medium text-sm">
              ✅ Order placed successfully! Printing receipt...
            </div>
          )}

          <div className="mb-4 space-y-3">
            <input type="text" placeholder="Customer Name (اسم العميل)" value={customerName} onChange={(e) => setCustomerName(e.target.value)} className="w-full p-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
            <input type="text" placeholder="Table Number (رقم الطاولة)" value={tableNumber} onChange={(e) => setTableNumber(e.target.value)} className="w-full p-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
          </div>

          {cart.length === 0 ? (
            <p className="text-gray-400 text-center py-6">No items added yet.</p>
          ) : (
            <div className="mb-4 space-y-4">
              {cart.map((item) => (
                <div key={item.product} className="flex flex-col border-b pb-3">
                  <div className="flex justify-between mb-2">
                    <span className="font-semibold text-gray-800 text-sm">{item.name}</span>
                    <span className="font-bold text-gray-600 text-sm">{item.price * item.quantity} EGP</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3 bg-gray-50 rounded-lg p-1">
                      <button onClick={() => updateCartQuantity(item.product, -1)} className="bg-white text-gray-700 w-7 h-7 rounded-md hover:bg-gray-200 font-bold shadow-sm transition">-</button>
                      <span className="font-bold w-5 text-center">{item.quantity}</span>
                      <button onClick={() => updateCartQuantity(item.product, 1)} className="bg-white text-gray-700 w-7 h-7 rounded-md hover:bg-gray-200 font-bold shadow-sm transition">+</button>
                    </div>
                    <button onClick={() => updateCartQuantity(item.product, -item.quantity)} className="text-red-500 hover:text-red-700 text-xs font-medium">Remove</button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="mb-4 flex justify-between border-t pt-4 text-lg font-bold text-gray-900">
            <span>Total:</span>
            <span className="text-green-700">{totalPrice} EGP</span>
          </div>

          <button type="button" onClick={placeOrder} disabled={cart.length === 0 || loading} className="w-full rounded-lg bg-green-600 py-3 text-white transition hover:bg-green-700 disabled:bg-gray-300 font-bold shadow-md">
            {loading ? 'Placing Order...' : 'Place Order & Print'}
          </button>
        </div>
      </div>

      {/* مكون الفاتورة المخفي الذي سيتم طباعته */}
      <PrintReceipt order={lastOrder} />
    </div>
  );
}