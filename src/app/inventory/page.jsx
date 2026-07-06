'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/services/api';

export default function Inventory() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const router = useRouter();

  const fetchProducts = useCallback(async () => {
    try {
      const response = await api.get('/products');
      setProducts(response.data.data.products);
    } catch (error) {
      console.error('Error fetching products:', error);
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

    fetchProducts();
  }, [fetchProducts, router]);

  const updateStock = async (id, currentStock, change) => {
    const newStock = Math.max(0, currentStock + change);

    try {
      // استخدام FormData لتجنب مشاكل Multer في الـ Backend
      const formData = new FormData();
      formData.append('stockQuantity', newStock);

      await api.patch(`/products/${id}`, formData);
      
      fetchProducts(); // تحديث القائمة
    } catch (error) {
      console.error('Error details:', error.response?.data);
      alert(error.response?.data?.message || 'Failed to update stock');
    }
  };

  if (loading) {
    return (
      <div className="mt-20 text-center text-xl">
        Loading Inventory...
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6">
      <h1 className="mb-8 text-3xl font-bold text-gray-800">
        Inventory Management 📦
      </h1>

      <div className="overflow-hidden rounded-xl bg-white shadow-md">
        <table className="w-full border-collapse text-left">
          <thead className="border-b bg-gray-100">
            <tr>
              <th className="p-4">Product Name</th>
              <th className="p-4">Current Stock</th>
              <th className="p-4 text-center">
                Quick Adjust
              </th>
            </tr>
          </thead>

          <tbody>
            {products.map((product) => (
              <tr
                key={product._id}
                className="border-b hover:bg-gray-50"
              >
                <td className="p-4 font-medium">
                  {product.name}
                </td>

                <td className="p-4">
                  <span
                    className={`rounded-full px-3 py-1 text-sm font-semibold ${
                      product.stockQuantity === 0
                        ? 'bg-red-100 text-red-700'
                        : product.stockQuantity <= 5
                        ? 'bg-yellow-100 text-yellow-700'
                        : 'bg-green-100 text-green-700'
                    }`}
                  >
                    {product.stockQuantity} units
                  </span>
                </td>

                <td className="p-4">
                  <div className="flex items-center justify-center space-x-2">
                    <button
                      type="button"
                      onClick={() =>
                        updateStock(
                          product._id,
                          product.stockQuantity,
                          -1
                        )
                      }
                      className="h-8 w-8 rounded-full bg-red-500 font-bold text-white transition hover:bg-red-600"
                    >
                      -
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        updateStock(
                          product._id,
                          product.stockQuantity,
                          1
                        )
                      }
                      className="h-8 w-8 rounded-full bg-green-500 font-bold text-white transition hover:bg-green-600"
                    >
                      +
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        updateStock(
                          product._id,
                          product.stockQuantity,
                          10
                        )
                      }
                      className="h-8 rounded-full bg-blue-500 px-3 text-xs font-bold text-white transition hover:bg-blue-600"
                    >
                      +10
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {products.length === 0 && (
          <p className="p-4 text-center text-gray-500">
            No products found.
          </p>
        )}
      </div>
    </div>
  );
}