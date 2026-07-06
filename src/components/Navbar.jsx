'use client';

import Link from 'next/link';
import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';

const navLinkClass = 'text-gray-600 hover:text-green-600 px-3 py-2 rounded-md text-sm font-medium';

export default function Navbar() {
  const [token, setToken] = useState(null);
  const [role, setRole] = useState(null);
  const router = useRouter();

  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    const storedRole = localStorage.getItem('role');
    setToken(storedToken);
    setRole(storedRole);
  }, []);

  const handleLogout = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    setToken(null);
    setRole(null);
    router.push('/');
    router.refresh();
  }, [router]);

  return (
    <nav className="sticky top-0 z-50 bg-white shadow-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex-shrink-0 text-2xl font-bold text-green-600">
          Restaurant & Café
        </Link>

        <div className="hidden items-center space-x-4 md:flex">
          <Link href="/" className={navLinkClass}>Menu</Link>

          {role === 'Admin' && (
            <>
              <Link href="/dashboard" className={navLinkClass}>Dashboard</Link>
              <Link href="/orders" className={navLinkClass}>Orders</Link>
              <Link href="/products" className={navLinkClass}>Products</Link>
              <Link href="/inventory" className={navLinkClass}>Inventory</Link>
              <Link href="/categories" className={navLinkClass}>Categories</Link>
              <Link href="/reports" className={navLinkClass}>Reports</Link>
            </>
          )}

          {token && role !== 'Admin' && (
            <Link href="/my-orders" className={navLinkClass}>My Orders</Link>
          )}

          {token ? (
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-md bg-red-500 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-red-600"
            >
              Logout
            </button>
          ) : (
            <div className="flex items-center space-x-2">
              <Link href="/login" className="rounded-md bg-green-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-green-700">
                Login
              </Link>
              <Link href="/register" className="rounded-md bg-gray-200 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-300">
                Sign Up
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}