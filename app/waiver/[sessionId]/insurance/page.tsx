'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import type { WaiverSession, DamageItem } from '@/types';

export default function InsurancePage() {
  const params = useParams();
  const router = useRouter();
  const sessionId = params.sessionId as string;

  const [session, setSession] = useState<WaiverSession | null>(null);
  const [damageItems, setDamageItems] = useState<DamageItem[]>([]);
  const [acceptances, setAcceptances] = useState<Record<number, boolean>>({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchData();
  }, [sessionId]);

  const fetchData = async () => {
    try {
      // Fetch session
      const sessionRes = await fetch(`/api/sessions/${sessionId}`);
      if (!sessionRes.ok) throw new Error('Session not found');
      const sessionData = await sessionRes.json();
      setSession(sessionData);

      // Fetch damage items for this boat type
      const itemsRes = await fetch(`/api/damage-items?boat_type_id=${sessionData.boat_type_id}`);
      if (!itemsRes.ok) throw new Error('Failed to load damage items');
      const itemsData = await itemsRes.json();
      setDamageItems(itemsData);

      // Initialize all acceptances to false
      const initialAcceptances: Record<number, boolean> = {};
      itemsData.forEach((item: DamageItem) => {
        initialAcceptances[item.id] = false;
      });
      setAcceptances(initialAcceptances);

      setLoading(false);
    } catch (err: any) {
      setError(err.message);
      setLoading(false);
    }
  };

  const handleAcceptance = (itemId: number, accepted: boolean) => {
    setAcceptances((prev) => ({
      ...prev,
      [itemId]: accepted,
    }));
  };

  const allDecisionsMade = () => {
    return damageItems.every((item) => acceptances.hasOwnProperty(item.id));
  };

  const handleContinue = async () => {
    if (!allDecisionsMade()) {
      alert('Please make a decision for all items before continuing.');
      return;
    }

    setSubmitting(true);

    try {
      // Prepare acceptances for submission
      const acceptancesArray = damageItems.map((item) => ({
        item_name: item.item_name,
        item_price: parseFloat(item.price.toString()),
        accepted: acceptances[item.id],
      }));

      const response = await fetch('/api/damage-acceptance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          session_id: sessionId,
          acceptances: acceptancesArray,
        }),
      });

      if (!response.ok) throw new Error('Failed to save damage acceptances');

      // Redirect to sign page
      router.push(`/waiver/${sessionId}/sign`);
    } catch (err) {
      console.error('Error saving acceptances:', err);
      alert('Failed to save your responses. Please try again.');
      setSubmitting(false);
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
            Damage Liability
          </h1>
          <p style={{
            color: '#141414',
            fontSize: '16px'
          }}>
            Step 3 of 4: Review potential damage costs
          </p>
        </div>

        {/* Introduction Card */}
        <div className="bg-white mb-6" style={{ padding: '30px' }}>
          <div className="p-5 mb-6" style={{
            backgroundColor: '#051c2c',
            borderLeft: '4px solid #f3d54e'
          }}>
            <p style={{
              color: '#f3d54e',
              fontSize: '15px',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.5px',
              marginBottom: '12px'
            }}>
              Important Notice
            </p>
            <p style={{
              color: '#ffffff',
              fontSize: '14px',
              lineHeight: 1.7
            }}>
              Below are common damage items and their replacement costs. Please acknowledge whether you accept responsibility for each item if damaged during your rental. Your decisions will be recorded with your waiver.
            </p>
          </div>

          {/* Damage Items List */}
          <div className="space-y-3">
            {damageItems.map((item) => {
              const itemAccepted = acceptances[item.id];
              const hasDecision = acceptances.hasOwnProperty(item.id);

              return (
                <div
                  key={item.id}
                  className="p-5"
                  style={{
                    backgroundColor: '#fcf8f5',
                    border: hasDecision
                      ? itemAccepted
                        ? '3px solid #10b981'
                        : '3px solid #dc2626'
                      : '2px solid #e8e8e8',
                    borderRadius: '0'
                  }}
                >
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div className="flex-1">
                      <h3 className="font-bold uppercase mb-1" style={{
                        color: '#051c2c',
                        fontSize: '16px',
                        letterSpacing: '0.5px'
                      }}>
                        {item.item_name}
                      </h3>
                      <p className="font-bold" style={{
                        color: '#141414',
                        fontSize: '20px'
                      }}>
                        ${parseFloat(item.price.toString()).toFixed(2)}
                      </p>
                    </div>

                    <div className="flex gap-3">
                      <button
                        onClick={() => handleAcceptance(item.id, true)}
                        className="font-bold uppercase transition-all duration-200"
                        style={{
                          backgroundColor: itemAccepted === true ? '#10b981' : '#ffffff',
                          color: itemAccepted === true ? '#ffffff' : '#10b981',
                          border: '3px solid #10b981',
                          borderRadius: '0',
                          padding: '12px 24px',
                          fontSize: '13px',
                          fontWeight: 700,
                          letterSpacing: '0.5px',
                          minWidth: '120px'
                        }}
                        onMouseEnter={(e) => {
                          if (itemAccepted !== true) {
                            e.currentTarget.style.backgroundColor = '#d1fae5';
                          }
                        }}
                        onMouseLeave={(e) => {
                          if (itemAccepted !== true) {
                            e.currentTarget.style.backgroundColor = '#ffffff';
                          }
                        }}
                      >
                        ✓ Accept
                      </button>

                      <button
                        onClick={() => handleAcceptance(item.id, false)}
                        className="font-bold uppercase transition-all duration-200"
                        style={{
                          backgroundColor: itemAccepted === false ? '#dc2626' : '#ffffff',
                          color: itemAccepted === false ? '#ffffff' : '#dc2626',
                          border: '3px solid #dc2626',
                          borderRadius: '0',
                          padding: '12px 24px',
                          fontSize: '13px',
                          fontWeight: 700,
                          letterSpacing: '0.5px',
                          minWidth: '120px'
                        }}
                        onMouseEnter={(e) => {
                          if (itemAccepted !== false) {
                            e.currentTarget.style.backgroundColor = '#fee2e2';
                          }
                        }}
                        onMouseLeave={(e) => {
                          if (itemAccepted !== false) {
                            e.currentTarget.style.backgroundColor = '#ffffff';
                          }
                        }}
                      >
                        ✗ Decline
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {damageItems.length === 0 && (
            <div className="text-center py-8">
              <p style={{ color: '#141414', fontSize: '14px' }}>
                No damage items configured for this boat type.
              </p>
            </div>
          )}
        </div>

        {/* Continue Button */}
        <div className="text-center">
          <button
            onClick={handleContinue}
            disabled={!allDecisionsMade() || submitting}
            className="font-bold uppercase transition-all duration-200"
            style={{
              backgroundColor: allDecisionsMade() && !submitting ? '#051c2c' : '#9ca3af',
              color: '#ffffff',
              border: allDecisionsMade() && !submitting ? '2px solid #051c2c' : '2px solid #9ca3af',
              borderRadius: '0',
              padding: '16px 48px',
              fontSize: '15px',
              fontWeight: 700,
              letterSpacing: '1px',
              cursor: allDecisionsMade() && !submitting ? 'pointer' : 'not-allowed'
            }}
            onMouseEnter={(e) => {
              if (allDecisionsMade() && !submitting) {
                e.currentTarget.style.backgroundColor = '#f3d54e';
                e.currentTarget.style.borderColor = '#f3d54e';
                e.currentTarget.style.color = '#051c2c';
              }
            }}
            onMouseLeave={(e) => {
              if (allDecisionsMade() && !submitting) {
                e.currentTarget.style.backgroundColor = '#051c2c';
                e.currentTarget.style.borderColor = '#051c2c';
                e.currentTarget.style.color = '#ffffff';
              }
            }}
          >
            {submitting ? 'Saving...' : 'Continue to Signatures'}
          </button>
          {!allDecisionsMade() && (
            <p className="mt-3" style={{
              fontSize: '13px',
              color: '#dc2626'
            }}>
              Please make a decision for all items before continuing
            </p>
          )}
        </div>

        {/* Progress Indicator */}
        <div className="flex items-center justify-center space-x-3 mt-8">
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
