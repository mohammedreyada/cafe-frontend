'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/services/api';

const inputClass =
  'w-full rounded-md border p-2 focus:outline-none focus:ring-2 focus:ring-green-500';

export default function Categories() {
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const router = useRouter();

  const fetchCategories = useCallback(async () => {
    try {
      const response = await api.get('/categories');
      setCategories(response.data.data.categories);
    } catch (error) {
      console.error('Error fetching categories:', error);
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

    fetchCategories();
  }, [fetchCategories, router]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setSubmitting(true);

    try {
      await api.post('/categories', {
        name,
        description,
      });

      setName('');
      setDescription('');

      fetchCategories();
    } catch (error) {
      alert(
        error.response?.data?.message ||
          'Failed to add category'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this category?')) {
      return;
    }

    try {
      await api.delete(`/categories/${id}`);

      fetchCategories();
    } catch (error) {
      alert(
        error.response?.data?.message ||
          'Cannot delete category (it might have products attached)'
      );
    }
  };

  if (loading) {
    return (
      <div className="mt-20 text-center text-xl">
        Loading Categories...
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6">
      <h1 className="mb-8 text-3xl font-bold text-gray-800">
        Categories Management 🗂️
      </h1>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">

        {/* Add Category */}
        <div className="lg:col-span-1">
          <form
            onSubmit={handleSubmit}
            className="space-y-4 rounded-xl bg-white p-6 shadow-md"
          >
            <h2 className="text-xl font-bold text-gray-700">
              Add New Category
            </h2>

            <input
              type="text"
              placeholder="Category Name (e.g. Hot Drinks)"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={inputClass}
              required
            />

            <textarea
              placeholder="Short Description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className={inputClass}
            />

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-md bg-green-600 py-2 text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? 'Adding...' : 'Add Category'}
            </button>
          </form>
        </div>

        {/* Categories List */}
        <div className="rounded-xl bg-white p-6 shadow-md lg:col-span-2">
          <h2 className="mb-4 text-xl font-bold text-gray-700">
            Existing Categories
          </h2>

          {categories.length === 0 ? (
            <p className="text-center text-gray-500">
              No categories found.
            </p>
          ) : (
            <div className="space-y-3">
              {categories.map((category) => (
                <div
                  key={category._id}
                  className="flex items-center justify-between border-b pb-2"
                >
                  <div>
                    <h3 className="text-lg font-semibold text-gray-800">
                      {category.name}
                    </h3>

                    <p className="text-sm text-gray-500">
                      {category.description}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleDelete(category._id)}
                    className="text-sm font-medium text-red-500 transition hover:text-red-700"
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}