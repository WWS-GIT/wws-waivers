'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import type { WaiverSession, DamageItem, InsuranceOption } from '@/types';

export default function InsurancePage() {
  const params = useParams();
  const router = useRouter();
  const sessionId = params.sessionId as string;

  const [session, setSession] = useState<WaiverSession | null>(null);
  const [damageItems, setDamageItems] = useState<DamageItem[]>([]);
  const [insuranceOption, setInsuranceOption] = useState<InsuranceOption | null>(null);
  const [insuranceAccepted, setInsuranceAccepted] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    // Scroll to top on page load
    window.scrollTo(0, 0);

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

      // Fetch insurance option for this boat type
      const insuranceRes = await fetch(`/api/insurance-option?boat_type_id=${sessionData.boat_type_id}`);
      if (insuranceRes.ok) {
        const insuranceData = await insuranceRes.json();
        setInsuranceOption(insuranceData);
      }

      setLoading(false);
    } catch (err: any) {
      setError(err.message);
      setLoading(false);
    }
  };

  const handleContinue = async () => {
    // Prevent multiple submissions
    if (submitting) {
      return;
    }

    if (insuranceAccepted === null) {
      alert('Please make a decision about insurance coverage before continuing.');
      return;
    }

    if (!insuranceOption) {
      alert('Insurance information not available. Please contact support.');
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch('/api/insurance-acceptance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          session_id: sessionId,
          accepted: insuranceAccepted,
          insurance_cost: parseFloat(insuranceOption.insurance_cost.toString()),
          deductible: parseFloat(insuranceOption.deductible.toString()),
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to save insurance decision');
      }

      // Small delay to ensure state is saved before navigation
      await new Promise(resolve => setTimeout(resolve, 100));

      // Redirect to prepare page using replace to avoid back button issues
      router.replace(`/waiver/${sessionId}/prepare`);
    } catch (err) {
      console.error('Error saving insurance decision:', err);
      alert('Failed to save your decision. Please try again.');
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
            Step 3 of 5: Review insurance coverage
          </p>
        </div>

        {/* Information Card */}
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
              Damage Costs Without Insurance
            </p>
            <p style={{
              color: '#ffffff',
              fontSize: '14px',
              lineHeight: 1.7
            }}>
              Below are common damage items and their replacement costs. If you decline insurance, you will be responsible for the full cost of any damage. If you accept insurance, these items will be covered (subject to the deductible).
            </p>
          </div>

          {/* Damage Items List - Informational Only */}
          <div className="space-y-3 mb-8">
            {damageItems.map((item) => (
              <div
                key={item.id}
                className="p-4 flex justify-between items-center"
                style={{
                  backgroundColor: '#fcf8f5',
                  border: '2px solid #e8e8e8',
                  borderRadius: '0'
                }}
              >
                <div className="flex-1">
                  <h3 className="font-bold" style={{
                    color: '#051c2c',
                    fontSize: '16px'
                  }}>
                    {item.item_name}
                  </h3>
                </div>
                <div>
                  <p className="font-bold" style={{
                    color: '#dc2626',
                    fontSize: '20px'
                  }}>
                    ${parseFloat(item.price.toString()).toFixed(2)}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {damageItems.length === 0 && (
            <div className="text-center py-8 mb-8">
              <p style={{ color: '#141414', fontSize: '14px' }}>
                No damage items configured for this boat type.
              </p>
            </div>
          )}

          {/* Insurance Option */}
          {insuranceOption && (
            <div className="p-6 mb-6" style={{
              backgroundColor: '#10b981',
              color: '#ffffff',
              borderRadius: '0'
            }}>
              <h3 className="font-bold uppercase mb-3" style={{
                fontSize: '20px',
                letterSpacing: '0.5px'
              }}>
                Optional Insurance Coverage
              </h3>
              <div className="mb-4">
                <p className="text-lg mb-2">
                  <strong>Cost:</strong> ${parseFloat(insuranceOption.insurance_cost.toString()).toFixed(2)}
                </p>
                <p className="text-lg mb-2">
                  <strong>Deductible:</strong> ${parseFloat(insuranceOption.deductible.toString()).toFixed(2)}
                </p>
                {insuranceOption.description && (
                  <p className="text-sm mt-3" style={{ lineHeight: 1.7 }}>
                    {insuranceOption.description}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Insurance Decision */}
          <div className="p-6" style={{
            backgroundColor: '#051c2c',
            borderRadius: '0'
          }}>
            <h3 className="font-bold uppercase mb-4 text-center" style={{
              color: '#f3d54e',
              fontSize: '18px',
              letterSpacing: '0.5px'
            }}>
              Do you want to purchase insurance coverage?
            </h3>

            <div className="flex flex-col md:flex-row gap-4 justify-center">
              <button
                onClick={() => !submitting && setInsuranceAccepted(true)}
                disabled={submitting}
                className="font-bold uppercase transition-all duration-200"
                style={{
                  backgroundColor: insuranceAccepted === true ? '#10b981' : '#ffffff',
                  color: insuranceAccepted === true ? '#ffffff' : '#10b981',
                  border: '3px solid #10b981',
                  borderRadius: '0',
                  padding: '16px 48px',
                  fontSize: '15px',
                  fontWeight: 700,
                  letterSpacing: '0.5px',
                  minWidth: '200px'
                }}
                onMouseEnter={(e) => {
                  if (insuranceAccepted !== true) {
                    e.currentTarget.style.backgroundColor = '#d1fae5';
                  }
                }}
                onMouseLeave={(e) => {
                  if (insuranceAccepted !== true) {
                    e.currentTarget.style.backgroundColor = '#ffffff';
                  }
                }}
              >
                ✓ Yes, I Accept Insurance
              </button>

              <button
                onClick={() => !submitting && setInsuranceAccepted(false)}
                disabled={submitting}
                className="font-bold uppercase transition-all duration-200"
                style={{
                  backgroundColor: insuranceAccepted === false ? '#dc2626' : '#ffffff',
                  color: insuranceAccepted === false ? '#ffffff' : '#dc2626',
                  border: '3px solid #dc2626',
                  borderRadius: '0',
                  padding: '16px 48px',
                  fontSize: '15px',
                  fontWeight: 700,
                  letterSpacing: '0.5px',
                  minWidth: '200px'
                }}
                onMouseEnter={(e) => {
                  if (insuranceAccepted !== false) {
                    e.currentTarget.style.backgroundColor = '#fee2e2';
                  }
                }}
                onMouseLeave={(e) => {
                  if (insuranceAccepted !== false) {
                    e.currentTarget.style.backgroundColor = '#ffffff';
                  }
                }}
              >
                ✗ No, I Decline Insurance
              </button>
            </div>

            {insuranceAccepted === false && (
              <div className="mt-4 p-4" style={{
                backgroundColor: '#dc2626',
                borderRadius: '0'
              }}>
                <p className="text-center text-white font-bold" style={{ fontSize: '14px' }}>
                  ⚠️ By declining insurance, you accept full financial responsibility for all damage items listed above.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Continue Button */}
        <div className="text-center">
          <button
            onClick={handleContinue}
            disabled={insuranceAccepted === null || submitting}
            className="font-bold uppercase transition-all duration-200"
            style={{
              backgroundColor: insuranceAccepted !== null && !submitting ? '#051c2c' : '#9ca3af',
              color: '#ffffff',
              border: insuranceAccepted !== null && !submitting ? '2px solid #051c2c' : '2px solid #9ca3af',
              borderRadius: '0',
              padding: '16px 48px',
              fontSize: '15px',
              fontWeight: 700,
              letterSpacing: '1px',
              cursor: insuranceAccepted !== null && !submitting ? 'pointer' : 'not-allowed'
            }}
            onMouseEnter={(e) => {
              if (insuranceAccepted !== null && !submitting) {
                e.currentTarget.style.backgroundColor = '#f3d54e';
                e.currentTarget.style.borderColor = '#f3d54e';
                e.currentTarget.style.color = '#051c2c';
              }
            }}
            onMouseLeave={(e) => {
              if (insuranceAccepted !== null && !submitting) {
                e.currentTarget.style.backgroundColor = '#051c2c';
                e.currentTarget.style.borderColor = '#051c2c';
                e.currentTarget.style.color = '#ffffff';
              }
            }}
          >
            {submitting ? 'Saving...' : 'Continue to Signatures'}
          </button>
          {insuranceAccepted === null && (
            <p className="mt-3" style={{
              fontSize: '13px',
              color: '#dc2626'
            }}>
              Please make a decision about insurance coverage before continuing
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
