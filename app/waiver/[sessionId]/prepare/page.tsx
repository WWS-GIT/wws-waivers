'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import type { WaiverSession } from '@/types';

export default function PreparePage() {
  const params = useParams();
  const router = useRouter();
  const sessionId = params.sessionId as string;

  const [session, setSession] = useState<WaiverSession | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    // Scroll to top on page load
    window.scrollTo(0, 0);

    // Fetch session
    fetch(`/api/sessions/${sessionId}`)
      .then((res) => {
        if (!res.ok) throw new Error('Session not found');
        return res.json();
      })
      .then((data) => {
        setSession(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, [sessionId]);

  const handleContinue = () => {
    router.push(`/waiver/${sessionId}/sign`);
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

  if (error || !session) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#fcf8f5' }}>
        <div className="px-6 py-4" style={{
          backgroundColor: '#fff',
          border: '3px solid #dc2626',
          color: '#dc2626'
        }}>
          <p className="font-bold uppercase" style={{ letterSpacing: '0.5px' }}>Error</p>
          <p style={{ fontSize: '14px' }}>{error || 'Failed to load session data'}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#fcf8f5' }}>
      <div className="max-w-4xl mx-auto px-4 py-16">
        {/* Header */}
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
          <h1 className="font-bold mb-3 uppercase" style={{
            color: '#051c2c',
            fontSize: '45px',
            fontWeight: 700,
            letterSpacing: '1px'
          }}>
            Guest Signatures
          </h1>
          <p style={{
            color: '#141414',
            fontSize: '16px'
          }}>
            Step 4 of 5: Prepare for waiver signing
          </p>
        </div>

        {/* Instruction Card */}
        <div className="bg-white mb-6" style={{ padding: '40px' }}>
          <div className="p-6 mb-6" style={{
            backgroundColor: '#051c2c',
            borderLeft: '4px solid #f3d54e'
          }}>
            <p style={{
              color: '#f3d54e',
              fontSize: '18px',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.5px',
              marginBottom: '12px'
            }}>
              Important: Digital Signature Required
            </p>
            <p style={{
              color: '#ffffff',
              fontSize: '15px',
              lineHeight: 1.8
            }}>
              All guests <strong>18 years and older</strong> must individually read and digitally sign the waiver. You will go through the signing process for each guest, one at a time.
            </p>
          </div>

          {/* Session Details */}
          <div className="mb-8">
            <h2 className="font-bold mb-4 uppercase" style={{
              fontSize: '20px',
              color: '#051c2c',
              letterSpacing: '0.5px'
            }}>
              Rental Details
            </h2>

            <div className="space-y-3">
              <div className="p-4" style={{
                backgroundColor: '#fcf8f5',
                border: '2px solid #e8e8e8',
                borderRadius: '0'
              }}>
                <p className="font-bold mb-1" style={{ color: '#051c2c', fontSize: '14px' }}>
                  Captain Name
                </p>
                <p style={{ color: '#141414', fontSize: '18px' }}>
                  {session.captain_first_name} {session.captain_last_name}
                </p>
              </div>

              <div className="p-4" style={{
                backgroundColor: '#fcf8f5',
                border: '2px solid #e8e8e8',
                borderRadius: '0'
              }}>
                <p className="font-bold mb-1" style={{ color: '#051c2c', fontSize: '14px' }}>
                  Total Guests Requiring Signatures
                </p>
                <p style={{ color: '#141414', fontSize: '18px' }}>
                  {session.guest_count} {session.guest_count === 1 ? 'person' : 'people'} (including captain)
                </p>
              </div>
            </div>
          </div>

          {/* What to Expect */}
          <div className="mb-8 p-6" style={{
            backgroundColor: '#fcf8f5',
            borderRadius: '0'
          }}>
            <h3 className="font-bold mb-4 uppercase" style={{
              fontSize: '18px',
              color: '#051c2c',
              letterSpacing: '0.5px'
            }}>
              What to Expect
            </h3>
            <ul className="space-y-3" style={{ color: '#141414', fontSize: '15px', lineHeight: 1.7 }}>
              <li className="flex items-start">
                <span className="font-bold mr-3" style={{ color: '#051c2c' }}>1.</span>
                <span>You will see the full waiver text on screen for each guest</span>
              </li>
              <li className="flex items-start">
                <span className="font-bold mr-3" style={{ color: '#051c2c' }}>2.</span>
                <span>Each person must enter their full legal name</span>
              </li>
              <li className="flex items-start">
                <span className="font-bold mr-3" style={{ color: '#051c2c' }}>3.</span>
                <span>Each person must sign using their finger or stylus on the signature pad</span>
              </li>
              <li className="flex items-start">
                <span className="font-bold mr-3" style={{ color: '#051c2c' }}>4.</span>
                <span>The screen will clearly show "Captain" for the first signature, then "Guest 2", "Guest 3", etc.</span>
              </li>
              <li className="flex items-start">
                <span className="font-bold mr-3" style={{ color: '#051c2c' }}>5.</span>
                <span>After all signatures are collected, you'll review them before finalizing</span>
              </li>
            </ul>
          </div>

          {/* Wrong Number Notice */}
          <div className="p-5 mb-6" style={{
            backgroundColor: '#fff',
            border: '2px solid #f3d54e',
            borderRadius: '0'
          }}>
            <p style={{
              fontSize: '14px',
              color: '#141414',
              lineHeight: 1.7
            }}>
              <strong style={{ color: '#051c2c' }}>Wrong number of guests?</strong> Don't worry - you'll have a chance to adjust the count after collecting signatures if needed.
            </p>
          </div>

          {/* Continue Button */}
          <div className="text-center">
            <button
              onClick={handleContinue}
              className="font-bold uppercase transition-all duration-200"
              style={{
                backgroundColor: '#051c2c',
                color: '#ffffff',
                border: '2px solid #051c2c',
                borderRadius: '0',
                padding: '16px 48px',
                fontSize: '15px',
                fontWeight: 700,
                letterSpacing: '1px',
                cursor: 'pointer'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#f3d54e';
                e.currentTarget.style.borderColor = '#f3d54e';
                e.currentTarget.style.color = '#051c2c';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = '#051c2c';
                e.currentTarget.style.borderColor = '#051c2c';
                e.currentTarget.style.color = '#ffffff';
              }}
            >
              Begin Signing Process →
            </button>
          </div>
        </div>

        {/* Progress Indicator */}
        <div className="flex items-center justify-center space-x-3">
          <div style={{
            width: '12px',
            height: '12px',
            backgroundColor: '#f3d54e',
            borderRadius: '0'
          }}></div>
          <div style={{
            width: '12px',
            height: '12px',
            backgroundColor: '#f3d54e',
            borderRadius: '0'
          }}></div>
          <div style={{
            width: '12px',
            height: '12px',
            backgroundColor: '#f3d54e',
            borderRadius: '0'
          }}></div>
          <div style={{
            width: '12px',
            height: '12px',
            backgroundColor: '#f3d54e',
            borderRadius: '0'
          }}></div>
          <div style={{
            width: '12px',
            height: '12px',
            backgroundColor: '#e8e8e8',
            borderRadius: '0'
          }}></div>
        </div>
      </div>
    </div>
  );
}
