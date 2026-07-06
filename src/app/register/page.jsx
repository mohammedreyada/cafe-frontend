'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import api from '@/services/api';

const initialFormData = {
  name: '',
  email: '',
  password: '',
  phone: '',
};

const inputClass =
  'w-full rounded-md border px-4 py-2 focus:outline-none focus:ring-2 focus:ring-green-500';

export default function Register() {
  const [formData, setFormData] = useState(initialFormData);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const router = useRouter();

  const handleChange = ({ target }) => {
    const { name, value } = target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (error) {
      setError('');
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();

    setLoading(true);

    try {
      await api.post('/auth/register', formData);

      setFormData(initialFormData);

      router.push('/login');
    } catch (error) {
      setError(
        error.response?.data?.message || 'Registration failed'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100 px-4">
      <div className="w-full max-w-md rounded-lg bg-white p-8 shadow-md">
        <h2 className="mb-6 text-center text-2xl font-bold text-green-700">
          Create Account 🌱
        </h2>

        {error && (
          <p className="mb-4 rounded bg-red-50 p-2 text-center text-red-500">
            {error}
          </p>
        )}

        <form
          onSubmit={handleRegister}
          className="space-y-4"
        >
          <div>
            <label className="mb-1 block text-gray-700">
              Full Name
            </label>

            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className={inputClass}
              required
            />
          </div>

          <div>
            <label className="mb-1 block text-gray-700">
              Email
            </label>

            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className={inputClass}
              required
            />
          </div>

          <div>
            <label className="mb-1 block text-gray-700">
              Phone
            </label>

            <input
              type="text"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              className={inputClass}
              required
            />
          </div>

          <div>
            <label className="mb-1 block text-gray-700">
              Password
            </label>

            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              className={inputClass}
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-md bg-green-600 py-2 text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? 'Creating Account...' : 'Register'}
          </button>
        </form>

        <p className="mt-4 text-center text-gray-600">
          Already have an account?{' '}
          <Link
            href="/login"
            className="font-medium text-green-600 hover:underline"
          >
            Login here
          </Link>
        </p>
      </div>
    </div>
  );
}