'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import type { WaiverSession, WaiverSignature } from '@/types';

export default function ReviewPage() {
  const params = useParams();
  const router = useRouter();
  const sessionId = params.sessionId as string;

  const [session, setSession] = useState<WaiverSession | null>(null);
  const [signatures, setSignatures] = useState<WaiverSignature[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAdjustForm, setShowAdjustForm] = useState(false);
  const [adjusting, setAdjusting] = useState(false);
  const [newGuestCount, setNewGuestCount] = useState('');
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    // Scroll to top on page load
    window.scrollTo(0, 0);

    loadData();
  }, [sessionId]);

  const loadData = async () => {
    try {
      const [sessionRes, signaturesRes] = await Promise.all([
        fetch(`/api/sessions/${sessionId}`),
        fetch(`/api/signatures?session_id=${sessionId}`)
      ]);

      if (!sessionRes.ok) throw new Error('Failed to load session');

      const sessionData = await sessionRes.json();
      const signaturesData = signaturesRes.ok ? await signaturesRes.json() : [];

      setSession(sessionData);
      setSignatures(signaturesData);
      setNewGuestCount(String(sessionData.guest_count));
      setLoading(false);
    } catch (err) {
      console.error('Error loading data:', err);
      setError('Failed to load session data');
      setLoading(false);
    }
  };

  const handleAdjustGuestCount = async () => {
    if (!newGuestCount || parseInt(newGuestCount) < 1) {
      alert('Please enter a valid guest count');
      return;
    }

    setAdjusting(true);

    try {
      const response = await fetch(`/api/sessions/${sessionId}/adjust-guests`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          newGuestCount: parseInt(newGuestCount),
          reason: reason || 'Guest count was entered incorrectly'
        })
      });

      if (!response.ok) throw new Error('Failed to adjust guest count');

      await loadData();
      setShowAdjustForm(false);
      setReason('');
    } catch (err) {
      console.error('Error adjusting guest count:', err);
      alert('Failed to adjust guest count. Please try again.');
    } finally {
      setAdjusting(false);
    }
  };

  const handleContinue = async () => {
    // Mark as complete and redirect
    try {
      await fetch(`/api/sessions/${sessionId}/complete`, {
        method: 'POST'
      });
      router.push(`/waiver/${sessionId}/complete`);
    } catch (err) {
      console.error('Error completing session:', err);
      alert('Failed to complete session');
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
            Review & Confirm
          </h1>
          <p style={{
            color: '#141414',
            fontSize: '16px'
          }}>
            Please review all signatures before completing
          </p>
        </div>

        {/* Adjustment Notice */}
        {session.guest_count_adjusted && (
          <div className="mb-6 p-5" style={{
            backgroundColor: '#fcf8f5',
            border: '2px solid #f3d54e',
            borderRadius: '0'
          }}>
            <p className="font-bold uppercase mb-2" style={{
              color: '#051c2c',
              fontSize: '14px',
              letterSpacing: '0.5px'
            }}>
              Guest Count Adjusted
            </p>
            <p style={{ color: '#141414', fontSize: '14px' }}>
              Original count: {session.original_guest_count} → Current count: {session.guest_count}
            </p>
            {session.guest_adjustment_reason && (
              <p style={{ color: '#141414', fontSize: '13px', marginTop: '8px', fontStyle: 'italic' }}>
                Reason: {session.guest_adjustment_reason}
              </p>
            )}
          </div>
        )}

        {/* Signatures List */}
        <div className="bg-white mb-6" style={{ padding: '40px', border: '2px solid #e8e8e8', borderRadius: '0' }}>
          <h2 className="font-bold mb-6 uppercase" style={{
            fontSize: '24px',
            color: '#051c2c',
            fontWeight: 700,
            letterSpacing: '0.5px'
          }}>
            Collected Signatures ({signatures.length} of {session.guest_count})
          </h2>

          <div className="space-y-4">
            {signatures.map((sig, index) => (
              <div key={sig.id} className="p-4" style={{
                backgroundColor: '#fcf8f5',
                border: '2px solid #e8e8e8',
                borderRadius: '0'
              }}>
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <p className="font-bold" style={{ color: '#051c2c', fontSize: '16px' }}>
                      {sig.guest_number === 1 ? 'Captain' : `Guest ${sig.guest_number}`}: {sig.full_name}
                    </p>
                    <p style={{ color: '#141414', fontSize: '12px', marginTop: '4px' }}>
                      Signed: {new Date(sig.signed_at).toLocaleString()}
                    </p>
                  </div>
                </div>
                <img
                  src={sig.signature_data}
                  alt={`Signature of ${sig.full_name}`}
                  style={{
                    maxWidth: '300px',
                    height: 'auto',
                    border: '1px solid #e8e8e8',
                    padding: '8px',
                    backgroundColor: 'white'
                  }}
                />
              </div>
            ))}
          </div>

          {/* Adjust Guest Count Button */}
          {!showAdjustForm && (
            <div className="mt-6 text-center">
              <button
                onClick={() => setShowAdjustForm(true)}
                className="font-bold uppercase transition-all duration-200"
                style={{
                  backgroundColor: '#e8e8e8',
                  color: '#051c2c',
                  border: '2px solid #e8e8e8',
                  borderRadius: '0',
                  padding: '12px 32px',
                  fontSize: '13px',
                  fontWeight: 700,
                  letterSpacing: '0.5px'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#d9d9d6';
                  e.currentTarget.style.borderColor = '#d9d9d6';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = '#e8e8e8';
                  e.currentTarget.style.borderColor = '#e8e8e8';
                }}
              >
                Wrong Number of Guests?
              </button>
            </div>
          )}

          {/* Adjust Form */}
          {showAdjustForm && (
            <div className="mt-6 p-5" style={{
              backgroundColor: '#fff',
              border: '2px solid #051c2c',
              borderRadius: '0'
            }}>
              <h3 className="font-bold mb-4 uppercase" style={{
                color: '#051c2c',
                fontSize: '16px',
                letterSpacing: '0.5px'
              }}>
                Adjust Guest Count
              </h3>

              <div className="space-y-4">
                <div>
                  <label className="block mb-2 uppercase" style={{
                    fontSize: '12px',
                    fontWeight: 700,
                    color: '#051c2c',
                    letterSpacing: '0.5px'
                  }}>
                    Correct Number of Guests *
                  </label>
                  <input
                    type="number"
                    min="1"
                    max={session.guest_count}
                    value={newGuestCount}
                    onChange={(e) => setNewGuestCount(e.target.value)}
                    className="w-full px-3 py-2 border transition-colors"
                    style={{
                      borderColor: '#e8e8e8',
                      borderRadius: '0',
                      borderWidth: '2px',
                      fontSize: '14px'
                    }}
                  />
                  <p style={{ fontSize: '12px', color: '#141414', marginTop: '8px', fontStyle: 'italic' }}>
                    You can only reduce the count. Excess signatures will be removed.
                  </p>
                </div>

                <div>
                  <label className="block mb-2 uppercase" style={{
                    fontSize: '12px',
                    fontWeight: 700,
                    color: '#051c2c',
                    letterSpacing: '0.5px'
                  }}>
                    Reason for Adjustment *
                  </label>
                  <input
                    type="text"
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    className="w-full px-3 py-2 border transition-colors"
                    style={{
                      borderColor: '#e8e8e8',
                      borderRadius: '0',
                      borderWidth: '2px',
                      fontSize: '14px'
                    }}
                    placeholder="e.g., Entered wrong number initially"
                  />
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={handleAdjustGuestCount}
                    disabled={adjusting || parseInt(newGuestCount) >= session.guest_count}
                    className="flex-1 font-bold uppercase transition-all duration-200"
                    style={{
                      backgroundColor: (adjusting || parseInt(newGuestCount) >= session.guest_count) ? '#9ca3af' : '#051c2c',
                      color: '#ffffff',
                      border: (adjusting || parseInt(newGuestCount) >= session.guest_count) ? '2px solid #9ca3af' : '2px solid #051c2c',
                      borderRadius: '0',
                      padding: '12px 24px',
                      fontSize: '13px',
                      fontWeight: 700,
                      letterSpacing: '0.5px',
                      cursor: (adjusting || parseInt(newGuestCount) >= session.guest_count) ? 'not-allowed' : 'pointer'
                    }}
                  >
                    {adjusting ? 'Adjusting...' : 'Confirm Adjustment'}
                  </button>
                  <button
                    onClick={() => {
                      setShowAdjustForm(false);
                      setNewGuestCount(String(session.guest_count));
                      setReason('');
                    }}
                    className="flex-1 font-bold uppercase transition-all duration-200"
                    style={{
                      backgroundColor: '#e8e8e8',
                      color: '#051c2c',
                      border: '2px solid #e8e8e8',
                      borderRadius: '0',
                      padding: '12px 24px',
                      fontSize: '13px',
                      fontWeight: 700,
                      letterSpacing: '0.5px'
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Continue Button */}
        <div className="text-center">
          <button
            onClick={handleContinue}
            disabled={signatures.length !== session.guest_count}
            className="font-bold uppercase transition-all duration-200"
            style={{
              backgroundColor: signatures.length === session.guest_count ? '#051c2c' : '#9ca3af',
              color: '#ffffff',
              border: signatures.length === session.guest_count ? '2px solid #051c2c' : '2px solid #9ca3af',
              borderRadius: '0',
              padding: '16px 48px',
              fontSize: '15px',
              fontWeight: 700,
              letterSpacing: '1px',
              cursor: signatures.length === session.guest_count ? 'pointer' : 'not-allowed'
            }}
            onMouseEnter={(e) => {
              if (signatures.length === session.guest_count) {
                e.currentTarget.style.backgroundColor = '#f3d54e';
                e.currentTarget.style.borderColor = '#f3d54e';
              }
            }}
            onMouseLeave={(e) => {
              if (signatures.length === session.guest_count) {
                e.currentTarget.style.backgroundColor = '#051c2c';
                e.currentTarget.style.borderColor = '#051c2c';
              }
            }}
          >
            Complete & Finish
          </button>
          {signatures.length !== session.guest_count && (
            <p className="mt-3" style={{
              fontSize: '13px',
              color: '#dc2626'
            }}>
              All guests must sign before completing
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
