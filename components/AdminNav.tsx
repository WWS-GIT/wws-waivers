'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';

export default function AdminNav() {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await fetch('/api/admin/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'logout' }),
      });
      router.push('/admin/login');
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const navItems = [
    { href: '/admin', label: 'Dashboard' },
    { href: '/admin/waivers', label: 'Waivers' },
    { href: '/admin/questions', label: 'Questions' },
    { href: '/admin/boats', label: 'Boat Types' },
    { href: '/admin/damage-items', label: 'Damage Items' },
    { href: '/admin/insurance', label: 'Insurance' },
    { href: '/admin/config', label: 'Configuration' },
  ];

  return (
    <nav className="text-white" style={{
      backgroundColor: '#051c2c',
      borderBottom: '3px solid #f3d54e'
    }}>
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo/Brand */}
          <div className="flex items-center">
            <Link href="/admin" className="font-bold uppercase" style={{
              fontSize: '18px',
              fontWeight: 700,
              letterSpacing: '1px',
              color: '#ffffff'
            }}>
              Wharfside Admin
            </Link>
          </div>

          {/* Navigation Links */}
          <div className="hidden md:flex items-center space-x-1">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="px-4 py-2 text-sm font-bold uppercase transition-all"
                style={{
                  backgroundColor: pathname === item.href ? '#f3d54e' : 'transparent',
                  color: pathname === item.href ? '#051c2c' : '#ffffff',
                  borderRadius: '0',
                  fontSize: '13px',
                  fontWeight: 700,
                  letterSpacing: '0.5px'
                }}
                onMouseEnter={(e) => {
                  if (pathname !== item.href) {
                    e.currentTarget.style.backgroundColor = '#003057';
                  }
                }}
                onMouseLeave={(e) => {
                  if (pathname !== item.href) {
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }
                }}
              >
                {item.label}
              </Link>
            ))}
          </div>

          {/* Logout Button */}
          <div>
            <button
              onClick={handleLogout}
              className="px-4 py-2 text-sm font-bold uppercase transition-all"
              style={{
                backgroundColor: '#dc2626',
                color: '#ffffff',
                border: '2px solid #dc2626',
                borderRadius: '0',
                fontSize: '13px',
                fontWeight: 700,
                letterSpacing: '0.5px'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#b91c1c';
                e.currentTarget.style.borderColor = '#b91c1c';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = '#dc2626';
                e.currentTarget.style.borderColor = '#dc2626';
              }}
            >
              Logout
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        <div className="md:hidden pb-3">
          <div className="flex flex-col space-y-1">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="px-3 py-2 text-sm font-bold uppercase transition-all"
                style={{
                  backgroundColor: pathname === item.href ? '#f3d54e' : 'transparent',
                  color: pathname === item.href ? '#051c2c' : '#ffffff',
                  borderRadius: '0',
                  fontSize: '13px',
                  fontWeight: 700,
                  letterSpacing: '0.5px'
                }}
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </nav>
  );
}
