'use client';
import { useState, useEffect } from 'react';
import api from '@/services/api';
import { useRouter } from 'next/navigation';

export default function ManageProducts() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({ name: '', description: '', price: '', category: '', stockQuantity: '' });
  const router = useRouter();

  useEffect(() => {
    const role = localStorage.getItem('role');
    if (role !== 'Admin') {
      router.push('/');
      return;
    }
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [prodRes, catRes] = await Promise.all([
        api.get('/products'),
        api.get('/categories')
      ]);
      setProducts(prodRes.data.data.products);
      setCategories(catRes.data.data.categories);
    } catch (error) {
      console.error('Error fetching data', error);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await api.patch(`/products/${editingId}`, formData);
      } else {
        await api.post('/products', formData);
      }
      setFormData({ name: '', description: '', price: '', category: '', stockQuantity: '' });
      setEditingId(null);
      setShowForm(false);
      fetchData(); // تحديث القائمة
    } catch (error) {
      alert('Error saving product');
    }
  };

  const handleEdit = (product) => {
    setFormData({
      name: product.name,
      description: product.description,
      price: product.price,
      category: product.category._id,
      stockQuantity: product.stockQuantity
    });
    setEditingId(product._id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        await api.delete(`/products/${id}`);
        fetchData();
      } catch (error) {
        alert('Failed to delete');
      }
    }
  };

  return (
    <div className="container mx-auto p-6">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Manage Products 🍔</h1>
        <button 
          onClick={() => { setShowForm(!showForm); setEditingId(null); setFormData({ name: '', description: '', price: '', category: '', stockQuantity: '' }); }}
          className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700"
        >
          {showForm ? 'Close Form' : '+ Add Product'}
        </button>
      </div>

      {/* نموذج الإضافة والتعديل */}
      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl shadow-md mb-8 grid grid-cols-1 md:grid-cols-2 gap-4">
          <input type="text" name="name" placeholder="Product Name" value={formData.name} onChange={handleChange} className="border p-2 rounded-md" required />
          <input type="number" name="price" placeholder="Price" value={formData.price} onChange={handleChange} className="border p-2 rounded-md" required />
          <input type="number" name="stockQuantity" placeholder="Stock Quantity" value={formData.stockQuantity} onChange={handleChange} className="border p-2 rounded-md" required />
          <select name="category" value={formData.category} onChange={handleChange} className="border p-2 rounded-md" required>
            <option value="">Select Category</option>
            {categories.map((cat) => (
              <option key={cat._id} value={cat._id}>{cat.name}</option>
            ))}
          </select>
          <textarea name="description" placeholder="Description" value={formData.description} onChange={handleChange} className="border p-2 rounded-md md:col-span-2"></textarea>
          <button type="submit" className="bg-blue-600 text-white py-2 rounded-md hover:bg-blue-700 md:col-span-2">
            {editingId ? 'Update Product' : 'Create Product'}
          </button>
        </form>
      )}

      {/* جدول المنتجات */}
      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead className="bg-gray-100 border-b">
            <tr>
              <th className="p-4">Name</th>
              <th className="p-4">Category</th>
              <th className="p-4">Price</th>
              <th className="p-4">Stock</th>
              <th className="p-4">Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr key={product._id} className="border-b hover:bg-gray-50">
                <td className="p-4 font-medium">{product.name}</td>
                <td className="p-4 text-gray-500">{product.category?.name || 'N/A'}</td>
                <td className="p-4">{product.price} EGP</td>
                <td className="p-4">
                  <span className={`px-2 py-1 rounded ${product.stockQuantity <= 5 ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                    {product.stockQuantity}
                  </span>
                </td>
                <td className="p-4 flex space-x-2">
                  <button onClick={() => handleEdit(product)} className="text-blue-500 hover:underline">Edit</button>
                  <button onClick={() => handleDelete(product._id)} className="text-red-500 hover:underline">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}