'use client';

import { useState, useEffect } from 'react';
import AdminNav from '@/components/AdminNav';
import SendAdvanceLinkForm from '@/components/SendAdvanceLinkForm';
import type { AdminStats, WaiverSessionWithDetails } from '@/types';

export default function AdminDashboard() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [recentWaivers, setRecentWaivers] = useState<WaiverSessionWithDetails[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch('/api/admin/stats'),
      fetch('/api/admin/waivers?limit=10'),
    ])
      .then(async ([statsRes, waiversRes]) => {
        if (!statsRes.ok || !waiversRes.ok) throw new Error('Failed to fetch data');
        const statsData = await statsRes.json();
        const waiversData = await waiversRes.json();
        setStats(statsData);
        setRecentWaivers(waiversData.sessions);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Error loading dashboard:', err);
        setLoading(false);
      });
  }, []);

  const formatDate = (date: string | Date) => {
    return new Date(date).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen" style={{ backgroundColor: '#fcf8f5' }}>
        <AdminNav />
        <div className="flex items-center justify-center h-96">
          <div className="animate-spin rounded-full h-12 w-12" style={{
            border: '3px solid #e8e8e8',
            borderTopColor: '#051c2c'
          }}></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#fcf8f5' }}>
      <AdminNav />

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="font-bold uppercase" style={{
            fontSize: '36px',
            color: '#051c2c',
            fontWeight: 700,
            letterSpacing: '1px'
          }}>Dashboard</h1>
          <p style={{
            color: '#141414',
            fontSize: '15px',
            marginTop: '10px'
          }}>Overview of waiver activity</p>
        </div>

        {/* Stats Grid */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-white p-6" style={{
              border: '3px solid #051c2c',
              borderRadius: '0'
            }}>
              <h3 className="mb-2 uppercase" style={{
                fontSize: '12px',
                fontWeight: 700,
                color: '#051c2c',
                letterSpacing: '0.5px'
              }}>Today</h3>
              <p className="font-bold" style={{
                fontSize: '36px',
                color: '#f3d54e'
              }}>{stats.today_count}</p>
            </div>
            <div className="bg-white p-6" style={{
              border: '3px solid #003057',
              borderRadius: '0'
            }}>
              <h3 className="mb-2 uppercase" style={{
                fontSize: '12px',
                fontWeight: 700,
                color: '#051c2c',
                letterSpacing: '0.5px'
              }}>This Week</h3>
              <p className="font-bold" style={{
                fontSize: '36px',
                color: '#003057'
              }}>{stats.week_count}</p>
            </div>
            <div className="bg-white p-6" style={{
              border: '3px solid #f3d54e',
              borderRadius: '0'
            }}>
              <h3 className="mb-2 uppercase" style={{
                fontSize: '12px',
                fontWeight: 700,
                color: '#051c2c',
                letterSpacing: '0.5px'
              }}>This Month</h3>
              <p className="font-bold" style={{
                fontSize: '36px',
                color: '#f3d54e'
              }}>{stats.month_count}</p>
            </div>
            <div className="bg-white p-6" style={{
              border: '3px solid #051c2c',
              borderRadius: '0'
            }}>
              <h3 className="mb-2 uppercase" style={{
                fontSize: '12px',
                fontWeight: 700,
                color: '#051c2c',
                letterSpacing: '0.5px'
              }}>All Time</h3>
              <p className="font-bold" style={{
                fontSize: '36px',
                color: '#051c2c'
              }}>{stats.total_count}</p>
            </div>
          </div>
        )}

        {/* Send Advance Link Form */}
        <div className="mb-8">
          <SendAdvanceLinkForm />
        </div>

        {/* Recent Waivers */}
        <div className="bg-white" style={{
          border: '2px solid #e8e8e8',
          borderRadius: '0'
        }}>
          <div className="p-6" style={{
            borderBottom: '2px solid #e8e8e8'
          }}>
            <h2 className="font-bold uppercase" style={{
              fontSize: '24px',
              color: '#051c2c',
              fontWeight: 700,
              letterSpacing: '0.5px'
            }}>Recent Waivers</h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead style={{ backgroundColor: '#051c2c' }}>
                <tr>
                  <th className="px-6 py-3 text-left uppercase" style={{
                    fontSize: '11px',
                    fontWeight: 700,
                    color: '#ffffff',
                    letterSpacing: '0.5px'
                  }}>
                    Date
                  </th>
                  <th className="px-6 py-3 text-left uppercase" style={{
                    fontSize: '11px',
                    fontWeight: 700,
                    color: '#ffffff',
                    letterSpacing: '0.5px'
                  }}>
                    Captain
                  </th>
                  <th className="px-6 py-3 text-left uppercase" style={{
                    fontSize: '11px',
                    fontWeight: 700,
                    color: '#ffffff',
                    letterSpacing: '0.5px'
                  }}>
                    Boat Type
                  </th>
                  <th className="px-6 py-3 text-left uppercase" style={{
                    fontSize: '11px',
                    fontWeight: 700,
                    color: '#ffffff',
                    letterSpacing: '0.5px'
                  }}>
                    Guests
                  </th>
                  <th className="px-6 py-3 text-left uppercase" style={{
                    fontSize: '11px',
                    fontWeight: 700,
                    color: '#ffffff',
                    letterSpacing: '0.5px'
                  }}>
                    Score
                  </th>
                  <th className="px-6 py-3 text-left uppercase" style={{
                    fontSize: '11px',
                    fontWeight: 700,
                    color: '#ffffff',
                    letterSpacing: '0.5px'
                  }}>
                    Status
                  </th>
                  <th className="px-6 py-3 text-left uppercase" style={{
                    fontSize: '11px',
                    fontWeight: 700,
                    color: '#ffffff',
                    letterSpacing: '0.5px'
                  }}>
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white" style={{
                borderTop: '2px solid #e8e8e8'
              }}>
                {recentWaivers.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-4 text-center" style={{
                      color: '#141414',
                      fontSize: '14px',
                      borderBottom: '1px solid #e8e8e8'
                    }}>
                      No waivers found
                    </td>
                  </tr>
                ) : (
                  recentWaivers.map((waiver) => (
                    <tr key={waiver.id} className="transition-colors" style={{
                      borderBottom: '1px solid #e8e8e8'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = '#fcf8f5';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = 'white';
                    }}>
                      <td className="px-6 py-4 whitespace-nowrap" style={{
                        fontSize: '13px',
                        color: '#141414'
                      }}>
                        {formatDate(waiver.created_at)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap font-medium" style={{
                        fontSize: '13px',
                        color: '#051c2c'
                      }}>
                        {waiver.captain_first_name} {waiver.captain_last_name}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap" style={{
                        fontSize: '13px',
                        color: '#141414'
                      }}>
                        {waiver.boat_type_name}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap" style={{
                        fontSize: '13px',
                        color: '#141414'
                      }}>
                        {waiver.guest_count}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="font-bold" style={{
                          fontSize: '13px',
                          color: waiver.quiz_passed ? '#f3d54e' : '#dc2626'
                        }}>
                          {waiver.quiz_score}%
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="px-2 py-1 font-bold uppercase" style={{
                          fontSize: '10px',
                          backgroundColor: waiver.status === 'waivers_complete' ? '#f3d54e' : '#fcf8f5',
                          color: waiver.status === 'waivers_complete' ? '#051c2c' : '#141414',
                          border: waiver.status === 'waivers_complete' ? '2px solid #f3d54e' : '2px solid #e8e8e8',
                          borderRadius: '0',
                          letterSpacing: '0.5px'
                        }}>
                          {waiver.status.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <a
                          href={`/api/pdf/${waiver.id}`}
                          className="font-bold uppercase transition-colors"
                          style={{
                            fontSize: '12px',
                            color: '#003057',
                            textDecoration: 'none',
                            letterSpacing: '0.5px'
                          }}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          Download PDF
                        </a>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="p-4 text-center" style={{
            borderTop: '2px solid #e8e8e8'
          }}>
            <a href="/admin/waivers" className="font-bold uppercase transition-colors" style={{
              fontSize: '13px',
              color: '#003057',
              textDecoration: 'none',
              letterSpacing: '0.5px'
            }}>
              View All Waivers →
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
