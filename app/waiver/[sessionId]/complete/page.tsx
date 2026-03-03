'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import type { WaiverSession } from '@/types';

export default function CompletePage() {
  const params = useParams();
  const sessionId = params.sessionId as string;

  const [session, setSession] = useState<WaiverSession | null>(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    // Scroll to top on page load
    window.scrollTo(0, 0);

    fetch(`/api/sessions/${sessionId}`)
      .then((res) => res.json())
      .then((data) => {
        setSession(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Failed to load session:', err);
        setLoading(false);
      });
  }, [sessionId]);

  const handleDownloadPDF = async () => {
    setDownloading(true);
    try {
      const response = await fetch(`/api/pdf/${sessionId}`);
      if (!response.ok) throw new Error('Failed to generate PDF');

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `waiver-${sessionId}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err) {
      console.error('Error downloading PDF:', err);
      alert('Failed to download PDF. Please try again.');
    } finally {
      setDownloading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#fcf8f5' }}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 mx-auto" style={{
            border: '3px solid #e8e8e8',
            borderTopColor: '#051c2c'
          }}></div>
          <p className="mt-4" style={{ color: '#141414', fontSize: '14px' }}>Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#fcf8f5' }}>
      <div className="max-w-4xl mx-auto px-4 py-16">
        {/* Success Icon */}
        <div className="text-center mb-8" style={{ padding: '30px 0' }}>
          <div className="mb-8 flex justify-center">
            <div className="inline-block px-12 py-6" style={{
              backgroundColor: '#051c2c',
              borderRadius: '0'
            }}>
              <img
                src="/wharfside-logo.png"
                alt="Wharfside Watersports"
                style={{
                  height: '80px',
                  width: 'auto'
                }}
              />
            </div>
          </div>
          <div className="mx-auto mb-6 flex items-center justify-center" style={{
            width: '120px',
            height: '120px',
            backgroundColor: '#f3d54e',
            borderRadius: '0'
          }}>
            <svg className="w-20 h-20" fill="white" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                clipRule="evenodd"
              />
            </svg>
          </div>
          <h1 className="font-bold mb-4 uppercase" style={{
            fontSize: '60px',
            fontWeight: 700,
            letterSpacing: '1px',
            color: '#051c2c'
          }}>
            All Set!
          </h1>
          <p style={{
            fontSize: '20px',
            color: '#141414'
          }}>
            Your waiver has been completed successfully
          </p>
        </div>

        {/* Completion Card */}
        <div className="bg-white mb-6" style={{ padding: '40px' }}>
          <div className="pb-6 mb-6" style={{
            borderBottom: '2px solid #e8e8e8'
          }}>
            <h2 className="font-bold mb-4 uppercase" style={{
              fontSize: '28px',
              color: '#051c2c',
              fontWeight: 700,
              letterSpacing: '0.5px'
            }}>
              Summary
            </h2>
            {session && (
              <div className="space-y-3" style={{
                color: '#141414',
                fontSize: '15px'
              }}>
                <div className="flex justify-between">
                  <span className="font-medium">Captain:</span>
                  <span>
                    {session.captain_first_name} {session.captain_last_name}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium">Session ID:</span>
                  <span className="font-mono text-sm">{session.id}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium">Quiz Score:</span>
                  <span className="font-bold" style={{ color: '#f3d54e' }}>{session.quiz_score}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium">Total Guests:</span>
                  <span>{session.guest_count}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium">Completed:</span>
                  <span>{new Date(session.created_at).toLocaleString()}</span>
                </div>
              </div>
            )}
          </div>

          <div className="space-y-4">
            <div className="p-5" style={{
              backgroundColor: '#051c2c',
              borderLeft: '4px solid #f3d54e'
            }}>
              <h3 className="font-bold mb-3 uppercase" style={{
                color: '#f3d54e',
                fontSize: '16px',
                letterSpacing: '0.5px'
              }}>What's Next?</h3>
              <ul className="list-disc list-inside space-y-2" style={{
                color: '#ffffff',
                fontSize: '14px'
              }}>
                <li>Download your waiver PDF for your records</li>
                <li>Show your confirmation at the rental desk</li>
                <li>Enjoy your boating adventure safely!</li>
              </ul>
            </div>

            <button
              onClick={handleDownloadPDF}
              disabled={downloading}
              className="w-full font-bold uppercase transition-all duration-200 flex items-center justify-center"
              style={{
                backgroundColor: downloading ? '#9ca3af' : '#051c2c',
                color: '#ffffff',
                border: downloading ? '2px solid #9ca3af' : '2px solid #051c2c',
                borderRadius: '0',
                padding: '16px 32px',
                fontSize: '15px',
                fontWeight: 700,
                letterSpacing: '1px',
                cursor: downloading ? 'not-allowed' : 'pointer'
              }}
              onMouseEnter={(e) => {
                if (!downloading) {
                  e.currentTarget.style.backgroundColor = '#f3d54e';
                  e.currentTarget.style.borderColor = '#f3d54e';
                }
              }}
              onMouseLeave={(e) => {
                if (!downloading) {
                  e.currentTarget.style.backgroundColor = '#051c2c';
                  e.currentTarget.style.borderColor = '#051c2c';
                }
              }}
            >
              {downloading ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 mr-3" style={{
                    border: '2px solid #e8e8e8',
                    borderTopColor: '#ffffff'
                  }}></div>
                  Generating PDF...
                </>
              ) : (
                <>
                  <svg className="w-6 h-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  Download Waiver PDF
                </>
              )}
            </button>
          </div>
        </div>

        {/* Important Info */}
        <div className="px-6 py-4 mb-6" style={{
          backgroundColor: '#fcf8f5',
          border: '2px solid #f3d54e',
          borderRadius: '0',
          color: '#051c2c'
        }}>
          <p className="font-bold mb-2 uppercase" style={{
            fontSize: '14px',
            letterSpacing: '0.5px'
          }}>Important</p>
          <p style={{ fontSize: '14px', lineHeight: 1.7 }}>
            Please bring a printed or digital copy of your waiver PDF to the rental desk. Your session ID is: <span className="font-mono font-bold">{sessionId}</span>
          </p>
        </div>

        {/* Footer */}
        <div className="text-center" style={{ color: '#141414' }}>
          <p className="mb-2" style={{ fontSize: '16px', fontWeight: 500 }}>Thank you for choosing Wharfside Watersports!</p>
          <p style={{ fontSize: '14px' }}>Have a safe and enjoyable time on the water.</p>
          <div style={{ marginTop: '30px' }}>
            <a href="/" className="uppercase transition-colors" style={{
              color: '#003057',
              fontSize: '14px',
              fontWeight: 700,
              textDecoration: 'none',
              letterSpacing: '0.5px'
            }}>
              ← Return to Home
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
