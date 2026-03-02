'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function AdminLoginPage() {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/admin/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Authentication failed');
      }

      router.push('/admin');
    } catch (err: any) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#fcf8f5' }}>
      <div className="max-w-md w-full mx-4">
        <div className="bg-white p-8" style={{
          border: '3px solid #051c2c',
          borderRadius: '0'
        }}>
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="font-bold mb-2 uppercase" style={{
              fontSize: '36px',
              color: '#051c2c',
              fontWeight: 700,
              letterSpacing: '1px'
            }}>
              Admin Login
            </h1>
            <p style={{
              color: '#141414',
              fontSize: '15px'
            }}>
              Wharfside Watersports Management
            </p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="px-4 py-3 mb-6" style={{
              backgroundColor: '#fff',
              border: '2px solid #dc2626',
              borderRadius: '0',
              color: '#dc2626',
              fontSize: '14px'
            }}>
              {error}
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleSubmit}>
            <div className="mb-6">
              <label htmlFor="password" className="block mb-3 uppercase" style={{
                color: '#051c2c',
                fontSize: '14px',
                fontWeight: 700,
                letterSpacing: '0.5px'
              }}>
                Admin Password
              </label>
              <input
                type="password"
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full px-4 py-3 border transition-colors"
                style={{
                  borderColor: '#e8e8e8',
                  borderRadius: '0',
                  borderWidth: '2px',
                  color: '#141414',
                  backgroundColor: 'white',
                  fontSize: '14px'
                }}
                placeholder="Enter admin password"
                autoFocus
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full font-bold uppercase transition-all duration-200"
              style={{
                backgroundColor: loading ? '#9ca3af' : '#051c2c',
                color: '#ffffff',
                border: loading ? '2px solid #9ca3af' : '2px solid #051c2c',
                borderRadius: '0',
                padding: '14px 24px',
                fontSize: '15px',
                fontWeight: 700,
                letterSpacing: '1px',
                cursor: loading ? 'not-allowed' : 'pointer'
              }}
              onMouseEnter={(e) => {
                if (!loading) {
                  e.currentTarget.style.backgroundColor = '#f3d54e';
                  e.currentTarget.style.borderColor = '#f3d54e';
                }
              }}
              onMouseLeave={(e) => {
                if (!loading) {
                  e.currentTarget.style.backgroundColor = '#051c2c';
                  e.currentTarget.style.borderColor = '#051c2c';
                }
              }}
            >
              {loading ? 'Logging in...' : 'Login'}
            </button>
          </form>

          {/* Back Link */}
          <div className="mt-6 text-center">
            <a href="/" className="uppercase transition-colors" style={{
              color: '#003057',
              fontSize: '13px',
              fontWeight: 700,
              textDecoration: 'none',
              letterSpacing: '0.5px'
            }}>
              ← Back to Home
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
